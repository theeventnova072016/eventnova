'use client';

import { useMemo, useState } from 'react';

const prices = { Signature: 'Rs. 5,000', Bespoke: 'Rs. 15,000' };
const occasions = ['Full wedding', 'Birthday', 'Engagement', 'Corporate event', 'Other celebration'];
const invitationSections = ['Bismillah and Quran verse', 'Events and schedule', 'Countdown', 'Venue and maps', 'RSVP', 'Our story', 'Photo gallery', 'Dress code', 'Dua for the couple', 'Gift note'];
const eventTypes = ['Mehndi', 'Mayoun', 'Nikah', 'Baraat', 'Walima', 'Birthday', 'Reception', 'Other'];

function Field({ label, optional, required, children, className = '' }) {
  return <label className={`order-field ${className}`}><span>{label}{required && <> <i>*</i></>}{optional && <> <small>(OPTIONAL)</small></>}</span>{children}</label>;
}

function ChoicePills({ label, items, value, onChange, multi = false }) {
  return <fieldset className="order-choice"><legend>{label}</legend><div className="order-choice-pills">{items.map((item) => {
    const active = multi ? value.includes(item) : value === item;
    return <button className={active ? 'is-active' : ''} type="button" key={item} aria-pressed={active} onClick={() => onChange(multi ? (active ? value.filter((entry) => entry !== item) : [...value, item]) : item)}>{item}</button>;
  })}</div></fieldset>;
}

