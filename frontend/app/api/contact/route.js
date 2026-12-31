export const runtime = 'nodejs';

// Contact enquiries are stored by Laravel (POST /enquiries), which also
// verifies the reCAPTCHA token server-side. This route only proxies: it
// must NOT verify the token itself, as reCAPTCHA tokens are single-use
// and a second verification would fail. No email is sent from here.
const MAX_LENGTH = { name: 120, email: 254, phone: 40, subject: 180, message: 10000, captcha_token: 4096 };
const UNAVAILABLE_MESSAGE = 'We could not send your message right now. Please try again, or reach us on WhatsApp.';

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// Same-origin guard, mirroring lib/customer-auth-server.js: when the
// browser sends an Origin header it must match the Host. Requests
// without an Origin header (e.g. curl health checks) are allowed.
function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

// Same env/default pattern as app/api/orders/route.js. Returns null when
// LARAVEL_API_URL is unset in production (treated as unavailable).
function apiBase() {
  const configured = process.env.LARAVEL_API_URL;
  if (!configured && process.env.NODE_ENV === 'production') return null;
  return (configured || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
}

function unavailableResponse() {
  return Response.json({ error: UNAVAILABLE_MESSAGE }, { status: 502 });
}

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: 'Request blocked. Please try again from the EventNova website.' }, { status: 403 });
  }

  let input;
  try {
    input = await request.json();
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('invalid');
  } catch {
    return Response.json({ error: 'Please submit a valid message.' }, { status: 400 });
  }

  // Honeypot: real visitors never fill the hidden "website" field.
  // Answer with a silent success and forward nothing.
  if (text(input.website, 200)) return Response.json({ ok: true });

  // Whitelist + trim/cap only; field validation is Laravel's job, so its
  // 422 errors can be shown inline by the form.
  const payload = {
    name: text(input.name, MAX_LENGTH.name),
    email: text(input.email, MAX_LENGTH.email),
    subject: text(input.subject, MAX_LENGTH.subject),
    message: text(input.message, MAX_LENGTH.message),
  };
  const phone = text(input.phone, MAX_LENGTH.phone);
  if (phone) payload.phone = phone;
  const captchaToken = text(input.captcha_token, MAX_LENGTH.captcha_token);
  if (captchaToken) payload.captcha_token = captchaToken;

  const base = apiBase();
  if (!base) return unavailableResponse();

  let response;
  try {
    response = await fetch(`${base}/enquiries`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return unavailableResponse();
  }

  const result = await response.json().catch(() => null);

  if (response.status >= 200 && response.status < 300) {
    return Response.json({ ok: true }, { status: response.status });
  }

  // Laravel validation errors: pass the field errors through so the form
  // can map them under each field.
  if (response.status === 422 && result && typeof result === 'object') {
    const errors = result.errors && typeof result.errors === 'object' && !Array.isArray(result.errors)
      ? result.errors
      : {};
    const firstMessage = Object.values(errors).flat().find((message) => typeof message === 'string')
      || (typeof result.message === 'string' ? result.message : 'Please check the highlighted fields and try again.');
    return Response.json({ error: firstMessage, errors }, { status: 422 });
  }

  // Other client errors (e.g. 429): surface Laravel's message if present.
  if (response.status < 500) {
    const message = result && typeof result.message === 'string' && result.message
      ? result.message
      : 'We could not send your message. Please check your details and try again.';
    return Response.json({ error: message }, { status: response.status });
  }

  // Backend 5xx: clean 502, never leak internals.
  return unavailableResponse();
}
