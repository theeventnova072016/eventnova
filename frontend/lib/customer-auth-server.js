import { cookies } from 'next/headers';

// Server-only helpers for the customer auth proxy routes
// (app/api/customer/*). The Laravel bearer token lives ONLY in this
// httpOnly cookie; it is never returned to client-side JavaScript.
export const CUSTOMER_TOKEN_COOKIE = 'eventnova_customer_token';

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const UNAVAILABLE_MESSAGE = 'Account service is not available right now. Please try again shortly.';

function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export async function setCustomerTokenCookie(token, expiresAt) {
  let maxAge = COOKIE_MAX_AGE_SECONDS;
  const expiry = expiresAt ? Date.parse(expiresAt) : NaN;
  if (Number.isFinite(expiry)) {
    const secondsLeft = Math.floor((expiry - Date.now()) / 1000);
    if (secondsLeft > 0) maxAge = Math.min(maxAge, secondsLeft);
  }
  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_TOKEN_COOKIE, token, cookieOptions(maxAge));
}

export async function clearCustomerTokenCookie() {
  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_TOKEN_COOKIE, '', cookieOptions(0));
}

export async function readCustomerToken() {
  const cookieStore = await cookies();
  return cookieStore.get(CUSTOMER_TOKEN_COOKIE)?.value || null;
}

// Same env/default pattern as app/api/orders/route.js. Returns null when
// LARAVEL_API_URL is unset in production (treated as unavailable).
function apiBase() {
  const configured = process.env.LARAVEL_API_URL;
  if (!configured && process.env.NODE_ENV === 'production') return null;
  return (configured || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
}

export function unavailableResponse() {
  return Response.json({ message: UNAVAILABLE_MESSAGE }, { status: 502 });
}

// Basic CSRF guard for POSTs: when the browser sends an Origin header it
// must match the Host the request was made to. Requests without an
// Origin header (e.g. curl health checks) are allowed through.
export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

export function crossOriginResponse() {
  return Response.json({ message: 'Request blocked. Please try again from the EventNova website.' }, { status: 403 });
}

// Parse a JSON object body defensively; returns null for anything else.
export async function readJsonBody(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
    return body;
  } catch {
    return null;
  }
}

// Pick only the named string fields, trimmed and length-capped, so extra
// client-supplied keys are never forwarded to Laravel.
export function pickStringFields(body, fields) {
  const payload = {};
  for (const [field, maxLength] of Object.entries(fields)) {
    if (typeof body[field] === 'string') {
      payload[field] = field.startsWith('password') ? body[field].slice(0, maxLength) : body[field].trim().slice(0, maxLength);
    }
  }
  return payload;
}

// Forward a request to the Laravel customer API. Returns
// { status, data } or null when the backend is unreachable/unconfigured.
export async function forwardToLaravel(path, { method = 'GET', body, token } = {}) {
  const base = apiBase();
  if (!base) return null;
  try {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json().catch(() => ({}));
    return { status: response.status, data: data && typeof data === 'object' ? data : {} };
  } catch {
    return null;
  }
}

// Pass through a backend error as { message, errors? } only. Backend 5xx
// responses are mapped to a clean 502 so internals never leak.
export function backendErrorResponse(result, fallbackMessage) {
  if (!result || result.status >= 500) return unavailableResponse();
  const payload = { message: typeof result.data.message === 'string' ? result.data.message : fallbackMessage };
  if (result.data.errors && typeof result.data.errors === 'object' && !Array.isArray(result.data.errors)) {
    payload.errors = result.data.errors;
  }
  return Response.json(payload, { status: result.status });
}

export function sanitizeUser(user) {
  if (!user || typeof user !== 'object') return null;
  return {
    id: user.id ?? null,
    name: typeof user.name === 'string' ? user.name : '',
    email: typeof user.email === 'string' ? user.email : '',
  };
}

// Shared login/register handler: forwards credentials, stores the token
// in the httpOnly cookie on success, and returns only the user.
export async function handleCredentialPost(request, laravelPath, fields) {
  if (!isSameOrigin(request)) return crossOriginResponse();
  const body = await readJsonBody(request);
  if (!body) return Response.json({ message: 'Please submit valid account details.' }, { status: 400 });

  const result = await forwardToLaravel(laravelPath, { method: 'POST', body: pickStringFields(body, fields) });
  if (!result) return unavailableResponse();
  if (result.status < 200 || result.status >= 300) {
    return backendErrorResponse(result, 'We could not sign you in. Please check your details and try again.');
  }
  if (typeof result.data.token !== 'string' || !result.data.token) return unavailableResponse();

  await setCustomerTokenCookie(result.data.token, result.data.expires_at);
  return Response.json({ user: sanitizeUser(result.data.user) }, { status: result.status });
}
