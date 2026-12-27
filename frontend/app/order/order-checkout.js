'use client';

import { useMemo, useState } from 'react';
import RecaptchaWidget from '../eventnova/recaptcha-widget';

const occasions = ['Full wedding', 'Birthday', 'Engagement', 'Corporate event', 'Other celebration'];
const invitationSections = ['Bismillah and Quran verse', 'Events and schedule', 'Countdown', 'Venue and maps', 'RSVP', 'Our story', 'Photo gallery', 'Dress code', 'Dua for the couple', 'Gift note'];
const weddingEvents = ['Engagement', 'Mehndi', 'Mayoun', 'Nikah', 'Baraat', 'Walima', 'Reception', 'Other'];
const birthdayEvents = ['Birthday party', 'Birthday dinner', 'Birthday brunch', 'Cake cutting', 'Other'];
const otherEvents = ['Engagement', 'Meeting', 'Dinner', 'Lunch', 'Conference', 'Graduation', 'Party', 'Other'];
const occasionCategory = (occasion) => occasion === 'Birthday' ? 'Birthday' : ['Full wedding', 'Engagement'].includes(occasion) ? 'Wedding' : occasion ? 'Events' : '';
const categoryOccasion = (category) => ({ Wedding: 'Full wedding', Birthday: 'Birthday', Events: 'Corporate event' })[category] || '';

function Field({ label, optional, required, children, className = '' }) {
  return <label className={`order-field ${className}`}><span>{label}{required && <> <i>*</i></>}{optional && <> <small>(OPTIONAL)</small></>}</span>{children}</label>;
}

function ChoicePills({ label, items, value, onChange, multi = false }) {
  return <fieldset className="order-choice"><legend>{label}</legend><div className="order-choice-pills">{items.map((item) => {
    const active = multi ? value.includes(item) : value === item;
    return <button className={active ? 'is-active' : ''} type="button" key={item} aria-pressed={active} onClick={() => onChange(multi ? (active ? value.filter((entry) => entry !== item) : [...value, item]) : item)}>{item}</button>;
  })}</div></fieldset>;
}

