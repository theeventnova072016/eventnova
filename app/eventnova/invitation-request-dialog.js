'use client';

import { useEffect, useRef, useState } from 'react';

export function InvitationRequestDialog({ open, onClose, contactEmail, variant = 'default' }) {
  const dialogRef = useRef(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const details = [
      `Name: ${formData.get('name')}`,
      `Email: ${formData.get('email')}`,
      `Occasion: ${formData.get('occasion')}`,
      `Event date: ${formData.get('date') || 'Not decided yet'}`,
      `Style and details: ${formData.get('details') || 'Not provided'}`,
    ].join('\n');
    const subject = encodeURIComponent(`Invitation request: ${formData.get('occasion')}`);
    const body = encodeURIComponent(details);
    setStatus('Your email app will open with your request. Review it, then press send.');
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  }

  const isDigital = variant === 'digital';

  return (
    <dialog
      className={`invitation-modal${isDigital ? ' digital-invitation-modal' : ''}`}
      ref={dialogRef}
      aria-labelledby="invitation-request-title"
      onCancel={onClose}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
    >
      <div className="invitation-modal-card">
        <button className="invitation-modal-close" type="button" onClick={onClose} aria-label="Close form">×</button>
        <div className="invitation-modal-heading">
          <div className="eyebrow blue-eyebrow">YOUR CELEBRATION, YOUR WAY</div>
          <h2 id="invitation-request-title">Tell us about your <em>invitation.</em></h2>
          <p className="invitation-modal-intro">Share a few details and we will help you find the right design.</p>
        </div>
        <div className="invitation-modal-form-body">
          <form onSubmit={handleSubmit}>
            <div className="request-form-grid">
              <label>Your name<input name="name" autoComplete="name" required /></label>
              <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
              <label>What are you celebrating?
                <select name="occasion" required defaultValue="">
                  <option value="" disabled>Choose an occasion</option>
                  <option>Wedding</option><option>Birthday</option><option>Engagement</option><option>Family gathering</option><option>Other event</option>
                </select>
              </label>
              <label>Event date<input name="date" type="date" /></label>
              <label className="request-form-wide">What style do you have in mind?
                <textarea name="details" rows="3" placeholder="Colors, mood, guest details, or anything you would like us to know" />
              </label>
            </div>
            <button className="button request-submit" type="submit">Send invitation request <span>↗</span></button>
            <p className="request-form-status" role="status" aria-live="polite">{status}</p>
          </form>
        </div>
      </div>
    </dialog>
  );
}

export function InvitationRequestButton({ contactEmail, className, children }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className={className} type="button" onClick={() => setOpen(true)}>{children}</button>
      <InvitationRequestDialog open={open} onClose={() => setOpen(false)} contactEmail={contactEmail} variant="digital" />
    </>
  );
}

export function InvitationRequestQueryHandler({ contactEmail }) {
  const [open, setOpen] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('request') === '1');

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has('request')) {
      currentUrl.searchParams.delete('request');
      window.history.replaceState({}, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
    }
    const openRequest = () => setOpen(true);
    window.addEventListener('eventnova:open-invitation-request', openRequest);
    return () => window.removeEventListener('eventnova:open-invitation-request', openRequest);
  }, []);

  return <InvitationRequestDialog open={open} onClose={() => setOpen(false)} contactEmail={contactEmail} variant="digital" />;
}
