'use client';

import { useState } from 'react';
import RecaptchaWidget from './recaptcha-widget';

const FIELD_ORDER = ['name', 'email', 'phone', 'subject', 'message'];

// Same name/email rules as the order checkout form.
function validate(values) {
  const errors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Please enter your name.';
  else if (/\d/.test(name)) errors.name = 'Name cannot contain numbers. Please use letters only.';
  else if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(name)) errors.name = 'Please use letters, spaces, hyphens or apostrophes only.';
  else if (name.replace(/[^\p{L}]/gu, '').length < 2) errors.name = 'Please enter your full name.';

  const email = values.email.trim();
  if (!email) errors.email = 'Please enter your email address.';
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Please enter a valid email address, e.g. name@example.com.';
  }

  const phone = values.phone.trim();
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (!/^[+()\-.\s\d]+$/.test(phone) || digits.length < 6 || digits.length > 15) {
      errors.phone = 'Please enter a valid phone / WhatsApp number.';
    }
  }

  if (!values.subject.trim()) errors.subject = 'Please enter a subject.';
  if (!values.message.trim()) errors.message = 'Please enter your message.';
  return errors;
}

// Laravel 422 errors arrive as { field: [message, ...] }; keep the first
// message per known field for inline display.
function firstFieldErrors(errors) {
  const fieldErrors = {};
  if (errors && typeof errors === 'object') {
    for (const field of FIELD_ORDER) {
      const messages = errors[field];
      if (Array.isArray(messages) && messages.length > 0) fieldErrors[field] = String(messages[0]);
      else if (typeof messages === 'string' && messages) fieldErrors[field] = messages;
    }
  }
  return fieldErrors;
}

function FieldError({ field, message }) {
  if (!message) return null;
  return <span className="nova-contact-field-error" id={`contact-${field}-error`} role="alert">{message}</span>;
}

export default function ContactForm() {
  const [status, setStatus] = useState('');
  const [statusIsError, setStatusIsError] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);

  function showStatus(message, isError = false) {
    setStatus(message);
    setStatusIsError(isError);
  }

  // reCAPTCHA tokens are single-use: after any submit that reached the
  // server, reset the widget so the next attempt gets a fresh token.
  function resetCaptcha() {
    setCaptchaToken('');
    setCaptchaReset((count) => count + 1);
  }

  function focusFirstError(form, errors) {
    const firstField = FIELD_ORDER.find((field) => errors[field]);
    if (firstField) form.elements.namedItem(firstField)?.focus();
  }

  function clearFieldError(event) {
    const { name } = event.target;
    setFieldErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const values = Object.fromEntries(
      [...FIELD_ORDER, 'website'].map((field) => [field, String(formData.get(field) || '')]),
    );

    const errors = validate(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      showStatus('Please check the highlighted fields and try again.', true);
      focusFirstError(form, errors);
      return;
    }
    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !captchaToken) {
      showStatus('Please complete the reCAPTCHA check.', true);
      return;
    }

    setFieldErrors({});
    setSending(true);
    showStatus('Sending your message…');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, captcha_token: captchaToken }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const serverErrors = firstFieldErrors(result.errors);
        if (Object.keys(serverErrors).length > 0) {
          setFieldErrors(serverErrors);
          focusFirstError(form, serverErrors);
        }
        throw new Error(result.error || 'Message could not be sent. Please try again.');
      }
      showStatus('Thank you — your message has been received. We will be in touch soon.');
      form.reset();
      setFieldErrors({});
    } catch (error) {
      showStatus(error.message || 'Message could not be sent. Please try again.', true);
    } finally {
      resetCaptcha();
      setSending(false);
    }
  }

  const fieldProps = (field) => ({
    id: `contact-${field}`,
    name: field,
    onInput: clearFieldError,
    'aria-invalid': fieldErrors[field] ? 'true' : undefined,
    'aria-describedby': fieldErrors[field] ? `contact-${field}-error` : undefined,
  });

  return (
    <form className="nova-contact-form" id="contact-form" onSubmit={handleSubmit} noValidate>
      <h2>Send us a message</h2>
      <p>Fill in the details and send your message directly to our team.</p>
      <div className="nova-contact-form-grid">
        <label className="nova-contact-form-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <label>Your name<input {...fieldProps('name')} autoComplete="name" required /><FieldError field="name" message={fieldErrors.name} /></label>
        <label>Email address<input {...fieldProps('email')} type="email" autoComplete="email" required /><FieldError field="email" message={fieldErrors.email} /></label>
        <label>Phone / WhatsApp (optional)<input {...fieldProps('phone')} type="tel" autoComplete="tel" /><FieldError field="phone" message={fieldErrors.phone} /></label>
        <label className="nova-contact-form-wide">Subject<input {...fieldProps('subject')} required /><FieldError field="subject" message={fieldErrors.subject} /></label>
        <label className="nova-contact-form-wide">Message<textarea {...fieldProps('message')} rows="5" required /><FieldError field="message" message={fieldErrors.message} /></label>
      </div>
      <RecaptchaWidget onToken={setCaptchaToken} resetSignal={captchaReset} />
      <button className="button" type="submit" disabled={sending} aria-busy={sending}>{sending ? 'Sending…' : 'Send message'} <span aria-hidden="true">↗</span></button>
      <p className="nova-contact-form-status" role={statusIsError ? 'alert' : 'status'} aria-live="polite">{status}</p>
    </form>
  );
}