export default function OrderCheckout({ templates, initialDesign, initialPlan = 'Signature', paymentMethods, planPrices = { Signature: 5000, Bespoke: 15000 } }) {
  const [plan, setPlan] = useState(initialPlan);
  const [design, setDesign] = useState(initialDesign);
  const [form, setForm] = useState({ name: '', phone: '', email: '', occasion: categoryOccasion(templates.find((item) => item.name === initialDesign)?.category), groom: '', bride: '', groomParents: '', brideParents: '', celebrantFullName: '', age: '', hostName: '', eventTitle: '', invitationFrom: 'Groom’s family', reachBy: 'WhatsApp', rsvp: 'Yes, add RSVP', replyBy: '', guestPhone: '', music: 'The template’s music', photos: 'No photos', story: '', style: '', colours: '', language: 'English', inspiration: '', neededBy: '', paymentMethod: 'JazzCash', transactionId: '' });
  const [events, setEvents] = useState([{ type: '', date: '', time: '', city: '', venue: '', map: '', dress: '' }]);
  const [sections, setSections] = useState(['Bismillah and Quran verse', 'Events and schedule', 'Countdown', 'Venue and maps', 'RSVP']);
  const [submitting, setSubmitting] = useState(false);
  const [consent, setConsent] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [orderResult, setOrderResult] = useState(null);
  const [requestKey, setRequestKey] = useState('');
  const selected = useMemo(() => templates.find((item) => item.name === design) || null, [templates, design]);
  const category = occasionCategory(form.occasion);
  const availableTemplates = category ? templates.filter((template) => template.category === category) : templates;
  const eventTypes = category === 'Wedding' ? weddingEvents : category === 'Birthday' ? birthdayEvents : otherEvents;
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  function changeOccasion(occasion) {
    setForm((current) => ({ ...current, occasion, invitationFrom: occasionCategory(occasion) === 'Wedding' ? 'Groom’s family' : 'Host' }));
    if (selected && selected.category !== occasionCategory(occasion)) setDesign('');
    setEvents((current) => current.map((item) => ({ ...item, type: '' })));
  }
  function changeDesign(name) {
    setDesign(name);
    const next = templates.find((item) => item.name === name);
    if (next && next.category !== category) {
      setForm((current) => ({ ...current, occasion: categoryOccasion(next.category), invitationFrom: next.category === 'Wedding' ? 'Groom’s family' : 'Host' }));
      setEvents((current) => current.map((item) => ({ ...item, type: '' })));
    }
  }
  const updateEvent = (index, key, value) => setEvents((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));

  async function submitOrder(event) {
    event.preventDefault();
    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !captchaToken) {
      setOrderResult({ ok: false, message: 'Please complete the reCAPTCHA check.' });
      return;
    }
    setSubmitting(true);
    setOrderResult(null);
    const activeRequestKey = requestKey || window.crypto.randomUUID();
    setRequestKey(activeRequestKey);
    const templateSlug = selected?.href.split('/').filter(Boolean).slice(1).join('/') || '';
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request_key: activeRequestKey,
          plan_code: plan.toLowerCase(),
          template_slug: plan === 'Signature' ? templateSlug : null,
          customer_name: form.name,
          customer_email: form.email,
          customer_phone: form.phone,
          contact_preference: form.reachBy,
          occasion: form.occasion,
          payment_method: form.paymentMethod === 'Bank transfer' ? 'bank_transfer' : form.paymentMethod.toLowerCase(),
          consent,
          captcha_token: captchaToken,
          events,
          invitation_details: {
            ...(category === 'Wedding' ? { groom: form.groom, bride: form.bride, groomParents: form.groomParents, brideParents: form.brideParents } :
              category === 'Birthday' ? { celebrantFullName: form.celebrantFullName, age: form.age } :
              { hostName: form.hostName, eventTitle: form.eventTitle }),
            invitationFrom: form.invitationFrom,
            reachBy: form.reachBy,
            rsvp: form.rsvp,
            replyBy: form.replyBy,
            guestPhone: form.guestPhone,
            music: form.music,
            photos: form.photos,
            story: form.story,
            style: form.style,
            colours: form.colours,
            language: form.language,
            sections,
            inspiration: form.inspiration,
            neededBy: form.neededBy,
            transactionId: form.transactionId,
          },
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'We couldn’t save your order. Please try again.');
      window.location.assign(`/order/success?order=${encodeURIComponent(result.orderNumber)}`);
    } catch (error) {
      setOrderResult({ ok: false, message: error.message || 'We couldn’t save your order. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  const input = (name, type = 'text', placeholder = '', required = false, autoComplete) => <input name={name} type={type} value={form[name]} onChange={update} placeholder={placeholder} required={required} autoComplete={autoComplete} />;

  return (
    <section className="order-layout" aria-label="Invitation checkout">
      <form className="order-form" onSubmit={submitOrder}>
        <section className="order-block">
          <h2>Your plan</h2><p className="order-help">Both include hosting, your personalised link, RSVP, and free revisions. No hidden charges.</p>
          <div className="order-plan-grid">{['Signature', 'Bespoke'].map((option) => <label className={`order-plan-option${plan === option ? ' is-selected' : ''}`} key={option}>
            <input type="radio" name="plan" value={option} checked={plan === option} onChange={() => setPlan(option)} />
            <span className="order-plan-copy"><strong>{option}</strong><small>{option === 'Signature' ? 'Any template from our collection (premium designs may cost more)' : 'A custom design, created from scratch'}</small></span><b>Rs. {Number(planPrices[option]).toLocaleString('en-PK')}</b>
          </label>)}</div>
        </section>

        {plan === 'Signature' ? <section className="order-block">
          <h2>Your template</h2><p className="order-help">Pick the design you love. You can preview it before ordering.</p>
          <div className="order-template-row"><Field label="TEMPLATE" required><select value={design} onChange={(event) => changeDesign(event.target.value)} required><option value="">Select a template</option>{availableTemplates.map((template) => <option key={template.name} value={template.name}>{template.name}</option>)}</select></Field><a className={`order-text-link${selected ? '' : ' is-disabled'}`} href={selected?.href || '/invitations'} target={selected ? '_blank' : undefined} rel={selected ? 'noreferrer' : undefined}>{selected ? 'Preview' : 'Choose a template'} </a></div>
        </section> : <section className="order-block">
          <h2>Your design brief</h2><p className="order-help">Tell us about the invitation you imagine. Our designer will create it from scratch and share the first version with you.</p>
          <Field label="STYLE YOU LIKE" required><select name="style" value={form.style} onChange={update} required><option value="">Select a style</option>{['Classic and elegant', 'Floral and romantic', 'Modern and minimal', 'Traditional', 'I have my own idea'].map((item) => <option key={item}>{item}</option>)}</select></Field>
          <div className="order-fields-grid"><Field label="COLOURS" optional>{input('colours', 'text', 'e.g. ivory, gold and dusty pink')}</Field><ChoicePills label="LANGUAGE *" items={['English', 'Urdu', 'Both']} value={form.language === 'English and Urdu' ? 'Both' : form.language} onChange={(value) => setForm((current) => ({ ...current, language: value === 'Both' ? 'English and Urdu' : value }))} /></div>
          <ChoicePills label="SECTIONS YOU WOULD LIKE (OPTIONAL)" items={invitationSections} value={sections} onChange={setSections} multi />
          <Field label="IDEAS AND INSPIRATION" optional><textarea name="inspiration" value={form.inspiration} onChange={update} rows="4" placeholder="Describe the look you have in mind, and paste links to invitations or references you love." /></Field>
          <Field label="NEEDED BY" optional>{input('neededBy', 'date')}</Field>
        </section>}

        <section className="order-block">
          <h2>Your details</h2><p className="order-help">So we can reach you about your order.</p>
          <Field label="FULL NAME" required>{input('name', 'text', '', true, 'name')}</Field>
          <div className="order-fields-grid"><Field label="PHONE / WHATSAPP" required>{input('phone', 'tel', '0300 1234567', true, 'tel')}</Field><Field label="EMAIL" required>{input('email', 'email', '', true, 'email')}</Field></div>
          <ChoicePills label="REACH ME ON" items={['WhatsApp', 'Email', 'Phone call']} value={form.reachBy} onChange={(value) => setForm((current) => ({ ...current, reachBy: value }))} />
        </section>

        <section className="order-block">
          <h2>Your occasion</h2><p className="order-help">Names exactly as they should appear on the invitation.</p>
          <Field label="WHAT IS THE INVITATION FOR?" required><select name="occasion" value={form.occasion} onChange={(event) => changeOccasion(event.target.value)} required><option value="">Select an occasion</option>{occasions.map((item) => <option key={item}>{item}</option>)}</select></Field>
          {category === 'Wedding' && <>
          <div className="order-fields-grid"><Field label="GROOM’S FULL NAME" required>{input('groom', 'text', 'e.g. Hamza Khan', true)}</Field><Field label="BRIDE’S FULL NAME" required>{input('bride', 'text', 'e.g. Ayesha Khan', true)}</Field></div>
          <div className="order-fields-grid"><Field label="GROOM’S PARENTS" optional>{input('groomParents', 'text', 'e.g. Mr & Mrs Tariq Khan')}</Field><Field label="BRIDE’S PARENTS" optional>{input('brideParents', 'text', 'e.g. Mr & Mrs Ahmed Khan')}</Field></div>
          <ChoicePills label="THE INVITATION IS FROM" items={['Groom’s family', 'Bride’s family', 'Both families', 'The couple']} value={form.invitationFrom} onChange={(value) => setForm((current) => ({ ...current, invitationFrom: value }))} />
          </>}
          {category === 'Birthday' && <>
            <Field label="BIRTHDAY PERSON’S FULL NAME" required>{input('celebrantFullName', 'text', 'e.g. Ayesha Khan', true)}</Field>
            <Field label="AGE TURNING" optional><input type="number" min="1" max="120" name="age" value={form.age} onChange={update} placeholder="e.g. 25" /></Field>
          </>}
          {category === 'Events' && <>
            <Field label="EVENT NAME" required>{input('eventTitle', 'text', 'e.g. Annual company dinner', true)}</Field>
            <Field label="HOST OR ORGANISATION" required>{input('hostName', 'text', 'e.g. Acme Events', true)}</Field>
          </>}
        </section>

        <section className="order-block">
          <h2>Your events</h2><p className="order-help">Add every function the invitation should show, e.g. Mehndi, Nikah, Barat and Walima.</p>
          <div className="order-events">{events.map((event, index) => <div className="order-event-card" key={index}>
            <h3>Event {index + 1}</h3><div className="order-fields-grid"><Field label="EVENT" required><select value={event.type} onChange={(e) => updateEvent(index, 'type', e.target.value)} required><option value="">Select</option>{eventTypes.map((item) => <option key={item}>{item}</option>)}</select></Field><Field label="DATE" required><input type="date" value={event.date} onChange={(e) => updateEvent(index, 'date', e.target.value)} required /></Field></div>
            <div className="order-fields-grid"><Field label="TIME" optional><input type="time" value={event.time} onChange={(e) => updateEvent(index, 'time', e.target.value)} /></Field><Field label="CITY" required><input value={event.city} onChange={(e) => updateEvent(index, 'city', e.target.value)} placeholder="e.g. Lahore" required /></Field></div>
            <Field label="VENUE" required><input value={event.venue} onChange={(e) => updateEvent(index, 'venue', e.target.value)} placeholder="e.g. Aura Grande Enclave" required /></Field>
            <Field label="GOOGLE MAPS LINK" optional><input type="url" value={event.map} onChange={(e) => updateEvent(index, 'map', e.target.value)} placeholder="https://maps.app.goo.gl/..." /></Field>
            <Field label="DRESS CODE OR COLOURS" optional><input value={event.dress} onChange={(e) => updateEvent(index, 'dress', e.target.value)} placeholder="e.g. Yellow and green, desi formal" /></Field>
            {events.length > 1 && <button className="order-remove-event" type="button" onClick={() => setEvents((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove event</button>}
          </div>)}</div>
          <button className="order-add-event" type="button" onClick={() => setEvents((current) => [...current, { type: '', date: '', time: '', city: '', venue: '', map: '', dress: '' }])}>＋ Add another event</button>
        </section>

        <section className="order-block">
          <h2>On your invitation</h2><p className="order-help">Everything is optional. You can also send these details to us later on WhatsApp.</p>
          <ChoicePills label="GUEST REPLIES (RSVP)" items={['Yes, add RSVP', 'No RSVP']} value={form.rsvp} onChange={(value) => setForm((current) => ({ ...current, rsvp: value }))} />
          <div className="order-fields-grid"><Field label="REPLY BY" optional>{input('replyBy', 'date')}</Field><Field label="NUMBER FOR GUEST QUESTIONS" optional>{input('guestPhone', 'tel', '0300 1234567')}</Field></div>
          <ChoicePills label="BACKGROUND MUSIC" items={['The template’s music', 'I will send a song', 'No music']} value={form.music} onChange={(value) => setForm((current) => ({ ...current, music: value }))} />
          <ChoicePills label="PHOTOS" items={['I will send photos', 'No photos']} value={form.photos} onChange={(value) => setForm((current) => ({ ...current, photos: value }))} />
          <Field label="A MESSAGE OR YOUR STORY" optional><textarea name="story" value={form.story} onChange={update} rows="4" placeholder="A few lines for your guests, how you met, or a dua you would like included." /></Field>
        </section>

        <section className="order-block order-payment-section" aria-labelledby="order-payment-title">
          <h2 id="order-payment-title">Payment</h2><p className="order-help">Choose your preferred method. We’ll confirm availability and share the payment instructions after reviewing your order.</p>
          <div className="order-payment-options">{[['JazzCash', 'Mobile wallet'], ['Easypaisa', 'Mobile wallet'], ['Bank transfer', 'IBFT or Raast']].map(([method, detail]) => <label className={`order-payment-option${form.paymentMethod === method ? ' is-selected' : ''}`} key={method}><input type="radio" name="paymentMethod" value={method} checked={form.paymentMethod === method} onChange={update} /><span><strong>{method}</strong><small>{detail}</small></span></label>)}</div>
          <div className="order-payment-note" aria-label={`${form.paymentMethod} payment details`}><div><h3>{form.paymentMethod} details</h3><dl className="order-payment-details"><div><dt>Account title</dt><dd>{paymentMethods[form.paymentMethod].accountTitle}</dd></div><div><dt>{form.paymentMethod === 'Bank transfer' ? 'Account / IBAN' : 'Number'}</dt><dd>{paymentMethods[form.paymentMethod].number}</dd></div></dl><p>Please confirm payment details with EventNova before sending a transfer.</p></div></div>
          <Field label="TRANSACTION ID" optional><input name="transactionId" value={form.transactionId} onChange={update} placeholder="Add a reference if payment was already arranged" /></Field>
        </section>
        <RecaptchaWidget onToken={setCaptchaToken} />
        <label className="order-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required /><span>I confirm these details are correct and agree to be contacted about my order.</span></label>
        <button className="order-submit" type="submit" disabled={submitting || orderResult?.ok}>{submitting ? 'Submitting…' : orderResult?.ok ? 'Order received' : 'Place order'} <span aria-hidden="true">↗</span></button>
        {orderResult && <p className={`order-sent-message${orderResult.ok ? '' : ' is-error'}`} role="status">{orderResult.message}</p>}
      </form>

      <aside className="order-summary" aria-label="Order summary">
        <h2>Your selection</h2>
        {plan === 'Signature' && selected && <div className="order-summary-art"><img src={selected.image} alt={`${selected.name} invitation design`} /></div>}
        <dl><div><dt>Plan</dt><dd>{plan}</dd></div>{plan === 'Signature' && <div><dt>Template</dt><dd>{selected?.name || 'Not selected'}</dd></div>}<div><dt>Price</dt><dd>Rs. {Number(planPrices[plan]).toLocaleString('en-PK')}</dd></div><div><dt>Includes</dt><dd>{plan === 'Signature' ? 'Hosting, personalised link, revisions' : 'Custom design, hosting, personalised link, revisions'}</dd></div></dl>
        <a className="order-summary-link" href="/invitations">Browse templates <span>↗</span></a>
        <p className="order-summary-note">{plan === 'Signature' ? 'Ready within 3 days after payment is confirmed (unless extra requirements or revisions are requested).' : 'Designed from scratch for you. We confirm the delivery date together before work begins.'} No hidden charges.</p>
      </aside>
    </section>
  );
}
