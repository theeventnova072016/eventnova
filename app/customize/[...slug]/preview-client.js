'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

const initialDetails = { groom: 'Hamza', bride: 'Ayesha', date: '15 October 2026', time: '7:00 PM', venue: 'The Garden Courtyard, Lahore' };

export default function InvitationCustomizer({ template }) {
  const [details, setDetails] = useState(initialDetails);
  const names = useMemo(() => `${details.groom.trim() || 'Groom'} & ${details.bride.trim() || 'Bride'}`, [details.groom, details.bride]);
  const update = (field) => (event) => setDetails((current) => ({ ...current, [field]: event.target.value.slice(0, field === 'venue' ? 100 : 48) }));

  return (
    <main className="customizer-shell">
      <header className="customizer-header">
        <Link href="/invitations" className="customizer-back">← Invitation collection</Link>
        <Link href="/" className="customizer-brand">EVENTNOVA</Link>
        <span className="customizer-status">LIVE PREVIEW</span>
      </header>
      <div className="customizer-content">
        <section className="customizer-intro">
          <span>MAKE IT YOURS · {template.category.toUpperCase()}</span>
          <h1>Personalize <em>{template.name}</em></h1>
          <p>Try your event details and see them update in the invitation preview. This preview is for design review; ordering and downloads are not available here yet.</p>
        </section>
        <div className="customizer-workspace">
          <form className="customizer-fields" onSubmit={(event) => event.preventDefault()}>
            <div className="customizer-form-title"><span>YOUR DETAILS</span><button type="button" onClick={() => setDetails(initialDetails)}>Reset changes</button></div>
            <label>Groom’s name<input value={details.groom} onChange={update('groom')} autoComplete="given-name" /></label>
            <label>Bride’s name<input value={details.bride} onChange={update('bride')} autoComplete="given-name" /></label>
            <label>Wedding date<input value={details.date} onChange={update('date')} /></label>
            <label>Wedding time<input value={details.time} onChange={update('time')} /></label>
            <label>Venue / location<input value={details.venue} onChange={update('venue')} /></label>
            <div className="customizer-unavailable"><span aria-hidden="true">✳</span><p>Purchase and download unlocks will be enabled after secure payment verification is connected.</p></div>
          </form>
          <section className="customizer-preview" aria-label="Live invitation preview">
            <div className="customizer-preview-meta"><span>{template.name}</span><span>WATERMARKED PREVIEW</span></div>
            <div className="customizer-artwork">
              <img src={template.image} alt={`${template.name} invitation artwork`} />
              <div className="customizer-art-shade" />
              <div className="customizer-preview-copy">
                <span>YOU ARE INVITED</span>
                <h2 style={{ fontSize: `clamp(1.25rem, ${Math.max(1.25, 3.2 - names.length * 0.035)}vw, 2.7rem)` }}>{names}</h2>
                <i aria-hidden="true">✳</i>
                <p>{details.date || 'Your wedding date'} · {details.time || 'Your wedding time'}</p>
                <span>{details.venue || 'Your venue'}</span>
              </div>
              <div className="customizer-watermark" aria-hidden="true">EVENTNOVA · PREVIEW</div>
            </div>
            <p className="customizer-preview-note">{template.style} · Details update as you type</p>
          </section>
        </div>
      </div>
    </main>
  );
}
