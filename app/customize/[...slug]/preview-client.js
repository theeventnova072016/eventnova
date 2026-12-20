'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const fieldsByCategory = {
  Wedding: [
    { key: 'groom', label: 'Groom’s name', initial: 'Ali', autoComplete: 'given-name' },
    { key: 'bride', label: 'Bride’s name', initial: 'Fatima', autoComplete: 'given-name' },
    { key: 'date', label: 'Wedding date', initial: '16 December 2026' },
    { key: 'time', label: 'Wedding time', initial: '7:00 PM' },
    { key: 'venue', label: 'Venue / location', initial: 'Dera Dari, Lahore' },
  ],
  Birthday: [
    { key: 'celebrant', label: 'Birthday person’s name', initial: 'Aarav', autoComplete: 'given-name' },
    { key: 'age', label: 'Age to celebrate', initial: '18' },
    { key: 'date', label: 'Birthday date', initial: '21 March 2027' },
    { key: 'time', label: 'Party time', initial: '6:30 PM' },
    { key: 'venue', label: 'Party venue', initial: 'The Garden Hall' },
  ],
  Events: [
    { key: 'eventName', label: 'Event title', initial: '' },
    { key: 'host', label: 'Host / organization', initial: 'Your organization' },
    { key: 'date', label: 'Event date', initial: '21 March 2027' },
    { key: 'time', label: 'Start time', initial: '6:30 PM' },
    { key: 'venue', label: 'Event location', initial: 'Your event venue' },
  ],
};

function initialValues(fields, templateName) {
  return Object.fromEntries(fields.map(({ key, initial }) => [key, key === 'eventName' ? templateName || initial : initial]));
}

