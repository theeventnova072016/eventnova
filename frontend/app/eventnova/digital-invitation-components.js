'use client';

import { useState } from 'react';
import Link from 'next/link';
import { packageOrderUrl } from './invitation-order';

export function DigitalInvitationTeaser({ templates = [] }) {
  const featured = templates.slice(0, 3);

  return (
    <section className="digital-home-section" aria-labelledby="digital-home-title">
      <div className="digital-home-copy">
        <span className="digital-eyebrow">DIGITAL INVITATIONS · MADE FOR YOUR MOMENT</span>
        <h2 id="digital-home-title">A first impression<br /><em>worth remembering.</em></h2>
        <p>Choose a signature design or create a bespoke invitation from scratch. Both are mobile-ready, include hosting and revisions, and start with a clear one-time price.</p>
        <div className="digital-home-price"><span>Signature</span><strong>Rs. 5,000</strong><i>·</i><span>Bespoke</span><strong>Rs. 15,000</strong></div>
        <Link className="digital-button" href="/digital-invitations">Explore digital invitations <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="digital-home-preview" aria-label="Invitation design previews">
        {featured.map((template, index) => (
          <Link className={`digital-home-phone digital-home-phone-${index + 1}`} href={template.href} key={template.href} aria-label={`Preview ${template.name}`}>
            <span className="digital-home-phone-screen">
              {/* Template images can come from customer supplied remote sources outside the Image allowlist. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={template.image} alt="" loading="lazy" />
            </span>
            <span className="digital-home-phone-name">{template.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function DigitalInvitationCarousel({ templates = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!templates.length) return null;

  const shift = (amount) => setActiveIndex((index) => (index + amount + templates.length) % templates.length);
  const visibleDesigns = [-1, 0, 1].map((offset) => ({
    template: templates[(activeIndex + offset + templates.length) % templates.length],
    position: offset,
  }));
  const activeTemplate = templates[activeIndex];

  return (
    <div className="digital-carousel" aria-label="Featured invitation designs">
      <button className="digital-carousel-arrow" type="button" onClick={() => shift(-1)} aria-label="Previous invitation">‹</button>
      <div className="digital-carousel-stage" aria-live="polite">
        {visibleDesigns.map(({ template, position }) => (
          <Link
            className={`digital-carousel-phone${position === 0 ? ' is-active' : ''}${position < 0 ? ' is-left' : ''}${position > 0 ? ' is-right' : ''}`}
            href={template.href}
            key={`${template.href}-${position}`}
            aria-label={`${position === 0 ? 'Selected' : 'Preview'} ${template.name}`}
            aria-current={position === 0 ? 'true' : undefined}
          >
            <span className="digital-carousel-screen">
              {/* Template images can come from customer supplied remote sources outside the Image allowlist. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={template.image} alt="" loading="lazy" />
            </span>
            <span className="digital-carousel-notch" aria-hidden="true" />
          </Link>
        ))}
      </div>
      <button className="digital-carousel-arrow" type="button" onClick={() => shift(1)} aria-label="Next invitation">›</button>
      <div className="digital-carousel-caption"><strong>{activeTemplate.name}</strong><span>{activeTemplate.style}</span></div>
      <div className="digital-carousel-dots" aria-label="Select invitation">
        {templates.map((template, index) => (
          <button key={template.href} type="button" className={index === activeIndex ? 'is-active' : ''} onClick={() => setActiveIndex(index)} aria-label={`Show ${template.name}`} aria-pressed={index === activeIndex} />
        ))}
      </div>
    </div>
  );
}

const occasionFilters = [
  { value: 'all', label: 'All occasions' },
  { value: 'Wedding', label: 'Weddings' },
  { value: 'Birthday', label: 'Birthday' },
  { value: 'Events', label: 'Events' },
];

const featuredByOccasion = [
  { category: 'Wedding', templateName: 'Sehar', title: 'Weddings', description: 'From the first ceremony to the last dance.' },
  { category: 'Birthday', templateName: 'Aarav’s Garden Birthday', title: 'Birthday', description: 'A personal invitation for their big day.' },
  { category: 'Events', templateName: 'The Long Table', title: 'Events', description: 'Bring friends, family, and colleagues together.' },
];

export function DigitalOccasionGrid({ templates = [] }) {
  const [activeOccasion, setActiveOccasion] = useState('all');
  const featured = featuredByOccasion.map((occasion) => ({
    ...occasion,
    template: templates.find((template) => template.name === occasion.templateName),
  })).filter((occasion) => occasion.template);
  const visibleCards = activeOccasion === 'all'
    ? featured.map((occasion) => ({ ...occasion.template, cardTitle: occasion.title, description: occasion.description }))
    : templates.filter((template) => template.category === activeOccasion).slice(0, 6).map((template) => ({ ...template, cardTitle: template.name, description: template.style }));

  return (
    <div className="digital-occasion-gallery" data-active-occasion={activeOccasion}>
      <div className="digital-occasion-filters" role="group" aria-label="Filter invitation designs by occasion">
        {occasionFilters.map((filter) => (
          <button key={filter.value} type="button" className={activeOccasion === filter.value ? 'is-active' : ''} aria-pressed={activeOccasion === filter.value} onClick={() => setActiveOccasion(filter.value)}>
            {filter.label}<span>{filter.value === 'all' ? templates.length : templates.filter((template) => template.category === filter.value).length}</span>
          </button>
        ))}
      </div>
      <div className="digital-occasion-grid" aria-live="polite">
        {visibleCards.map((template) => (
          <Link className="digital-occasion-card" href={template.href} key={`${activeOccasion}-${template.href}`}>
            <div className="digital-occasion-image">
              {/* These occasion images use the same image sources as the invitation catalog. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={template.image} alt={`${template.cardTitle} invitation design`} loading="lazy" />
              <span className="digital-occasion-image-wash" />
              <span className="digital-occasion-image-title">{template.cardTitle}</span>
            </div>
            <div className="digital-occasion-card-copy">
              <span>{template.category === 'Wedding' ? 'WEDDINGS' : (template.category || 'INVITATION').toUpperCase()} · EVENTNOVA</span>
              <p>{template.description}</p>
              <strong>EXPLORE INVITATION <i aria-hidden="true">↗</i></strong>
            </div>
          </Link>
        ))}
      </div>
      <Link className="digital-occasion-all-link" href="/invitations">Explore the complete collection <span aria-hidden="true">↗</span></Link>
    </div>
  );
}

export function PackageOrderButton({ contactEmail, packageName, price, featured = false }) {
  return (
    <a className={`digital-package-button${featured ? ' is-featured' : ''}`} href={packageOrderUrl(contactEmail, packageName, price)}>
      Order {packageName} <span aria-hidden="true">↗</span>
    </a>
  );
}

export function DigitalPackagesSection({ contactEmail = '', planPrices = { Signature: 5000, Bespoke: 15000 } }) {
  const signaturePrice = `Rs. ${Number(planPrices.Signature).toLocaleString('en-PK')}`;
  const bespokePrice = `Rs. ${Number(planPrices.Bespoke).toLocaleString('en-PK')}`;
  return (
    <section className="digital-pricing" id="packages" aria-labelledby="digital-pricing-title">
      <div className="digital-section-heading">
        <div className="digital-eyebrow">SIMPLE, ONE-TIME PRICING</div>
        <h2 id="digital-pricing-title">Choose your <em>invitation.</em></h2>
        <p>Pick a template or begin with a design made just for you. Hosting and revisions are included in both packages.</p>
      </div>
      <div className="digital-package-grid">
        <article className="digital-package-card">
          <div className="digital-package-kicker">THE COLLECTION</div><h3>Signature</h3>
          <div className="digital-package-price"><span>Rs.</span> {Number(planPrices.Signature).toLocaleString('en-PK')} <small>ONE TIME</small></div>
          <p className="digital-package-lede">Any template from the collection, made complete with your details.</p>
          <p className="digital-package-highlight">A finished design, personalised with your details and ready in 3 days.</p>
          <ul>{['Any template from the collection', 'Names, family details and event functions', 'Dates, times, venues and map links', 'Countdown, music, RSVP and calendar reminder', 'Personalised invitation link', 'Mobile optimised and fast', 'Hosting and revisions included'].map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul>
          <PackageOrderButton contactEmail={contactEmail} packageName="Signature" price={signaturePrice} />
        </article>
        <article className="digital-package-card is-bespoke">
          <span className="digital-package-badge">ONE OF A KIND</span><div className="digital-package-kicker">CREATED FOR YOUR OCCASION</div><h3>Bespoke</h3>
          <div className="digital-package-price"><span>Rs.</span> {Number(planPrices.Bespoke).toLocaleString('en-PK')} <small>ONE TIME</small></div>
          <p className="digital-package-lede">A one-of-a-kind invitation, created from a fresh brief.</p>
          <p className="digital-package-highlight">Not a template: original artwork and a visual style shaped around your event.</p>
          <ul>{['Everything in Signature', 'Fully custom design from scratch', 'Your own colours, motifs and artwork', 'Custom sections for your celebration', 'English, Urdu, or both', 'A dedicated designer from start to finish', 'Hosting and revisions included'].map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul>
          <PackageOrderButton contactEmail={contactEmail} packageName="Bespoke" price={bespokePrice} featured />
        </article>
      </div>
      <p className="digital-payment-note">One-time prices in PKR. Payment details are shared when you order; payment can be made by JazzCash, Easypaisa, or bank transfer.</p>
    </section>
  );
}
