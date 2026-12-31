'use client';

import { useMemo, useRef, useState } from 'react';
import RecaptchaWidget from '../eventnova/recaptcha-widget';

const occasions = ['Full wedding', 'Birthday', 'Engagement', 'Corporate event', 'Other celebration'];
const invitationSections = ['Bismillah and Quran verse', 'Events and schedule', 'Countdown', 'Venue and maps', 'RSVP', 'Our story', 'Photo gallery', 'Dress code', 'Dua for the couple', 'Gift note'];
const weddingEvents = ['Engagement', 'Mehndi', 'Mayoun', 'Nikah', 'Baraat', 'Walima', 'Reception', 'Other'];
const birthdayEvents = ['Birthday party', 'Birthday dinner', 'Birthday brunch', 'Cake cutting', 'Other'];
const otherEvents = ['Engagement', 'Meeting', 'Dinner', 'Lunch', 'Conference', 'Graduation', 'Party', 'Other'];
const occasionCategory = (occasion) => occasion === 'Birthday' ? 'Birthday' : ['Full wedding', 'Engagement'].includes(occasion) ? 'Wedding' : occasion ? 'Events' : '';
const categoryOccasion = (category) => ({ Wedding: 'Full wedding', Birthday: 'Birthday', Events: 'Corporate event' })[category] || '';

const URGENT_FEE = 2000;
const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
const RECEIPT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const RECEIPT_EXTENSIONS = /\.(jpe?g|png|webp|pdf)$/i;
// [dial code, short label, country name] — Pakistan first (default).
const COUNTRY_CODES = [
  ['+92', 'PK', 'Pakistan'], ['+91', 'IN', 'India'], ['+880', 'BD', 'Bangladesh'],
  ['+971', 'AE', 'United Arab Emirates'], ['+966', 'SA', 'Saudi Arabia'], ['+974', 'QA', 'Qatar'],
  ['+965', 'KW', 'Kuwait'], ['+968', 'OM', 'Oman'], ['+973', 'BH', 'Bahrain'],
  ['+44', 'GB', 'United Kingdom'], ['+1', 'US/CA', 'United States / Canada'], ['+61', 'AU', 'Australia'],
  ['+60', 'MY', 'Malaysia'], ['+65', 'SG', 'Singapore'], ['+90', 'TR', 'Türkiye'],
  ['+49', 'DE', 'Germany'], ['+33', 'FR', 'France'], ['+31', 'NL', 'Netherlands'],
  ['+39', 'IT', 'Italy'], ['+34', 'ES', 'Spain'], ['+27', 'ZA', 'South Africa'],
  ['+234', 'NG', 'Nigeria'], ['+254', 'KE', 'Kenya'], ['+20', 'EG', 'Egypt'],
  ['+62', 'ID', 'Indonesia'], ['+63', 'PH', 'Philippines'], ['+94', 'LK', 'Sri Lanka'],
  ['+977', 'NP', 'Nepal'], ['+93', 'AF', 'Afghanistan'],
];

const digitsOnly = (value) => String(value || '').replace(/\D/g, '').slice(0, 15);
const money = (value) => `Rs. ${Number(value || 0).toLocaleString('en-PK')}`;

function validateName(value) {
  const name = String(value || '').trim();
  if (!name) return 'Please enter your full name.';
  if (/\d/.test(name)) return 'Name cannot contain numbers. Please use letters only.';
  // Letters (including Urdu/Unicode), spaces, hyphens, apostrophes and dots.
  if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(name)) return 'Please use letters, spaces, hyphens or apostrophes only.';
  if (name.replace(/[^\p{L}]/gu, '').length < 2) return 'Please enter your full name.';
  return '';
}
function validateEmail(value) {
  const email = String(value || '').trim();
  if (!email) return 'Please enter your email address.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'Please enter a valid email address, e.g. name@example.com.';
  return '';
}
function validatePhone(value, { required = true } = {}) {
  const phone = digitsOnly(value);
  if (!phone) return required ? 'Please enter your phone / WhatsApp number.' : '';
  if (phone.length < 6 || phone.length > 15) return 'Please enter a valid number (6 to 15 digits, without the country code).';
  return '';
}
function validateReceipt(file) {
  if (!file) return '';
  if (!RECEIPT_TYPES.has(file.type) && !RECEIPT_EXTENSIONS.test(file.name || '')) return 'Please upload a JPG, PNG, WebP or PDF receipt.';
  if (file.size > RECEIPT_MAX_BYTES) return 'Receipt file is too large. Please upload a file up to 5 MB.';
  if (file.size === 0) return 'That receipt file looks empty. Please choose another file.';
  return '';
}
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Field({ label, optional, required, children, className = '' }) {
  return <label className={`order-field ${className}`}><span>{label}{required && <> <i>*</i></>}{optional && <> <small>(OPTIONAL)</small></>}</span>{children}</label>;
}

