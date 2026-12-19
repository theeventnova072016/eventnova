'use client';

import { useState } from 'react';

export default function ContactForm({ contactEmail }) {
  const [status, setStatus] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const subject = `EventNova contact: ${formData.get('subject')}`;
    const body = [
      `Name: ${formData.get('name')}`,
      `Email: ${formData.get('email')}`,
      '',
      formData.get('message'),
    ].join('\n');

    setStatus('Your email app will open with your message. Review it, then press send.');
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="nova-contact-form" onSubmit={handleSubmit}>
      <h2>Send us a message</h2>
      <p>Fill in the details and we will prepare an email for you to review and send.</p>
      <div className="nova-contact-form-grid">
        <label>Your name<input name="name" autoComplete="name" required /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
        <label className="nova-contact-form-wide">Subject<input name="subject" required /></label>
        <label className="nova-contact-form-wide">Message<textarea name="message" rows="5" required /></label>
      </div>
      <button className="button" type="submit">Prepare message <span aria-hidden="true">↗</span></button>
      <p className="nova-contact-form-status" role="status" aria-live="polite">{status}</p>
    </form>
  );
}
