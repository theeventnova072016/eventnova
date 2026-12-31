export const runtime = 'nodejs';

const ALLOWED_PLANS = new Set(['signature', 'bespoke']);
const ALLOWED_COUNTRY_CODES = new Set([
  '+92', '+91', '+880', '+971', '+966', '+974', '+965', '+968', '+973', '+44',
  '+1', '+61', '+60', '+65', '+90', '+49', '+33', '+31', '+39', '+34', '+27',
  '+234', '+254', '+20', '+62', '+63', '+94', '+977', '+93',
]);
const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
const RECEIPT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const RECEIPT_EXTENSIONS = /\.(jpe?g|png|webp|pdf)$/i;
// 5 MB receipt plus the rest of the form, with a little headroom.
const MAX_BODY_BYTES = 6.5 * 1024 * 1024;

const text = (value, max) => String(value ?? '').trim().slice(0, max);
const digits = (value) => String(value ?? '').replace(/\D/g, '').slice(0, 15);
const flag = (value) => (value === true || value === 1 || value === '1' || value === 'true' ? '1' : '0');

function validationError(errors) {
  return Response.json(
    { message: 'Please check the highlighted fields and try again.', errors },
    { status: 422 },
  );
}

function parseJsonField(value, fallback) {
  if (value === null || value === undefined || value === '') return { value: fallback };
  if (typeof value === 'object') return { value };
  try {
    return { value: JSON.parse(String(value)) };
  } catch {
    return { error: true };
  }
}

