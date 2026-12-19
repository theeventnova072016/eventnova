import Image from 'next/image';
import Link from 'next/link';
import { templates } from '../template-data';
import InfoPageHeader from '../eventnova/info-page-header';
import AnnouncementBar from '../eventnova/announcement-bar';
import WhatsAppButton from '../eventnova/whatsapp-button';
import { DigitalInvitationCarousel, DigitalOccasionGrid, PackageOrderButton } from '../eventnova/digital-invitation-components';
import { packageOrderUrl } from '../eventnova/invitation-order';
import { InvitationRequestButton, InvitationRequestQueryHandler } from '../eventnova/invitation-request-dialog';
import '../eventnova/eventnova.css';
import { DigitalFaq } from '../eventnova/faq-data';
import SiteFooter from '../eventnova/site-footer';

export const metadata = {
  title: 'Digital invitations | EventNova',
  description: 'Beautiful mobile-first digital invitations from EventNova, with clear one-time Signature and Bespoke packages.',
};

function imageSource(image) {
  return typeof image === 'string' ? image : image.src;
}

export default function DigitalInvitationsPage() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'ahmaddeveloper0370@gmail.com';
  const featuredTemplates = templates.map(({ name, style, href, image, category }) => ({ name, style, href, image: imageSource(image), category }));
  const heroImage = templates.find((template) => template.name === 'Sehar').image;
  const storyImage = templates.find((template) => template.name === 'Mithril').image;
  const storyAccentImage = templates.find((template) => template.name === 'Bloom').image;
  return (
    <div id="eventnova" className="nova-info-page digital-invitations-page">
      <AnnouncementBar />
      <InfoPageHeader />
      <main className="digital-page-main">
        <section className="hero digital-home-hero" aria-labelledby="digital-hero-title">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" />A FIRST LOOK AT YOUR CELEBRATION</div>
            <h1 id="digital-hero-title">Every gathering<br />starts with a <em>beautiful invite.</em></h1>
            <p>From wedding vows and birthday candles to dinners with your favourite people, discover a digital invitation that feels like the moment you are bringing everyone together for.</p>
            <div className="digital-home-hero-actions">
              <Link className="button" href="/invitations">Browse invitations <span aria-hidden="true">↗</span></Link>
              <Link className="digital-home-hero-secondary" href="#signature-designs">Explore the collection <span aria-hidden="true">↓</span></Link>
            </div>
            <div className="digital-home-hero-occasions"><span>WEDDINGS</span><i /> <span>BIRTHDAYS</span><i /> <span>CELEBRATIONS</span></div>
          </div>
          <div className="hero-art">
            <div className="art-frame">
              <Image src={heroImage} alt="A wedding invitation moment from the EventNova collection" fill priority sizes="(max-width: 900px) 92vw, 48vw" className="digital-home-hero-image" />
              <div className="art-overlay" />
              <div className="hero-invitation" aria-hidden="true"><div className="hero-invitation-card"><small>YOU ARE INVITED</small><strong>Celebrate<br />with us</strong><i>✳</i></div><div className="hero-envelope-body" /><span className="hero-envelope-seal">✳</span></div>
              <div className="art-label"><span className="live-dot" /> A NOTE FOR YOUR GUESTS</div>
              <div className="art-caption"><div><small>MAKE IT PERSONAL</small><strong>Made for your moment.</strong></div><span className="arrow-round" aria-hidden="true">↗</span></div>
            </div>
            <div className="floating-ticket"><div className="ticket-mini-icon">✳</div><div><small>A LITTLE SOMETHING TO KEEP</small><strong>Your day begins here</strong></div><span aria-hidden="true">↗</span></div>
            <div className="hero-index">01 <span /> 04</div>
          </div>
          <div className="hero-bottom"><span>EVERY CELEBRATION STARTS WITH A NOTE</span><span className="scroll-line" /><span>WEDDINGS · BIRTHDAYS · EVERY DAY</span></div>
        </section>

        <section className="digital-stats" aria-label="EventNova invitation facts">
          <div><strong>{templates.length}+</strong><span>INVITATION DESIGNS</span></div>
          <div><strong>3</strong><span>OCCASION CATEGORIES</span></div>
          <div><strong>Rs. 5,000</strong><span>ONE-TIME STARTING PRICE</span></div>
        </section>

        <section className="digital-story" id="the-invitation">
          <div className="digital-story-image">
            <div className="digital-story-main-card">
              <Image src={storyImage} alt="An ivory and gold invitation design detail" fill sizes="(max-width: 800px) 75vw, 35vw" />
              <span>THE ART OF THE INVITATION</span>
            </div>
            <div className="digital-story-envelope-card" aria-label="Floral invitation card layered over an envelope">
              <Image src={storyAccentImage} alt="Floral invitation artwork" fill sizes="(max-width: 800px) 45vw, 20vw" />
              <span>A NOTE FOR YOU</span>
              <i aria-hidden="true">✳</i>
            </div>
            <span className="digital-story-stamp" aria-hidden="true">MADE<br />WITH CARE</span>
          </div>
          <div className="digital-story-copy">
            <div className="digital-eyebrow">THE ART OF THE INVITATION</div>
            <h2>An invitation is the<br /><em>first impression of forever.</em></h2>
            <p>We build digital invitations with the care of fine stationery and the ease of a link. Every detail—from names and event times to maps and music—helps your celebration feel considered from the first tap.</p>
            <div className="digital-story-rule"><span>Hosting and revisions are included.</span><Link href="/invitations">See the collection <span aria-hidden="true">↗</span></Link></div>
          </div>
        </section>

        <section className="digital-occasions" aria-labelledby="digital-occasions-title">
          <div className="digital-section-heading">
            <div className="digital-eyebrow">FOR EVERY OCCASION</div>
            <h2 id="digital-occasions-title">Crafted for the moments<br /><em>worth gathering for</em></h2>
          </div>
          <DigitalOccasionGrid templates={featuredTemplates} />
        </section>

        <section className="digital-signature" id="signature-designs" aria-labelledby="digital-signature-title">
          <div className="digital-section-heading">
            <div className="digital-eyebrow">THE COLLECTION</div>
            <h2 id="digital-signature-title">A curated gallery of<br /><em>signature designs</em></h2>
            <Link className="digital-button digital-button-gold" href="/invitations">View all templates <span>↗</span></Link>
          </div>
          <DigitalInvitationCarousel templates={featuredTemplates} />
        </section>

        <section className="digital-benefits" aria-labelledby="digital-benefits-title">
          <div className="digital-section-heading">
            <div className="digital-eyebrow">WHY EVENTNOVA</div>
            <h2 id="digital-benefits-title">The difference is in<br /><em>the details</em></h2>
          </div>
          <div className="digital-benefit-grid">
            {[
              ['Designed to feel like you', 'Choose a signature design or set a custom visual direction for your celebration.'],
              ['Revisions included', 'Refine names, dates, and wording with revisions included in both packages.'],
              ['RSVP, made simpler', 'Give guests a clear way to respond, with guest-linked RSVP available for connected invitations.'],
              ['Save the date', 'Add an event reminder to a calendar, so guests can keep the celebration close.'],
              ['Easy on every screen', 'The invitation is made for phones first and remains easy to browse on larger screens.'],
              ['A personal share link', 'Share one clear invitation link with your family and friends.'],
            ].map(([title, description], index) => (
              <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{description}</p></article>
            ))}
          </div>
          <div className="digital-benefits-footer"><span>Hosting and revisions are included in both packages.</span><Link href="#packages">Start your invitation <span aria-hidden="true">↗</span></Link></div>
        </section>

        <section className="digital-calendar" aria-labelledby="digital-calendar-title">
          <div className="digital-calendar-copy">
            <div className="digital-eyebrow">ONE CELEBRATION, ALL TOGETHER</div>
            <h2 id="digital-calendar-title">Your whole celebration,<br /><em>together in a calendar.</em></h2>
            <p>When you have several events, give guests one clear place to see the schedule, venues, and map links. Calendar reminders help each moment stay on their plans.</p>
            <span className="digital-calendar-caption">EVENT DETAILS · SCHEDULE · VENUE</span>
          </div>
          <div className="digital-calendar-envelope" aria-label="A multi-event schedule tucked into a paper invitation envelope">
            <span className="digital-calendar-envelope-label">A LITTLE NOTE FOR YOUR GUESTS</span>
            <div className="digital-calendar-insert">
            <div className="digital-calendar-screen">
              <div className="digital-calendar-month"><span>OCTOBER 2026</span><span>CALENDAR</span></div>
              <div className="digital-calendar-days"><span>15</span><b>16</b><span>17</span><span>18</span></div>
              {[
                ['16 · 7:00 PM', 'Nikkah', 'Dera Dari, Lahore'],
                ['17 · 7:30 PM', 'Mehndi', 'Garden Courtyard'],
                ['18 · 7:00 PM', 'Walima', 'The Royals Event Complex'],
              ].map(([time, event, venue]) => <article key={event}><span>{time}</span><strong>{event}</strong><small>{venue}</small></article>)}
              <div className="digital-calendar-bottom">THREE MOMENTS · ONE INVITATION</div>
            </div>
            </div>
            <div className="digital-calendar-fold" aria-hidden="true"><span>✳</span></div>
          </div>
        </section>

        <section className="digital-process" aria-labelledby="digital-process-title">
          <div className="digital-section-heading">
            <div className="digital-eyebrow">HOW IT WORKS</div>
            <h2 id="digital-process-title">Three steps to an<br /><em>unforgettable invitation</em></h2>
          </div>
          <div className="digital-process-grid">
            {[
              ['01', 'Choose a design', 'Begin with a template from the collection, or choose the Bespoke package for a fresh visual direction.'],
              ['02', 'Make it yours', 'Share your names, family details, functions, dates, venues, and the style you have in mind.'],
              ['03', 'Review & refine', 'We prepare your invitation for review and work through the included revisions with you.'],
            ].map(([number, title, description]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}
          </div>
          <Link className="digital-button digital-button-blue" href="/invitations">Browse the collection <span>↗</span></Link>
        </section>

        <section className="digital-pricing" id="packages" aria-labelledby="digital-pricing-title">
          <div className="digital-section-heading">
            <div className="digital-eyebrow">SIMPLE, ONE-TIME PRICING</div>
            <h2 id="digital-pricing-title">Choose your <em>invitation.</em></h2>
            <p>Pick a template or begin with a design made just for you. Hosting and revisions are included in both packages.</p>
          </div>
          <div className="digital-package-grid">
            <article className="digital-package-card">
              <div className="digital-package-kicker">THE COLLECTION</div>
              <h3>Signature</h3>
              <div className="digital-package-price"><span>Rs.</span> 5,000 <small>ONE TIME</small></div>
              <p className="digital-package-lede">Any template from the collection, made complete with your details.</p>
              <p className="digital-package-highlight">A finished design, personalised with your details and ready in 3 days.</p>
              <ul>
                {['Any template from the collection', 'Names, family details and event functions', 'Dates, times, venues and map links', 'Countdown, music, RSVP and calendar reminder', 'Personalised invitation link', 'Mobile optimised and fast', 'Hosting and revisions included'].map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}
              </ul>
              <PackageOrderButton contactEmail={contactEmail} packageName="Signature" price="Rs. 5,000" />
            </article>
            <article className="digital-package-card is-bespoke">
              <span className="digital-package-badge">ONE OF A KIND</span>
              <div className="digital-package-kicker">CREATED FOR YOUR OCCASION</div>
              <h3>Bespoke</h3>
              <div className="digital-package-price"><span>Rs.</span> 15,000 <small>ONE TIME</small></div>
              <p className="digital-package-lede">A one-of-a-kind invitation, created from a fresh brief.</p>
              <p className="digital-package-highlight">Not a template: original artwork and a visual style shaped around your event.</p>
              <ul>
                {['Everything in Signature', 'Fully custom design from scratch', 'Your own colours, motifs and artwork', 'Custom sections for your celebration', 'English, Urdu, or both', 'A dedicated designer from start to finish', 'Hosting and revisions included'].map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}
              </ul>
              <PackageOrderButton contactEmail={contactEmail} packageName="Bespoke" price="Rs. 15,000" featured />
            </article>
          </div>
          <p className="digital-payment-note">One-time prices in PKR. Payment details are shared when you order; payment can be made by JazzCash, Easypaisa, or bank transfer.</p>
        </section>

        <section className="digital-compare" aria-labelledby="digital-compare-title">
          <div className="digital-section-heading">
            <div className="digital-eyebrow">COMPARE PACKAGES</div>
            <h2 id="digital-compare-title">Everything, side by side<br /><em>so nothing is a surprise</em></h2>
          </div>
          <div className="digital-table-wrap">
            <table className="digital-comparison-table">
              <thead><tr><th>FEATURE</th><th>Signature <small>Rs. 5,000</small></th><th>Bespoke <small>Rs. 15,000</small></th></tr></thead>
              <tbody>
                {[
                  ['Digital invitation website', '✓', '✓'],
                  ['Names, family details and event functions', '✓', '✓'],
                  ['Venue and location maps', '✓', '✓'],
                  ['Countdown and calendar reminder', '✓', '✓'],
                  ['RSVP and guest response', '✓', '✓'],
                  ['Personalised share link', '✓', '✓'],
                  ['Hosting and revisions', 'Included', 'Included'],
                  ['Design direction', 'From the collection', 'Created from scratch'],
                  ['Custom colours, motifs and artwork', '—', '✓'],
                  ['Custom sections', 'Template sections', 'As needed'],
                  ['Languages', 'English', 'English, Urdu, or both'],
                  ['Ready in', 'Within 3 days', 'Agreed with you'],
                ].map(([feature, signature, bespoke]) => <tr key={feature}><th scope="row">{feature}</th><td>{signature}</td><td>{bespoke}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="digital-compare-actions"><Link className="digital-button digital-button-gold" href="/invitations">Explore templates <span>↗</span></Link><a className="digital-button digital-button-outline-light" href={packageOrderUrl(contactEmail, 'Bespoke', 'Rs. 15,000')}>Order Bespoke <span>↗</span></a></div>
        </section>

        <DigitalFaq />

        <section className="digital-final-cta" aria-labelledby="digital-final-title">
          <div className="digital-eyebrow">READY WHEN YOU ARE</div>
          <h2 id="digital-final-title">Let’s make a first impression<br /><em>they’ll never forget.</em></h2>
          <p>Tell us about your occasion and we’ll help you choose the right design or package.</p>
          <InvitationRequestButton className="digital-button digital-button-gold" contactEmail={contactEmail}>Start your invitation <span aria-hidden="true">↗</span></InvitationRequestButton>
        </section>
      </main>

      <SiteFooter />
      <WhatsAppButton phoneNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''} />
      <InvitationRequestQueryHandler contactEmail={contactEmail} />
    </div>
  );
}