function FieldError({ id, message }) {
  return message ? <p className="order-field-error" id={id} role="alert">{message}</p> : null;
}

function ChoicePills({ label, items, value, onChange, multi = false }) {
  return <fieldset className="order-choice"><legend>{label}</legend><div className="order-choice-pills">{items.map((item) => {
    const active = multi ? value.includes(item) : value === item;
    return <button className={active ? 'is-active' : ''} type="button" key={item} aria-pressed={active} onClick={() => onChange(multi ? (active ? value.filter((entry) => entry !== item) : [...value, item]) : item)}>{item}</button>;
  })}</div></fieldset>;
}

function PhoneField({ label, required, optional, id, value, countryCode, onCountryCodeChange, onChange, onBlur, error, placeholder = '3001234567' }) {
  const errorId = `${id}-error`;
  return (
    <div className="order-field">
      <span><label htmlFor={id}>{label}{required && <> <i>*</i></>}{optional && <> <small>(OPTIONAL)</small></>}</label></span>
      <div className="order-phone-group">
        <select className="order-phone-code" aria-label={`Country code for ${label.toLowerCase()}`} value={countryCode} onChange={(event) => onCountryCodeChange(event.target.value)}>
          {COUNTRY_CODES.map(([code, short]) => <option key={`${code}-${short}`} value={code}>{code}</option>)}
        </select>
        <input id={id} type="tel" inputMode="numeric" pattern="[0-9]*" autoComplete="tel-national" value={value} placeholder={placeholder}
          onChange={(event) => onChange(digitsOnly(event.target.value))} onBlur={onBlur}
          aria-invalid={error ? 'true' : undefined} aria-describedby={error ? errorId : undefined} />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

// Map Laravel/proxy 422 field names onto this form's field keys.
function mapServerErrors(serverErrors) {
  const mapped = {};
  const unmapped = [];
  const direct = {
    customer_name: 'name', customer_email: 'email', customer_phone: 'phone',
    customer_phone_country_code: 'phone', guest_phone: 'guestPhone',
    guest_phone_country_code: 'guestPhone', receipt: 'receipt',
    template_slug: 'template', occasion: 'occasion', consent: 'consent',
    urgent_delivery: 'urgent',
  };
  const detailFields = new Set(['groom', 'bride', 'groomParents', 'brideParents', 'celebrantFullName', 'age', 'hostName', 'eventTitle', 'style', 'neededBy']);
  for (const [field, messages] of Object.entries(serverErrors || {})) {
    const message = (Array.isArray(messages) ? messages : [messages]).filter(Boolean).join(' ');
    if (!message) continue;
    const eventMatch = field.match(/^events\.(\d+)\.(\w+)$/);
    const detailMatch = field.match(/^invitation_details\.(\w+)$/);
    let key = direct[field] || null;
    if (eventMatch) key = `event-${eventMatch[1]}-${eventMatch[2]}`;
    else if (detailMatch && detailFields.has(detailMatch[1])) key = detailMatch[1];
    if (key) mapped[key] = mapped[key] ? `${mapped[key]} ${message}` : message;
    else unmapped.push(message);
  }
  return { mapped, unmapped };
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
  const [urgent, setUrgent] = useState(false);
  const [phoneCountryCode, setPhoneCountryCode] = useState('+92');
  const [guestPhoneCountryCode, setGuestPhoneCountryCode] = useState('+92');
  const [receipt, setReceipt] = useState(null);
  const [errors, setErrors] = useState({});
  const receiptInputRef = useRef(null);
  const selected = useMemo(() => templates.find((item) => item.name === design) || null, [templates, design]);
  const category = occasionCategory(form.occasion);
  const availableTemplates = category ? templates.filter((template) => template.category === category) : templates;
  const eventTypes = category === 'Wedding' ? weddingEvents : category === 'Birthday' ? birthdayEvents : otherEvents;
  const planPrice = Number(planPrices[plan]) || 0;
  const total = planPrice + (urgent ? URGENT_FEE : 0);

  const setFieldError = (key, message) => setErrors((current) => {
    if (!message && !current[key]) return current;
    const next = { ...current };
    if (message) next[key] = message; else delete next[key];
    return next;
  });
  const clearErrors = (...keys) => setErrors((current) => {
    if (!keys.some((key) => current[key])) return current;
    const next = { ...current };
    keys.forEach((key) => delete next[key]);
    return next;
  });

  function validateField(key, value = form[key]) {
    const validators = {
      name: () => validateName(value),
      email: () => validateEmail(value),
      phone: () => validatePhone(value),
      guestPhone: () => validatePhone(value, { required: false }),
    };
    if (validators[key]) setFieldError(key, validators[key]());
  }

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (name === 'name' && /\d/.test(value)) setFieldError('name', validateName(value));
    else if (errors[name]) validateField(name, value);
  };
  const updatePhone = (key) => (digits) => {
    setForm((current) => ({ ...current, [key]: digits }));
    if (errors[key]) validateField(key, digits);
  };
  function changeOccasion(occasion) {
    setForm((current) => ({ ...current, occasion, invitationFrom: occasionCategory(occasion) === 'Wedding' ? 'Groom’s family' : 'Host' }));
    if (selected && selected.category !== occasionCategory(occasion)) setDesign('');
    setEvents((current) => current.map((item) => ({ ...item, type: '' })));
    clearErrors('occasion', 'template', 'groom', 'bride', 'celebrantFullName', 'eventTitle', 'hostName');
  }
  function changeDesign(name) {
    setDesign(name);
    clearErrors('template');
    const next = templates.find((item) => item.name === name);
    if (next && next.category !== category) {
      setForm((current) => ({ ...current, occasion: categoryOccasion(next.category), invitationFrom: next.category === 'Wedding' ? 'Groom’s family' : 'Host' }));
      setEvents((current) => current.map((item) => ({ ...item, type: '' })));
    }
  }
  const updateEvent = (index, key, value) => {
    setEvents((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
    clearErrors(`event-${index}-${key}`);
  };

  function chooseReceipt(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const message = validateReceipt(file);
    if (message) {
      setFieldError('receipt', message);
      event.target.value = '';
      return;
    }
    setReceipt(file);
    clearErrors('receipt');
  }
  function removeReceipt() {
    setReceipt(null);
    clearErrors('receipt');
    if (receiptInputRef.current) receiptInputRef.current.value = '';
  }

  function focusFirstError(errorMap) {
    const order = ['template', 'style', 'name', 'phone', 'email', 'occasion', 'groom', 'bride', 'celebrantFullName', 'eventTitle', 'hostName'];
    events.forEach((_, index) => ['type', 'date', 'time', 'city', 'venue', 'map', 'dress'].forEach((key) => order.push(`event-${index}-${key}`)));
    order.push('guestPhone', 'urgent', 'receipt', 'consent');
    const idFor = (key) => key === 'receipt' ? 'order-receipt-label' : key.startsWith('event-') ? `order-${key}` : `order-${key}`;
    const firstKey = order.find((key) => errorMap[key]) || Object.keys(errorMap)[0];
    if (!firstKey) return;
    window.setTimeout(() => {
      const element = document.getElementById(idFor(firstKey));
      if (element) { element.focus({ preventScroll: false }); element.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }, 0);
  }

  function validateAll() {
    const next = {};
    const add = (key, message) => { if (message) next[key] = message; };
    if (plan === 'Signature' && !design) add('template', 'Please select a template.');
    if (plan === 'Bespoke' && !form.style) add('style', 'Please select a style.');
    add('name', validateName(form.name));
    add('phone', validatePhone(form.phone));
    add('email', validateEmail(form.email));
    if (!form.occasion) add('occasion', 'Please select an occasion.');
    if (category === 'Wedding') {
      if (!form.groom.trim()) add('groom', 'Please enter the groom’s full name.');
      if (!form.bride.trim()) add('bride', 'Please enter the bride’s full name.');
    }
    if (category === 'Birthday' && !form.celebrantFullName.trim()) add('celebrantFullName', 'Please enter the birthday person’s full name.');
    if (category === 'Events') {
      if (!form.eventTitle.trim()) add('eventTitle', 'Please enter the event name.');
      if (!form.hostName.trim()) add('hostName', 'Please enter the host or organisation.');
    }
    events.forEach((event, index) => {
      if (!event.type) add(`event-${index}-type`, 'Please select the event.');
      if (!event.date) add(`event-${index}-date`, 'Please choose the event date.');
      if (!event.city.trim()) add(`event-${index}-city`, 'Please enter the city.');
      // Venue is optional.
    });
    add('guestPhone', validatePhone(form.guestPhone, { required: false }));
    add('receipt', validateReceipt(receipt));
    if (!consent) add('consent', 'Please confirm these details are correct to place your order.');
    return next;
  }

  async function submitOrder(event) {
    event.preventDefault();
    const validationErrors = validateAll();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) {
      setOrderResult({ ok: false, message: 'Please check the highlighted fields and try again.' });
      focusFirstError(validationErrors);
      return;
    }
    if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !captchaToken) {
      setOrderResult({ ok: false, message: 'Please complete the reCAPTCHA check.' });
      return;
    }
    setSubmitting(true);
    setOrderResult(null);
    const activeRequestKey = requestKey || window.crypto.randomUUID();
    setRequestKey(activeRequestKey);
    const templateSlug = selected?.href.split('/').filter(Boolean).slice(1).join('/') || '';
    const guestPhoneDigits = digitsOnly(form.guestPhone);
    const invitationDetails = {
      ...(category === 'Wedding' ? { groom: form.groom, bride: form.bride, groomParents: form.groomParents, brideParents: form.brideParents } :
        category === 'Birthday' ? { celebrantFullName: form.celebrantFullName, age: form.age } :
        { hostName: form.hostName, eventTitle: form.eventTitle }),
      invitationFrom: form.invitationFrom,
      reachBy: form.reachBy,
      rsvp: form.rsvp,
      replyBy: form.replyBy,
      guestPhone: guestPhoneDigits ? `${guestPhoneCountryCode}${guestPhoneDigits}` : '',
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
    };
    const body = new FormData();
    body.append('request_key', activeRequestKey);
    body.append('plan_code', plan.toLowerCase());
    if (plan === 'Signature' && templateSlug) body.append('template_slug', templateSlug);
    body.append('customer_name', form.name.trim());
    body.append('customer_email', form.email.trim());
    body.append('customer_phone', digitsOnly(form.phone));
    body.append('customer_phone_country_code', phoneCountryCode);
    if (guestPhoneDigits) {
      body.append('guest_phone', guestPhoneDigits);
      body.append('guest_phone_country_code', guestPhoneCountryCode);
    }
    body.append('contact_preference', form.reachBy);
    body.append('occasion', form.occasion);
    body.append('payment_method', form.paymentMethod === 'Bank transfer' ? 'bank_transfer' : form.paymentMethod.toLowerCase());
    body.append('consent', consent ? '1' : '0');
    if (captchaToken) body.append('captcha_token', captchaToken);
    body.append('urgent_delivery', urgent ? '1' : '0');
    body.append('events', JSON.stringify(events));
    body.append('invitation_details', JSON.stringify(invitationDetails));
    if (receipt) body.append('receipt', receipt);
    try {
      const response = await fetch('/api/orders', { method: 'POST', body });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const { mapped, unmapped } = mapServerErrors(result.errors);
        if (Object.keys(mapped).length) {
          setErrors(mapped);
          focusFirstError(mapped);
        }
        const general = unmapped.join(' ') || (!Object.keys(mapped).length ? (result.message || result.error) : '');
        throw new Error(general || 'Please check the highlighted fields and try again.');
      }
      const params = new URLSearchParams();
      if (result.orderNumber) params.set('order', result.orderNumber);
      const amount = Number(result.amount);
      params.set('amount', String(Number.isFinite(amount) && amount > 0 ? amount : total));
      const serverUrgent = result.urgent_delivery === true || result.urgent_delivery === 1 || result.urgent_delivery === '1';
      if (serverUrgent || urgent) {
        params.set('urgent', '1');
        const fee = Number(result.urgent_fee);
        params.set('urgent_fee', String(Number.isFinite(fee) && fee > 0 ? fee : URGENT_FEE));
      }
      window.location.assign(`/order/success?${params.toString()}`);
    } catch (error) {
      setOrderResult({ ok: false, message: error.message || 'We couldn’t save your order. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  const input = (name, type = 'text', placeholder = '', required = false, autoComplete) => <>
    <input id={`order-${name}`} name={name} type={type} value={form[name]} onChange={update} onBlur={() => validateField(name)} placeholder={placeholder} required={required} autoComplete={autoComplete}
      aria-invalid={errors[name] ? 'true' : undefined} aria-describedby={errors[name] ? `order-${name}-error` : undefined} />
    <FieldError id={`order-${name}-error`} message={errors[name]} />
  </>;
  const eventInput = (index, key, props = {}) => <>
    <input id={`order-event-${index}-${key}`} value={events[index][key]} onChange={(e) => updateEvent(index, key, e.target.value)}
      aria-invalid={errors[`event-${index}-${key}`] ? 'true' : undefined}
      aria-describedby={errors[`event-${index}-${key}`] ? `order-event-${index}-${key}-error` : undefined} {...props} />
    <FieldError id={`order-event-${index}-${key}-error`} message={errors[`event-${index}-${key}`]} />
  </>;

  return (
    <section className="order-layout" aria-label="Invitation checkout">
      <form className="order-form" onSubmit={submitOrder} noValidate>
        <section className="order-block">
          <h2>Your plan</h2><p className="order-help">Both include hosting, your personalised link, RSVP, and free revisions. No hidden charges.</p>
          <div className="order-plan-grid">{['Signature', 'Bespoke'].map((option) => <label className={`order-plan-option${plan === option ? ' is-selected' : ''}`} key={option}>
            <input type="radio" name="plan" value={option} checked={plan === option} onChange={() => setPlan(option)} />
            <span className="order-plan-copy"><strong>{option}</strong><small>{option === 'Signature' ? 'Any template from our collection (premium designs may cost more)' : 'A custom design, created from scratch'}</small></span><b>Rs. {Number(planPrices[option]).toLocaleString('en-PK')}</b>
          </label>)}</div>
        </section>

        {plan === 'Signature' ? <section className="order-block">
          <h2>Your template</h2><p className="order-help">Pick the design you love. You can preview it before ordering.</p>
          <div className="order-template-row"><Field label="TEMPLATE" required><select id="order-template" value={design} onChange={(event) => changeDesign(event.target.value)} required aria-invalid={errors.template ? 'true' : undefined} aria-describedby={errors.template ? 'order-template-error' : undefined}><option value="">Select a template</option>{availableTemplates.map((template) => <option key={template.name} value={template.name}>{template.name}</option>)}</select><FieldError id="order-template-error" message={errors.template} /></Field><a className={`order-text-link${selected ? '' : ' is-disabled'}`} href={selected?.href || '/invitations'} target={selected ? '_blank' : undefined} rel={selected ? 'noreferrer' : undefined}>{selected ? 'Preview' : 'Choose a template'} </a></div>
        </section> : <section className="order-block">
          <h2>Your design brief</h2><p className="order-help">Tell us about the invitation you imagine. Our designer will create it from scratch and share the first version with you.</p>
          <Field label="STYLE YOU LIKE" required><select id="order-style" name="style" value={form.style} onChange={update} required aria-invalid={errors.style ? 'true' : undefined} aria-describedby={errors.style ? 'order-style-error' : undefined}><option value="">Select a style</option>{['Classic and elegant', 'Floral and romantic', 'Modern and minimal', 'Traditional', 'I have my own idea'].map((item) => <option key={item}>{item}</option>)}</select><FieldError id="order-style-error" message={errors.style} /></Field>
          <div className="order-fields-grid"><Field label="COLOURS" optional>{input('colours', 'text', 'e.g. ivory, gold and dusty pink')}</Field><ChoicePills label="LANGUAGE *" items={['English', 'Urdu', 'Both']} value={form.language === 'English and Urdu' ? 'Both' : form.language} onChange={(value) => setForm((current) => ({ ...current, language: value === 'Both' ? 'English and Urdu' : value }))} /></div>
          <ChoicePills label="SECTIONS YOU WOULD LIKE (OPTIONAL)" items={invitationSections} value={sections} onChange={setSections} multi />
          <Field label="IDEAS AND INSPIRATION" optional><textarea name="inspiration" value={form.inspiration} onChange={update} rows="4" placeholder="Describe the look you have in mind, and paste links to invitations or references you love." /></Field>
          <Field label="NEEDED BY" optional>{input('neededBy', 'date')}</Field>
        </section>}

        <section className="order-block">
          <h2>Your details</h2><p className="order-help">So we can reach you about your order.</p>
          <Field label="FULL NAME" required>{input('name', 'text', '', true, 'name')}</Field>
          <div className="order-fields-grid">
            <PhoneField label="PHONE / WHATSAPP" required id="order-phone" value={form.phone} countryCode={phoneCountryCode} onCountryCodeChange={setPhoneCountryCode} onChange={updatePhone('phone')} onBlur={() => validateField('phone')} error={errors.phone} />
            <Field label="EMAIL" required>{input('email', 'email', '', true, 'email')}</Field>
          </div>
          <ChoicePills label={<>REACH ME ON <small className="order-choice-label-note">(Anywhere)</small></>} items={['WhatsApp', 'Email', 'Phone call']} value={form.reachBy} onChange={(value) => setForm((current) => ({ ...current, reachBy: value }))} />
        </section>

        <section className="order-block">
          <h2>Your occasion</h2><p className="order-help">Names exactly as they should appear on the invitation.</p>
          <Field label="WHAT IS THE INVITATION FOR?" required><select id="order-occasion" name="occasion" value={form.occasion} onChange={(event) => changeOccasion(event.target.value)} required aria-invalid={errors.occasion ? 'true' : undefined} aria-describedby={errors.occasion ? 'order-occasion-error' : undefined}><option value="">Select an occasion</option>{occasions.map((item) => <option key={item}>{item}</option>)}</select><FieldError id="order-occasion-error" message={errors.occasion} /></Field>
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
            <h3>Event {index + 1}</h3>
            <div className="order-fields-grid">
              <Field label="EVENT" required><select id={`order-event-${index}-type`} value={event.type} onChange={(e) => updateEvent(index, 'type', e.target.value)} required aria-invalid={errors[`event-${index}-type`] ? 'true' : undefined} aria-describedby={errors[`event-${index}-type`] ? `order-event-${index}-type-error` : undefined}><option value="">Select</option>{eventTypes.map((item) => <option key={item}>{item}</option>)}</select><FieldError id={`order-event-${index}-type-error`} message={errors[`event-${index}-type`]} /></Field>
              <Field label="DATE" required>{eventInput(index, 'date', { type: 'date', required: true })}</Field>
            </div>
            <div className="order-fields-grid"><Field label="TIME" optional>{eventInput(index, 'time', { type: 'time' })}</Field><Field label="CITY" required>{eventInput(index, 'city', { placeholder: 'e.g. Lahore', required: true })}</Field></div>
            <Field label="VENUE" optional>{eventInput(index, 'venue', { placeholder: 'e.g. Aura Grande Enclave' })}</Field>
            <Field label="GOOGLE MAPS LINK" optional>{eventInput(index, 'map', { type: 'url', placeholder: 'https://maps.app.goo.gl/...' })}</Field>
            <Field label="DRESS CODE OR COLOURS" optional>{eventInput(index, 'dress', { placeholder: 'e.g. Yellow and green, desi formal' })}</Field>
            {events.length > 1 && <button className="order-remove-event" type="button" onClick={() => setEvents((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove event</button>}
          </div>)}</div>
          <button className="order-add-event" type="button" onClick={() => setEvents((current) => [...current, { type: '', date: '', time: '', city: '', venue: '', map: '', dress: '' }])}>＋ Add another event</button>
          <label className={`order-urgent${urgent ? ' is-selected' : ''}`}>
            <input id="order-urgent" type="checkbox" checked={urgent} onChange={(event) => { setUrgent(event.target.checked); clearErrors('urgent'); }} aria-invalid={errors.urgent ? 'true' : undefined} aria-describedby={errors.urgent ? 'order-urgent-error' : undefined} />
            <span><strong>Urgent delivery within 1 day (+Rs. 2,000)</strong><small>Need it fast? We prioritise your invitation for delivery within 1 day after payment is confirmed.</small></span>
          </label>
          <FieldError id="order-urgent-error" message={errors.urgent} />
        </section>

        <section className="order-block">
          <h2>On your invitation</h2><p className="order-help">Everything is optional. You can also send these details to us later on WhatsApp.</p>
          <ChoicePills label="GUEST REPLIES (RSVP)" items={['Yes, add RSVP', 'No RSVP']} value={form.rsvp} onChange={(value) => setForm((current) => ({ ...current, rsvp: value }))} />
          <div className="order-fields-grid">
            <Field label="REPLY BY" optional>{input('replyBy', 'date')}</Field>
            <PhoneField label="NUMBER FOR GUEST QUESTIONS" optional id="order-guestPhone" value={form.guestPhone} countryCode={guestPhoneCountryCode} onCountryCodeChange={setGuestPhoneCountryCode} onChange={updatePhone('guestPhone')} onBlur={() => validateField('guestPhone')} error={errors.guestPhone} />
          </div>
          <ChoicePills label="BACKGROUND MUSIC" items={['The template’s music', 'I will send a song', 'No music']} value={form.music} onChange={(value) => setForm((current) => ({ ...current, music: value }))} />
          <ChoicePills label="PHOTOS" items={['I will send photos', 'No photos']} value={form.photos} onChange={(value) => setForm((current) => ({ ...current, photos: value }))} />
          <Field label="A MESSAGE OR YOUR STORY" optional><textarea name="story" value={form.story} onChange={update} rows="4" placeholder="A few lines for your guests, how you met, or a dua you would like included." /></Field>
        </section>

        <section className="order-block order-payment-section" aria-labelledby="order-payment-title">
          <h2 id="order-payment-title">Payment</h2><p className="order-help">Choose your preferred method. We’ll confirm availability and share the payment instructions after reviewing your order.</p>
          <div className="order-payment-options">{[['JazzCash', 'Mobile wallet'], ['Easypaisa', 'Mobile wallet'], ['Bank transfer', 'IBFT or Raast']].map(([method, detail]) => <label className={`order-payment-option${form.paymentMethod === method ? ' is-selected' : ''}`} key={method}><input type="radio" name="paymentMethod" value={method} checked={form.paymentMethod === method} onChange={update} /><span><strong>{method}</strong><small>{detail}</small></span></label>)}</div>
          <div className="order-payment-note" aria-label={`${form.paymentMethod} payment details`}><div><h3>{form.paymentMethod} details</h3><dl className="order-payment-details"><div><dt>Account title</dt><dd>{paymentMethods[form.paymentMethod].accountTitle}</dd></div><div><dt>{form.paymentMethod === 'Bank transfer' ? 'Account / IBAN' : 'Number'}</dt><dd>{paymentMethods[form.paymentMethod].number}</dd></div></dl><p>Please confirm payment details with EventNova before sending a transfer.</p></div></div>
          <Field label="TRANSACTION ID" optional><input name="transactionId" value={form.transactionId} onChange={update} placeholder="Add a reference if payment was already arranged" /></Field>
          <div className="order-field order-receipt-field">
            <span>PAYMENT RECEIPT <small>(OPTIONAL)</small></span>
            <div className={`order-receipt${errors.receipt ? ' has-error' : ''}`}>
              <input ref={receiptInputRef} id="order-receipt" className="order-receipt-input" type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                onChange={chooseReceipt} aria-invalid={errors.receipt ? 'true' : undefined}
                aria-describedby={errors.receipt ? 'order-receipt-error' : 'order-receipt-hint'} />
              {receipt ? <div className="order-receipt-file">
                <span className="order-receipt-name">{receipt.name}</span>
                <span className="order-receipt-size">{formatFileSize(receipt.size)}</span>
                <label id="order-receipt-label" className="order-receipt-action" htmlFor="order-receipt" tabIndex={-1}>Replace</label>
                <button className="order-receipt-action" type="button" onClick={removeReceipt}>Remove</button>
              </div> : <>
                <label id="order-receipt-label" className="order-receipt-choose" htmlFor="order-receipt" tabIndex={-1}>Choose receipt file</label>
                <p className="order-receipt-hint" id="order-receipt-hint">Already paid? Upload your payment receipt (JPG, PNG, WebP or PDF, up to 5 MB).</p>
              </>}
            </div>
            <FieldError id="order-receipt-error" message={errors.receipt} />
          </div>
        </section>
        <RecaptchaWidget onToken={setCaptchaToken} />
        <label className="order-consent"><input id="order-consent" type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); clearErrors('consent'); }} required aria-invalid={errors.consent ? 'true' : undefined} aria-describedby={errors.consent ? 'order-consent-error' : undefined} /><span>I confirm these details are correct and agree to be contacted about my order.</span></label>
        <FieldError id="order-consent-error" message={errors.consent} />
        <button className="order-submit" type="submit" disabled={submitting || orderResult?.ok}>{submitting ? 'Submitting…' : orderResult?.ok ? 'Order received' : 'Place order'} <span aria-hidden="true">↗</span></button>
        {orderResult && <p className={`order-sent-message${orderResult.ok ? '' : ' is-error'}`} role={orderResult.ok ? 'status' : 'alert'} aria-live="polite">{orderResult.message}</p>}
      </form>

      <aside className="order-summary" aria-label="Order summary">
        <h2>Your selection</h2>
        {plan === 'Signature' && selected && <div className="order-summary-art"><img src={selected.image} alt={`${selected.name} invitation design`} /></div>}
        <dl>
          <div><dt>Plan</dt><dd>{plan}</dd></div>
          {plan === 'Signature' && <div><dt>Template</dt><dd>{selected?.name || 'Not selected'}</dd></div>}
          <div><dt>Plan price</dt><dd>{money(planPrice)}</dd></div>
          {urgent && <div className="order-summary-urgent"><dt>Urgent delivery</dt><dd>{money(URGENT_FEE)}</dd></div>}
          <div className="order-summary-total"><dt>Total</dt><dd>{money(total)}</dd></div>
          <div><dt>Includes</dt><dd>{plan === 'Signature' ? 'Hosting, personalised link, revisions' : 'Custom design, hosting, personalised link, revisions'}</dd></div>
        </dl>
        <a className="order-summary-link" href="/invitations">Browse templates <span>↗</span></a>
        <p className="order-summary-note">{urgent ? 'Urgent delivery: ready within 1 day after payment is confirmed. ' : plan === 'Signature' ? 'Ready within 3 days after payment is confirmed (unless extra requirements or revisions are requested). ' : 'Designed from scratch for you. We confirm the delivery date together before work begins. '}No hidden charges.</p>
      </aside>
    </section>
  );
}
