export const runtime = 'nodejs';

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: 'Please submit valid order details.' }, { status: 400 });
  }

  const allowedPlans = new Set(['signature', 'bespoke']);
  const payload = {
    request_key: String(input?.request_key || ''),
    plan_code: String(input?.plan_code || '').toLowerCase(),
    template_slug: input?.template_slug ? String(input.template_slug).slice(0, 100) : null,
    customer_name: String(input?.customer_name || '').trim().slice(0, 120),
    customer_email: String(input?.customer_email || '').trim().slice(0, 254),
    customer_phone: String(input?.customer_phone || '').trim().slice(0, 40),
    contact_preference: String(input?.contact_preference || 'WhatsApp').slice(0, 40),
    occasion: String(input?.occasion || '').trim().slice(0, 120),
    payment_method: String(input?.payment_method || '').toLowerCase(),
    consent: input?.consent === true ? 'true' : 'false',
    events: Array.isArray(input?.events) ? input.events.slice(0, 20).map((event) => ({
      type: String(event?.type || '').slice(0, 100),
      date: String(event?.date || '').slice(0, 30),
      time: String(event?.time || '').slice(0, 30),
      city: String(event?.city || '').slice(0, 100),
      venue: String(event?.venue || '').slice(0, 180),
      map: String(event?.map || '').slice(0, 500),
      dress: String(event?.dress || '').slice(0, 180),
    })) : [],
    invitation_details: input?.invitation_details && typeof input.invitation_details === 'object' && !Array.isArray(input.invitation_details)
      ? input.invitation_details
      : {},
  };

  if (!allowedPlans.has(payload.plan_code) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.customer_email)) {
    return Response.json({ error: 'Check your plan and email address.' }, { status: 400 });
  }
  if (JSON.stringify(payload.invitation_details).length > 12000) {
    return Response.json({ error: 'Your order details are too long. Please shorten them and try again.' }, { status: 400 });
  }

  try {
    const configuredApiBase = process.env.LARAVEL_API_URL;
    if (!configuredApiBase && process.env.NODE_ENV === 'production') {
      return Response.json({ error: 'Order service is not configured. Set LARAVEL_API_URL for the frontend deployment.' }, { status: 503 });
    }
    const apiBase = configuredApiBase || 'http://127.0.0.1:8000/api';
    const response = await fetch(`${apiBase.replace(/\/$/, '')}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload), cache: 'no-store', signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) return Response.json({ error: result.message || result.error || 'We couldn’t save your order right now. Please try again shortly.' }, { status: response.status });
    return Response.json(result, { status: response.status });
  } catch {
    return Response.json({ error: 'Order service is not available yet. Please try again later.' }, { status: 503 });
  }
}
