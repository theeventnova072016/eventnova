'use client';

import { useState } from 'react';
import RecaptchaWidget from './recaptcha-widget';

export default function ContactForm() {
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !captchaToken) {
      setStatus('Please complete the reCAPTCHA check.');
      return;
    }
    setSending(true);
    setStatus('Sending your message…');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(formData), captcha_token: captchaToken }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Message could not be sent.');
      setStatus('Your message has been sent. We’ll be in touch soon.');
      form.reset();
    } catch (error) {
      setStatus(error.message || 'Message could not be sent. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="nova-contact-form" onSubmit={handleSubmit}>
      <h2>Send us a message</h2>
      <p>Fill in the details and send your message directly to our team.</p>
      <div className="nova-contact-form-grid">
        <label className="nova-contact-form-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <label>Your name<input name="name" autoComplete="name" required /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
        <label className="nova-contact-form-wide">Subject<input name="subject" required /></label>
        <label className="nova-contact-form-wide">Message<textarea name="message" rows="5" required /></label>
      </div>
      <RecaptchaWidget onToken={setCaptchaToken} />
      <button className="button" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <span aria-hidden="true">↗</span></button>
      <p className="nova-contact-form-status" role="status" aria-live="polite">{status}</p>
    </form>
  );
}
