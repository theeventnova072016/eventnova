import { getWebsiteSettings } from '@/lib/site-settings';
import { verifyRecaptcha } from '@/lib/recaptcha-server';

const MAX_LENGTH = { name: 120, email: 254, subject: 180, message: 10000 };

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: 'Please submit a valid message.' }, { status: 400 });
  }

  const values = Object.fromEntries(Object.entries(MAX_LENGTH).map(([key, max]) => [key, String(input?.[key] || '').trim().slice(0, max)]));
  if (Object.values(values).some((value) => !value) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    return Response.json({ error: 'Please complete every field with a valid email address.' }, { status: 400 });
  }
  if (String(input?.website || '').trim()) return Response.json({ ok: true });
  const captcha = await verifyRecaptcha(input?.captcha_token, request.headers.get('x-forwarded-for')?.split(',')[0]?.trim());
  if (!captcha.ok) return Response.json({ error: captcha.message }, { status: 400 });

  const apiKey = process.env.RESEND_API_KEY;
  const settings = await getWebsiteSettings();
  const recipient = settings.contactRecipientEmail;
  const sender = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !recipient || !sender) {
    return Response.json({ error: 'Contact email delivery is not configured yet. Please try again later.' }, { status: 503 });
  }

  try {
    const delivery = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: values.email,
        subject: `EventNova contact: ${values.subject}`,
        text: `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`,
      }),
    });

    if (!delivery.ok) return Response.json({ error: 'We couldn’t deliver your message right now. Please try again later.' }, { status: 502 });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'We couldn’t deliver your message right now. Please try again later.' }, { status: 502 });
  }
}
