'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const fieldsByCategory = {
  Wedding: [
    { key: 'groom', label: 'Groom’s name', initial: 'Ali', autoComplete: 'given-name' },
    { key: 'bride', label: 'Bride’s name', initial: 'Fatima', autoComplete: 'given-name' },
    { key: 'date', label: 'Wedding date', initial: '16 December 2026' },
    { key: 'venue', label: 'Venue / location', initial: 'Dera Dari, Lahore' },
  ],
  Birthday: [
    { key: 'celebrantFullName', label: 'Birthday person’s name', initial: 'Aarav Khan', autoComplete: 'given-name' },
    { key: 'date', label: 'Birthday date', initial: '21 March 2027' },
    { key: 'venue', label: 'Party venue', initial: 'The Garden Hall' },
  ],
  Events: [
    { key: 'eventName', label: 'Event title', initial: '' },
    { key: 'date', label: 'Event date', initial: '21 March 2027' },
    { key: 'venue', label: 'Event location', initial: 'Your event venue' },
  ],
};

function initialValues(fields, templateName) {
  return Object.fromEntries(fields.map(({ key, initial }) => [key, key === 'eventName' ? templateName || initial : initial]));
}

const weddingFieldDefinitions = [
  { key: 'bride', label: 'Bride’s name', initial: 'Fatima' },
  { key: 'groom', label: 'Groom’s name', initial: 'Ali' },
  { key: 'date', label: 'Wedding date', initial: '16 December 2026' },
  { key: 'venue', label: 'Venue / location', initial: 'Dera Dari, Lahore' },
];

export default function InvitationCustomizer({ template }) {
  const category = fieldsByCategory[template.category] ? template.category : 'Events';
  const fields = template.category === 'Wedding' ? weddingFieldDefinitions : fieldsByCategory[category];
  const defaults = initialValues(fields, template.name);
  const [details, setDetails] = useState(defaults);
  const [accessState, setAccessState] = useState('checking');
  const previewRef = useRef(null);
  const visitTracked = useRef(false);
  const purchaseLocked = accessState === 'locked';
  const canCustomize = accessState === 'allowed';
  const update = (field) => (event) => {
    setDetails((current) => ({ ...current, [field]: event.target.value.slice(0, field === 'venue' ? 100 : 64) }));
  };
  useEffect(() => {
    const send = () => previewRef.current?.contentWindow?.postMessage({ type: 'eventnova:personalize-preview', details }, window.location.origin);
    const ready = (event) => { if (event.origin === window.location.origin && event.data?.type === 'eventnova:preview-ready') send(); };
    window.addEventListener('message', ready);
    send();
    return () => window.removeEventListener('message', ready);
  }, [details]);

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

  const previewName = category === 'Wedding'
    ? [details.groom, details.bride].filter(Boolean).join(' & ')
    : details.celebrant || details.eventName || template.name;

  return (
    <main className="customizer-shell">
      <header className="customizer-header">
        <Link href="/personalize" className="customizer-back">← Personalize</Link>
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
          <form className="customizer-fields" onSubmit={(event) => event.preventDefault()}>
            <div className="customizer-form-title"><span>{category.toUpperCase()} DETAILS</span><button type="button" disabled={!canCustomize} onClick={() => setDetails(defaults)}>Reset changes</button></div>
            <fieldset className="customizer-inputs" disabled={!canCustomize}>
              {fields.map((field) => <label key={field.key}>{field.label}<input value={details[field.key]} onChange={update(field.key)} autoComplete={field.autoComplete} /></label>)}
              <p className="customizer-apply-status" aria-live="polite">Your changes appear in the preview as you type.</p>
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
            <div className="customizer-template-frame customizer-live-preview">
              <iframe ref={previewRef} title={`${template.name} live invitation preview`} src={`${template.href}?customize=1`} />
              <div className="customizer-watermark" aria-hidden="true"><span>EVENTNOVA · PREVIEW</span></div>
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
            <p className="customizer-preview-note">Your invitation artwork and event details update here as you type. {purchaseLocked ? 'Purchase is required to continue customizing.' : 'This is a live design preview.'}</p>
          </section>
        </div>
      </div>
    </main>
  );
}
