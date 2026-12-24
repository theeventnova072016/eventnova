import Image from 'next/image';
import Link from 'next/link';
import aboutInvitationArt from '../eventnova/assets/about-invitation.svg';
import InfoPageHeader from '../eventnova/info-page-header';
import AnnouncementBar from '../eventnova/announcement-bar';
import WhatsAppButton from '../eventnova/whatsapp-button';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { PricingQuestions } from '../eventnova/pricing-content';
import { DigitalPackagesSection } from '../eventnova/digital-invitation-components';
import SiteFooter from '../eventnova/site-footer';
import '../eventnova/eventnova.css';
import { getWebsiteSettings } from '@/lib/site-settings';
import { getCommercePlanPrices } from '@/lib/payment-methods';

export const metadata = {
  title: 'Pricing | EventNova',
  description: 'Explore EventNova invitation options and request pricing for a personalised or custom invitation.',
};

export default async function PricingPage() {
  const [website, planPrices] = await Promise.all([getWebsiteSettings(), getCommercePlanPrices()]);
  return (
    <div id="eventnova" className="nova-info-page nova-pricing-page nova-centered-banner-page">
      <AnnouncementBar />
      <InfoPageHeader />
      <main className="nova-info-main">
        <PageBreadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Pricing' }]} />
        <section className="nova-info-hero nova-pricing-hero" aria-labelledby="pricing-hero-title">
          <div className="nova-info-hero-copy">
            <div className="nova-info-hero-kicker">THOUGHTFUL OPTIONS FOR YOUR OCCASION</div>
            <h1 id="pricing-hero-title">A beautiful invitation, your way.</h1>
            <p className="nova-info-intro">Browse designs freely, then choose how you’d like to make your invitation yours. We’ll talk through the details and pricing before any personalised work begins.</p>
            <div className="nova-info-hero-signoff"><span>✉</span><em>Clear options for a meaningful first impression.</em></div>
          </div>
          <figure className="nova-info-hero-art">
            <Image src={aboutInvitationArt} alt="A blue and ivory invitation card with a matching envelope." fill priority sizes="(max-width: 900px) 90vw, 50vw" />
            <span className="nova-info-hero-photo-label">EVENTNOVA · PRICING</span>
            <figcaption className="nova-info-hero-caption"><span>THE RIGHT INVITATION FOR YOUR MOMENT</span><strong>Start with a design. Make it your own.</strong></figcaption>
            <div className="nova-info-envelope" aria-hidden="true"><span>MADE FOR YOUR DAY</span><strong>Simple options</strong></div>
          </figure>
        </section>
        <DigitalPackagesSection contactEmail={website.contactEmail} planPrices={planPrices} />
        <PricingQuestions />
        <div className="nova-info-request-card nova-pricing-contact">
          <div><span>HAVE A SPECIAL REQUEST?</span><h2>Let’s talk about your invitation.</h2></div>
          <Link className="button" href="/contact">Contact EventNova <span>↗</span></Link>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton phoneNumber={website.whatsappNumber} />
    </div>
  );
}
