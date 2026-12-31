import {
  backendErrorResponse,
  crossOriginResponse,
  forwardToLaravel,
  isSameOrigin,
  pickStringFields,
  readJsonBody,
  unavailableResponse,
} from '@/lib/customer-auth-server';

export const runtime = 'nodejs';

export async function POST(request) {
  if (!isSameOrigin(request)) return crossOriginResponse();
  const body = await readJsonBody(request);
  if (!body) return Response.json({ message: 'Please submit valid password details.' }, { status: 400 });

  const result = await forwardToLaravel('/customer/reset-password', {
    method: 'POST',
    body: pickStringFields(body, {
      email: 254,
      token: 512,
      password: 1024,
      password_confirmation: 1024,
    }),
  });
  if (!result) return unavailableResponse();
  if (result.status < 200 || result.status >= 300) {
    return backendErrorResponse(result, 'We could not reset your password. Please request a new reset link and try again.');
  }
  return Response.json(
    { message: typeof result.data.message === 'string' ? result.data.message : 'Your password has been reset. You can now log in.' },
    { status: result.status },
  );
}
