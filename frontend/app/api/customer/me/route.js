import {
  clearCustomerTokenCookie,
  forwardToLaravel,
  readCustomerToken,
  sanitizeUser,
  unavailableResponse,
} from '@/lib/customer-auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const token = await readCustomerToken();
  if (!token) return Response.json({ user: null }, { status: 401 });

  const result = await forwardToLaravel('/customer/me', { token });
  if (!result) return unavailableResponse();

  if (result.status === 401) {
    // Expired/revoked session: drop the stale cookie.
    await clearCustomerTokenCookie();
    return Response.json({ user: null }, { status: 401 });
  }
  if (result.status < 200 || result.status >= 300) return unavailableResponse();

  return Response.json({ user: sanitizeUser(result.data.user) });
}
