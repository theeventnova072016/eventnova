import Link from 'next/link';
import InfoPageHeader from '../eventnova/info-page-header';
import AnnouncementBar from '../eventnova/announcement-bar';
import WhatsAppButton from '../eventnova/whatsapp-button';
import { DigitalFaq } from '../eventnova/faq-data';
import SiteFooter from '../eventnova/site-footer';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import '../eventnova/eventnova.css';

export const metadata = {
  title: 'FAQ | EventNova',
  description: 'Answers to common questions about EventNova digital invitations, guests, RSVP, and pricing.',
};

export default function FaqPage() {
  return (
    <div id="eventnova" className="nova-info-page digital-invitations-page nova-faq-page nova-centered-banner-page">
      <AnnouncementBar />
      <InfoPageHeader />
      <main className="nova-info-main">
        <PageBreadcrumb items={[{ label: 'Home', href: '/' }, { label: 'FAQ' }]} />
        <section className="nova-fullwidth-page-banner nova-faq-page-banner" aria-labelledby="faq-page-banner-title">
          <span>HERE TO HELP</span>
          <h1 id="faq-page-banner-title">Questions, <em>answered.</em></h1>
          <p>Clear guidance for choosing, personalising, and sharing your invitation.</p>
          <i aria-hidden="true">✳</i>
        </section>
        <DigitalFaq standalone />
        <div className="nova-info-request-card nova-faq-contact">
          <div><span>STILL HAVE A QUESTION?</span><h2>We’re happy to help.</h2></div>
          <Link className="button" href="/contact">Contact EventNova <span>↗</span></Link>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton phoneNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''} />
    </div>
  );
}
