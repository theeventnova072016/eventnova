'use client';

import { useState } from 'react';

/**
 * Self-contained share controls for an invitation template (catalog card,
 * template page, …). Inline styles only, so it can be dropped into
 * landing-client.js / the catalog without touching eventnova.css.
 *
 * Props:
 *   title  – template name, e.g. "Wisteria Engagement"
 *   text   – optional share message (defaults to a line built from title)
 *   url    – absolute URL or site-relative path (defaults to current page)
 *   label  – optional heading shown above the buttons
 */
export default function ShareTemplateButton({ title = 'this invitation', text, url, label }) {
  const [status, setStatus] = useState('');

  const shareUrl = () => {
    if (url && /^https?:\/\//i.test(url)) return url;
    if (typeof window === 'undefined') return url || '';
    return new URL(url || window.location.href, window.location.origin).href;
  };
  const shareText = text || `Take a look at the ${title} invitation design on EventNova:`;

  const copyLink = async () => {
    const link = shareUrl();
    try {
      await navigator.clipboard.writeText(link);
      setStatus('Link copied');
    } catch {
      const field = document.createElement('textarea');
      field.value = link;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand?.('copy');
      field.remove();
      setStatus(copied ? 'Link copied' : link);
    }
  };

  const share = async () => {
    const link = shareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title, text: shareText, url: link });
        setStatus('');
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return; // guest closed the sheet
      }
    }
    await copyLink();
  };

  const whatsappHref = () =>
    `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl()}`)}`;

  const buttonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    minHeight: '2.75rem',
    padding: '0.55rem 1rem',
    borderRadius: '999px',
    border: '1px solid rgba(74, 53, 87, 0.35)',
    background: 'rgba(255, 255, 255, 0.85)',
    color: '#4a3557',
    font: 'inherit',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
      {label ? <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{label}</span> : null}
      <button type="button" style={buttonStyle} onClick={share} aria-label={`Share ${title}`}>
        Share
      </button>
      <button type="button" style={buttonStyle} onClick={copyLink} aria-label={`Copy link to ${title}`}>
        Copy link
      </button>
      <a
        style={{ ...buttonStyle, background: '#25d366', borderColor: '#25d366', color: '#ffffff' }}
        href={whatsappHref()}
        target="_blank"
        rel="noreferrer"
        aria-label={`Share ${title} on WhatsApp`}
      >
        WhatsApp
      </a>
      <span role="status" aria-live="polite" style={{ fontSize: '0.85rem' }}>
        {status}
      </span>
    </div>
  );
}
