import {
  clearCustomerTokenCookie,
  crossOriginResponse,
  forwardToLaravel,
  isSameOrigin,
  readCustomerToken,
} from '@/lib/customer-auth-server';

export const runtime = 'nodejs';

export async function POST(request) {
  if (!isSameOrigin(request)) return crossOriginResponse();

  const token = await readCustomerToken();
  if (token) {
    // Best effort: revoke server-side, but always clear the cookie and
    // report success locally even if the backend is unreachable.
    await forwardToLaravel('/customer/logout', { method: 'POST', token });
  }
  await clearCustomerTokenCookie();
  return Response.json({ ok: true });
}