export async function POST(request) {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return validationError({ receipt: ['Receipt file is too large. Please upload a file up to 5 MB.'] });
  }

  const contentType = request.headers.get('content-type') || '';
  let input = {};
  let receipt = null;
  try {
    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData();
      for (const field of [
        'request_key', 'plan_code', 'template_slug', 'customer_name', 'customer_email',
        'customer_phone', 'customer_phone_country_code', 'guest_phone',
        'guest_phone_country_code', 'contact_preference', 'occasion', 'payment_method',
        'consent', 'captcha_token', 'urgent_delivery', 'events', 'invitation_details',
      ]) {
        const value = form.get(field);
        if (typeof value === 'string') input[field] = value;
      }
      const file = form.get('receipt');
      if (file && typeof file === 'object' && file.size > 0) receipt = file;
    } else {
      input = await request.json();
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('invalid');
    }
  } catch {
    return Response.json(
      { message: 'Please submit valid order details.', error: 'Please submit valid order details.' },
      { status: 400 },
    );
  }

  const eventsParsed = parseJsonField(input.events, []);
  const detailsParsed = parseJsonField(input.invitation_details, {});
  if (eventsParsed.error || detailsParsed.error) {
    return validationError({
      ...(eventsParsed.error ? { events: ['Your event details could not be read. Please try again.'] } : {}),
      ...(detailsParsed.error ? { invitation_details: ['Your order details could not be read. Please try again.'] } : {}),
    });
  }

  const payload = {
    request_key: text(input.request_key, 100),
    plan_code: text(input.plan_code, 40).toLowerCase(),
    template_slug: text(input.template_slug, 100),
    customer_name: text(input.customer_name, 120),
    customer_email: text(input.customer_email, 254),
    customer_phone: digits(input.customer_phone),
    customer_phone_country_code: text(input.customer_phone_country_code, 6) || '+92',
    guest_phone: digits(input.guest_phone),
    guest_phone_country_code: text(input.guest_phone_country_code, 6) || '+92',
    contact_preference: text(input.contact_preference, 40) || 'WhatsApp',
    occasion: text(input.occasion, 120),
    payment_method: text(input.payment_method, 40).toLowerCase(),
    consent: flag(input.consent),
    captcha_token: text(input.captcha_token, 4000),
    urgent_delivery: flag(input.urgent_delivery),
    events: Array.isArray(eventsParsed.value) ? eventsParsed.value.slice(0, 20).map((event) => ({
      type: text(event?.type, 100),
      date: text(event?.date, 30),
      time: text(event?.time, 30),
      city: text(event?.city, 100),
      venue: text(event?.venue, 180),
      map: text(event?.map, 500),
      dress: text(event?.dress, 180),
    })) : [],
    invitation_details: detailsParsed.value && typeof detailsParsed.value === 'object' && !Array.isArray(detailsParsed.value)
      ? detailsParsed.value
      : {},
  };

  const errors = {};
  if (!ALLOWED_PLANS.has(payload.plan_code)) errors.plan_code = ['Please choose a valid plan.'];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.customer_email)) {
    errors.customer_email = ['Please enter a valid email address.'];
  }
  if (!ALLOWED_COUNTRY_CODES.has(payload.customer_phone_country_code)) {
    errors.customer_phone_country_code = ['Please choose a valid country code.'];
  }
  if (payload.guest_phone && !ALLOWED_COUNTRY_CODES.has(payload.guest_phone_country_code)) {
    errors.guest_phone_country_code = ['Please choose a valid country code.'];
  }
  if (JSON.stringify(payload.invitation_details).length > 12000) {
    errors.invitation_details = ['Your order details are too long. Please shorten them and try again.'];
  }
  if (receipt) {
    const typeOk = RECEIPT_TYPES.has(receipt.type)
      || ((receipt.type === '' || receipt.type === 'application/octet-stream') && RECEIPT_EXTENSIONS.test(receipt.name || ''));
    if (!typeOk) errors.receipt = ['Please upload a JPG, PNG, WebP or PDF receipt.'];
    else if (receipt.size > RECEIPT_MAX_BYTES) errors.receipt = ['Receipt file is too large. Please upload a file up to 5 MB.'];
  }
  if (Object.keys(errors).length) return validationError(errors);

  const configuredApiBase = process.env.LARAVEL_API_URL;
  if (!configuredApiBase && process.env.NODE_ENV === 'production') {
    return Response.json(
      { message: 'Order service is not configured. Set LARAVEL_API_URL for the frontend deployment.', error: 'Order service is not configured. Set LARAVEL_API_URL for the frontend deployment.' },
      { status: 503 },
    );
  }
  const apiBase = configuredApiBase || 'http://127.0.0.1:8000/api';

  const body = new FormData();
  body.append('request_key', payload.request_key);
  body.append('plan_code', payload.plan_code);
  if (payload.template_slug) body.append('template_slug', payload.template_slug);
  body.append('customer_name', payload.customer_name);
  body.append('customer_email', payload.customer_email);
  body.append('customer_phone', payload.customer_phone);
  body.append('customer_phone_country_code', payload.customer_phone_country_code);
  if (payload.guest_phone) {
    body.append('guest_phone', payload.guest_phone);
    body.append('guest_phone_country_code', payload.guest_phone_country_code);
  }
  body.append('contact_preference', payload.contact_preference);
  body.append('occasion', payload.occasion);
  body.append('payment_method', payload.payment_method);
  body.append('consent', payload.consent);
  if (payload.captcha_token) body.append('captcha_token', payload.captcha_token);
  body.append('urgent_delivery', payload.urgent_delivery);
  body.append('events', JSON.stringify(payload.events));
  body.append('invitation_details', JSON.stringify(payload.invitation_details));
  if (receipt) body.append('receipt', receipt, receipt.name || 'receipt');

  let response;
  try {
    response = await fetch(`${apiBase.replace(/\/$/, '')}/orders`, {
      method: 'POST',
      // No Content-Type header: fetch sets the multipart boundary itself.
      headers: { Accept: 'application/json' },
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(60000),
    });
  } catch {
    return Response.json(
      { message: 'Order service is not available yet. Please try again later.', error: 'Order service is not available yet. Please try again later.' },
      { status: 503 },
    );
  }

  const result = await response.json().catch(() => null);
  if (!result || typeof result !== 'object') {
    return Response.json(
      { message: 'We couldn’t save your order right now. Please try again shortly.', error: 'We couldn’t save your order right now. Please try again shortly.' },
      { status: response.ok ? 502 : response.status },
    );
  }
  // Pass the backend body through untouched (including Laravel's
  // {message, errors} on 422) so the form can show field errors inline.
  if (!response.ok && !result.message && !result.error) {
    result.message = 'We couldn’t save your order right now. Please try again shortly.';
  }
  return Response.json(result, { status: response.status });
}
