export async function verifyRecaptcha(token, remoteIp) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    return !process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
      ? { ok: true }
      : { ok: false, message: 'reCAPTCHA is not configured on the server.' };
  }
  if (typeof token !== 'string' || !token.trim()) return { ok: false, message: 'Please complete the reCAPTCHA check.' };

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) body.set('remoteip', remoteIp);
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json().catch(() => ({}));
    return response.ok && result.success === true
      ? { ok: true }
      : { ok: false, message: 'reCAPTCHA verification failed. Please try again.' };
  } catch {
    return { ok: false, message: 'We could not verify reCAPTCHA right now. Please try again.' };
  }
}
