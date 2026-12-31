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
  const [customer, setCustomer] = useState(null);
  const previewRef = useRef(null);
  const visitTracked = useRef(false);
  const registerLinkRef = useRef(null);
  const authLocked = accessState === 'locked';
  const canCustomize = accessState === 'allowed';
  const templateSlug = template.slug || String(template.href || '').replace(/^\/invitations\//, '').replace(/\/$/, '');
  const detailsStorageKey = `eventnova-customizer-details:${templateSlug}`;
  const customizePath = `/customize/${templateSlug}`;
  const registerHref = `/login?register=1&next=${encodeURIComponent(customizePath)}`;
  const loginHref = `/login?next=${encodeURIComponent(customizePath)}`;

  const saveDetails = (nextDetails) => {
    try {
      window.sessionStorage.setItem(detailsStorageKey, JSON.stringify(nextDetails));
    } catch {
      // Storage unavailable: details simply will not survive the auth trip.
    }
  };

  const update = (field) => (event) => {
    const value = event.target.value.slice(0, field === 'venue' ? 100 : 64);
    setDetails((current) => {
      const nextDetails = { ...current, [field]: value };
      saveDetails(nextDetails);
      return nextDetails;
    });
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

    // Logged-in customers personalize without limits and never consume a
    // guest preview. Guests get 2 free previews; the 3rd visit asks them
    // to register or log in. An expired session counts as a guest. The
    // lock is only decided after this check, so customers never see a
    // flash of the locked popup.
    let cancelled = false;
    (async () => {
      let user = null;
      try {
        const response = await fetch('/api/customer/me', { cache: 'no-store', headers: { Accept: 'application/json' } });
        if (response.ok) {
          const data = await response.json().catch(() => null);
          user = data?.user || null;
        }
      } catch {
        user = null;
      }
      if (cancelled) return;

      // Restore details entered before a trip to login/register (or an
      // earlier visit in this tab) for both guests and customers.
      try {
        const saved = JSON.parse(window.sessionStorage.getItem(detailsStorageKey) || 'null');
        if (saved && typeof saved === 'object') {
          setDetails((current) => {
            const restored = { ...current };
            for (const field of fields) {
              if (typeof saved[field.key] === 'string') restored[field.key] = saved[field.key].slice(0, field.key === 'venue' ? 100 : 64);
            }
            return restored;
          });
        }
      } catch {
        // Ignore malformed/unavailable storage.
      }

      if (user) {
        setCustomer(user);
        setAccessState('allowed');
        return;
      }
      try {
        const visitKey = 'eventnova-customizer-visits';
        const previous = Number.parseInt(window.localStorage.getItem(visitKey) || '0', 10);
        const visits = (Number.isFinite(previous) && previous > 0 ? previous : 0) + 1;
        window.localStorage.setItem(visitKey, String(visits));
        setAccessState(visits <= 2 ? 'allowed' : 'locked');
      } catch {
        setAccessState('allowed');
      }
    })();
    return () => {
      cancelled = true;
    };
    // Runs once per mount; fields/detailsStorageKey are stable per template.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Move focus to the primary action when the auth gate appears.
  useEffect(() => {
    if (authLocked) registerLinkRef.current?.focus({ preventScroll: true });
  }, [authLocked]);

  const customerFirstName = customer?.name?.trim().split(/\s+/)[0];
  const statusLabel = authLocked
    ? 'FREE PREVIEWS USED'
    : accessState === 'checking'
      ? 'CHECKING ACCESS'
      : customer
        ? 'UNLIMITED ACCESS'
        : 'LIVE PREVIEW';
  const introCopy = authLocked
    ? 'You have used your 2 free previews. Create a free account or log in to keep personalizing this invitation — your entered details are saved.'
    : accessState === 'checking'
      ? 'Checking your account…'
      : customer
        ? `Welcome back${customerFirstName ? `, ${customerFirstName}` : ''} — with your account you can personalize this invitation as often as you like. Enter your event details and see them in the complete preview.`
        : 'Enter your event details, then apply them to the complete invitation preview. Guests get 2 free previews; a free account gives you unlimited personalization.';

  return (
    <main className="customizer-shell">
      <header className="customizer-header">
        <Link href="/personalize" className="customizer-back">← Personalize</Link>
        <Link href="/" className="customizer-brand" aria-label="EventNova home"><img src="/eventnova-header-logo.png" alt="EventNova" className="customizer-brand-logo" /></Link>
        <span className="customizer-status">{statusLabel}</span>
      </header>
      <div className="customizer-content">
        <section className="customizer-intro">
          <span>MAKE IT YOURS · {category.toUpperCase()}</span>
          <h1>Personalize <em>{template.name}</em></h1>
          <p>{introCopy}</p>
        </section>
        <div className="customizer-workspace">
          <form className="customizer-fields" onSubmit={(event) => event.preventDefault()}>
            <div className="customizer-form-title"><span>{category.toUpperCase()} DETAILS</span><button type="button" disabled={!canCustomize} onClick={() => { setDetails(defaults); try { window.sessionStorage.removeItem(detailsStorageKey); } catch { /* ignore */ } }}>Reset changes</button></div>
            <fieldset className="customizer-inputs" disabled={!canCustomize}>
              {fields.map((field) => <label key={field.key}>{field.label}<input value={details[field.key]} onChange={update(field.key)} autoComplete={field.autoComplete} /></label>)}
              <p className="customizer-apply-status" aria-live="polite">Your changes appear in the preview as you type.</p>
            </fieldset>
            {authLocked ? (
              <div className="customizer-unavailable"><span aria-hidden="true">✳</span><p>Register or log in to continue — it only takes a moment, and your entered details will be kept.</p></div>
            ) : accessState === 'checking' ? (
              <div className="customizer-unavailable"><span aria-hidden="true">✳</span><p>Checking your account…</p></div>
            ) : customer ? (
              <div className="customizer-unavailable"><span aria-hidden="true">✳</span><p>Unlimited personalization is active on your account.</p></div>
            ) : (
              <div className="customizer-unavailable"><span aria-hidden="true">✳</span><p>Guests get 2 free previews. Register for unlimited personalization.</p></div>
            )}
          </form>
          <section className="customizer-preview" aria-label={`${template.name} complete invitation preview`}>
            <div className="customizer-preview-meta"><span>{template.name}</span><span>FULL TEMPLATE PREVIEW</span></div>
            <div className="customizer-template-frame customizer-live-preview">
              <iframe ref={previewRef} title={`${template.name} live invitation preview`} src={`${template.href}?customize=1`} />
              <div className="customizer-watermark" aria-hidden="true"><span>EVENTNOVA · PREVIEW</span></div>
              <div className="customizer-watermark" aria-hidden="true"><span>EVENTNOVA · PREVIEW</span></div>
              {authLocked && <div className="customizer-auth-alert">
                <div className="customizer-auth-alert-card" role="alertdialog" aria-labelledby="customizer-auth-alert-title" aria-describedby="customizer-auth-alert-copy">
                  <span aria-hidden="true">✳</span>
                  <p>FREE PREVIEWS USED</p>
                  <h2 id="customizer-auth-alert-title">You’ve used your 2 free previews</h2>
                  <p className="customizer-auth-alert-copy" id="customizer-auth-alert-copy">Create a free account or log in to continue personalizing this invitation as often as you like. Your entered details are saved and will be here when you return.</p>
                  <div className="customizer-auth-alert-actions">
                    <Link ref={registerLinkRef} href={registerHref} onClick={() => saveDetails(details)}>Register — it’s free</Link>
                    <Link href={loginHref} onClick={() => saveDetails(details)}>Login</Link>
                    <Link href="/personalize">Back to templates</Link>
                  </div>
                </div>
              </div>}
            </div>
            <p className="customizer-preview-note">Your invitation artwork and event details update here as you type. {authLocked ? 'Register or log in to continue personalizing.' : customer ? 'Unlimited previews with your account.' : 'This is a live design preview.'}</p>
          </section>
        </div>
      </div>
    </main>
  );
}
