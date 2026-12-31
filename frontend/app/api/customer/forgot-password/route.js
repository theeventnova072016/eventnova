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
  if (!body) return Response.json({ message: 'Please submit a valid email address.' }, { status: 400 });

  const result = await forwardToLaravel('/customer/forgot-password', {
    method: 'POST',
    body: pickStringFields(body, { email: 254 }),
  });
  if (!result) return unavailableResponse();
  if (result.status < 200 || result.status >= 300) {
    return backendErrorResponse(result, 'We could not process that request. Please try again.');
  }
  return Response.json(
    { message: typeof result.data.message === 'string' ? result.data.message : 'If an account exists for that email, password reset instructions have been sent.' },
    { status: result.status },
  );
}