export default function InvitationCustomizer({ template }) {
  const category = fieldsByCategory[template.category] ? template.category : 'Events';
  const fields = fieldsByCategory[category];
  const defaults = initialValues(fields, template.name);
  const [details, setDetails] = useState(defaults);
  const [appliedDetails, setAppliedDetails] = useState(defaults);
  const [previewApplied, setPreviewApplied] = useState(false);
  const [accessState, setAccessState] = useState('checking');
  const previewRef = useRef(null);
  const [previewReady, setPreviewReady] = useState(false);
  const visitTracked = useRef(false);
  const purchaseLocked = accessState === 'locked';
  const canCustomize = accessState === 'allowed';
  const update = (field) => (event) => {
    setDetails((current) => ({ ...current, [field]: event.target.value.slice(0, field === 'venue' ? 100 : 64) }));
    setPreviewApplied(false);
  };

  useEffect(() => {
    if (visitTracked.current) return;
    visitTracked.current = true;
    try {
      const visitKey = 'eventnova-customizer-visits';
      const previous = Number.parseInt(window.localStorage.getItem(visitKey) || '0', 10);
      const visits = (Number.isFinite(previous) && previous > 0 ? previous : 0) + 1;
      window.localStorage.setItem(visitKey, String(visits));
      setAccessState(visits <= 2 ? 'allowed' : 'locked');
    } catch {
      setAccessState('allowed');
    }
  }, []);

  useEffect(() => {
    const receivePreviewReady = (event) => {
      if (event.origin !== window.location.origin || event.source !== previewRef.current?.contentWindow) return;
      if (event.data?.type === 'eventnova:preview-ready') setPreviewReady(true);
    };
    window.addEventListener('message', receivePreviewReady);
    if (previewReady) {
      previewRef.current?.contentWindow?.postMessage({
        type: 'eventnova:personalize-preview',
        details: appliedDetails,
      }, window.location.origin);
    }
    const preventContextMenu = (event) => event.preventDefault();
    document.addEventListener('contextmenu', preventContextMenu);
    return () => {
      window.removeEventListener('message', receivePreviewReady);
      document.removeEventListener('contextmenu', preventContextMenu);
    };
  }, [appliedDetails, previewReady]);

  return (
    <main className="customizer-shell">
      <header className="customizer-header">
        <Link href="/invitations" className="customizer-back">← Invitation collection</Link>
        <Link href="/" className="customizer-brand" aria-label="EventNova home"><img src="/eventnova-header-logo.png" alt="EventNova" className="customizer-brand-logo" /></Link>
        <span className="customizer-status">{purchaseLocked ? 'PURCHASE REQUIRED' : accessState === 'checking' ? 'CHECKING ACCESS' : 'LIVE PREVIEW'}</span>
      </header>
      <div className="customizer-content">
        <section className="customizer-intro">
          <span>MAKE IT YOURS · {category.toUpperCase()}</span>
          <h1>Personalize <em>{template.name}</em></h1>
          <p>{purchaseLocked ? 'You have used the two free customization visits. Purchase this design to continue customizing.' : accessState === 'checking' ? 'Checking your free preview visits…' : 'Enter your event details, then apply them to the complete invitation preview. Ordering and downloads are not available here yet.'}</p>
        </section>
        <div className="customizer-workspace">
          <form className="customizer-fields" onSubmit={(event) => { event.preventDefault(); if (!canCustomize) return; setAppliedDetails(details); setPreviewApplied(true); }}>
            <div className="customizer-form-title"><span>{category.toUpperCase()} DETAILS</span><button type="button" disabled={!canCustomize} onClick={() => { setDetails(defaults); setPreviewApplied(false); }}>Reset changes</button></div>
            <fieldset className="customizer-inputs" disabled={!canCustomize}>
              {fields.map((field) => <label key={field.key}>{field.label}<input value={details[field.key]} onChange={update(field.key)} autoComplete={field.autoComplete} /></label>)}
              <button className="customizer-apply-button" type="submit">Update template preview <span aria-hidden="true">↗</span></button>
              <p className="customizer-apply-status" aria-live="polite">{previewApplied ? 'Your details are now shown in the template preview.' : 'Your changes appear in the preview after you apply them.'}</p>
            </fieldset>
            {purchaseLocked ? (
              <div className="customizer-unavailable"><span aria-hidden="true">🔒</span><p>Purchase this invitation to unlock more customization visits.</p></div>
            ) : accessState === 'checking' ? (
              <div className="customizer-unavailable"><span aria-hidden="true">✳</span><p>Checking your browser’s preview visit count.</p></div>
            ) : (
              <div className="customizer-unavailable"><span aria-hidden="true">✳</span><p>Purchase and download unlocks will be enabled after secure payment verification is connected.</p></div>
            )}
          </form>
          <section className="customizer-preview" aria-label={`${template.name} complete invitation preview`}>
            <div className="customizer-preview-meta"><span>{template.name}</span><span>FULL TEMPLATE PREVIEW</span></div>
            <div className="customizer-template-frame">
              <iframe
                ref={previewRef}
                title={`${template.name} complete invitation`}
                src={`${template.href}?customize=1`}
              />
              <div className="customizer-watermark" aria-hidden="true"><span>EVENTNOVA · PREVIEW</span></div>
              {purchaseLocked && <div className="customizer-purchase-alert" role="alert" aria-live="assertive">
                <div className="customizer-purchase-alert-card">
                  <span aria-hidden="true">✳</span>
                  <p>DESIGN ACCESS REQUIRED</p>
                  <h2>Please purchase first</h2>
                  <p className="customizer-purchase-alert-copy">You have used both free customization visits. Please purchase this invitation before customizing the template preview again.</p>
                  <div className="customizer-purchase-alert-actions"><Link href="/contact">Ask about this design</Link><Link href="/invitations">Back to invitations</Link></div>
                </div>
              </div>}
            </div>
            <p className="customizer-preview-note">The complete invitation page is shown here. {purchaseLocked ? 'Purchase is required to continue customizing.' : 'Apply your details to update the template preview.'}</p>
          </section>
        </div>
      </div>
    </main>
  );
}