export default function OrderCheckout({ templates, initialDesign, initialPlan = 'Signature', paymentMethods, contactEmail }) {
  const [plan, setPlan] = useState(initialPlan);
  const [design, setDesign] = useState(initialDesign);
  const [form, setForm] = useState({ name: '', phone: '', email: '', occasion: '', groom: '', bride: '', groomParents: '', brideParents: '', invitationFrom: 'Groom’s family', reachBy: 'WhatsApp', rsvp: 'Yes, add RSVP', replyBy: '', guestPhone: '', music: 'The template’s music', photos: 'No photos', story: '', style: '', colours: '', language: 'English', inspiration: '', neededBy: '', paymentMethod: 'JazzCash', transactionId: '' });
  const [events, setEvents] = useState([{ type: '', date: '', time: '', city: '', venue: '', map: '', dress: '' }]);
  const [sections, setSections] = useState(['Bismillah and Quran verse', 'Events and schedule', 'Countdown', 'Venue and maps', 'RSVP']);
  const [sent, setSent] = useState(false);
  const selected = useMemo(() => templates.find((item) => item.name === design) || null, [templates, design]);
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const updateEvent = (index, key, value) => setEvents((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));

  function submitOrder(event) {
    event.preventDefault();
    const details = [
      'Hello EventNova, I would like to place an invitation order.', '', `Plan: ${plan}`, `Price: ${prices[plan]}`,
      `Template: ${plan === 'Signature' ? design : 'Bespoke custom design'}`, `Customer: ${form.name}`, `Phone / WhatsApp: ${form.phone}`, `Email: ${form.email}`,
      `Occasion: ${form.occasion}`, `Couple / event names: ${form.groom} & ${form.bride}`, `Invitation wording from: ${form.invitationFrom}`,
      ...(plan === 'Bespoke' ? [`Style: ${form.style}`, `Colours: ${form.colours}`, `Language: ${form.language}`, `Sections: ${sections.join(', ')}`, `Inspiration: ${form.inspiration}`, `Needed by: ${form.neededBy}`] : []),
      `Events: ${events.map((item, index) => `Event ${index + 1}: ${item.type}, ${item.date}, ${item.time}, ${item.venue}, ${item.city}; Maps: ${item.map}; Dress code: ${item.dress}`).join('\n')}`,
      `RSVP: ${form.rsvp}`, `Reply by: ${form.replyBy}`, `Guest questions phone: ${form.guestPhone}`, `Music: ${form.music}`, `Photos: ${form.photos}`,
      `Story: ${form.story}`, `Preferred payment method: ${form.paymentMethod}`, `Transaction reference (if already arranged): ${form.transactionId}`,
      '', 'Please confirm availability, final scope, and payment instructions. No payment has been made through the website.',
    ].join('\n');
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(`EventNova ${plan} order request`)}&body=${encodeURIComponent(details)}`;
    setSent(true);
  }

  const input = (name, type = 'text', placeholder = '', required = false, autoComplete) => <input name={name} type={type} value={form[name]} onChange={update} placeholder={placeholder} required={required} autoComplete={autoComplete} />;

  return (
    <section className="order-layout" aria-label="Invitation checkout">
      <form className="order-form" onSubmit={submitOrder}>
        <section className="order-block">
          <h2>Your plan</h2><p className="order-help">Both include hosting, your personalised link, RSVP, and free revisions. No hidden charges.</p>
          <div className="order-plan-grid">{['Signature', 'Bespoke'].map((option) => <label className={`order-plan-option${plan === option ? ' is-selected' : ''}`} key={option}>
            <input type="radio" name="plan" value={option} checked={plan === option} onChange={() => setPlan(option)} />
            <span className="order-plan-copy"><strong>{option}</strong><small>{option === 'Signature' ? 'Any template from our collection (premium designs may cost more)' : 'A custom design, created from scratch'}</small></span><b>{prices[option]}</b>
          </label>)}</div>
        </section>

        {plan === 'Signature' ? <section className="order-block">
          <h2>Your template</h2><p className="order-help">Pick the design you love. You can preview it before ordering.</p>
          <div className="order-template-row"><Field label="TEMPLATE" required><select value={design} onChange={(event) => setDesign(event.target.value)} required><option value="">Select a template</option>{templates.map((template) => <option key={template.name} value={template.name}>{template.name}</option>)}</select></Field><a className={`order-text-link${selected ? '' : ' is-disabled'}`} href={selected?.href || '/invitations'} target={selected ? '_blank' : undefined} rel={selected ? 'noreferrer' : undefined}>{selected ? 'Preview' : 'Choose a template'} </a></div>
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
          <Field label="WHAT IS THE INVITATION FOR?" required><select name="occasion" value={form.occasion} onChange={update} required><option value="">Select an occasion</option>{occasions.map((item) => <option key={item}>{item}</option>)}</select></Field>
          <div className="order-fields-grid"><Field label="GROOM’S FULL NAME" required>{input('groom', 'text', 'e.g. Hamza Khan', true)}</Field><Field label="BRIDE’S FULL NAME" required>{input('bride', 'text', 'e.g. Ayesha Khan', true)}</Field></div>
          <div className="order-fields-grid"><Field label="GROOM’S PARENTS" optional>{input('groomParents', 'text', 'e.g. Mr & Mrs Tariq Khan')}</Field><Field label="BRIDE’S PARENTS" optional>{input('brideParents', 'text', 'e.g. Mr & Mrs Ahmed Khan')}</Field></div>
          <ChoicePills label="THE INVITATION IS FROM" items={['Groom’s family', 'Bride’s family', 'Both families', 'The couple']} value={form.invitationFrom} onChange={(value) => setForm((current) => ({ ...current, invitationFrom: value }))} />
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
        <label className="order-consent"><input type="checkbox" required /><span>I confirm these details are correct and agree to be contacted about my order.</span></label>
        <button className="order-submit" type="submit">Place order request <span aria-hidden="true">↗</span></button>
        {sent && <p className="order-sent-message" role="status">Your email app should open with your order details. If it didn’t, please contact EventNova from the Contact page.</p>}
      </form>

      <aside className="order-summary" aria-label="Order summary">
        <h2>Your selection</h2>
        {plan === 'Signature' && selected && <div className="order-summary-art"><img src={selected.image} alt={`${selected.name} invitation design`} /></div>}
        <dl><div><dt>Plan</dt><dd>{plan}</dd></div>{plan === 'Signature' && <div><dt>Template</dt><dd>{selected?.name || 'Not selected'}</dd></div>}<div><dt>Price</dt><dd>{prices[plan]}</dd></div><div><dt>Includes</dt><dd>{plan === 'Signature' ? 'Hosting, personalised link, revisions' : 'Custom design, hosting, personalised link, revisions'}</dd></div></dl>
        <a className="order-summary-link" href="/invitations">Browse templates <span>↗</span></a>
        <p className="order-summary-note">{plan === 'Signature' ? 'Ready within 3 days after payment is confirmed (unless extra requirements or revisions are requested).' : 'Designed from scratch for you. We confirm the delivery date together before work begins.'} No hidden charges.</p>
      </aside>
    </section>
  );
}
