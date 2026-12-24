import Link from 'next/link';
import InfoPageHeader from '../../eventnova/info-page-header';
import AnnouncementBar from '../../eventnova/announcement-bar';
import SiteFooter from '../../eventnova/site-footer';
import WhatsAppButton from '../../eventnova/whatsapp-button';
import { getWebsiteSettings } from '@/lib/site-settings';
import '../../eventnova/eventnova.css';
import './success.css';

export const metadata = {
  title: 'Order received | EventNova',
  description: 'Your EventNova invitation order has been received.',
};

export default async function OrderSuccessPage({ searchParams }) {
  const params = await searchParams;
  const orderNumber = typeof params?.order === 'string' && /^EN-[A-Z0-9-]{8,32}$/.test(params.order) ? params.order : null;
  const website = await getWebsiteSettings();

  return <div id="eventnova" className="nova-info-page nova-order-success-page">
    <AnnouncementBar />
    <InfoPageHeader includePersonalizeInMenu />
    <main className="order-success-wrap">
      <section className="order-success-card">
        <span className="order-success-icon" aria-hidden="true">✓</span>
        <span className="order-success-kicker">ORDER RECEIVED</span>
        <h1>Thank you for<br /><em>choosing EventNova.</em></h1>
        <p>Your invitation order is in. Our team will review the details and contact you to confirm payment and begin preparing your design.</p>
        {orderNumber && <div className="order-success-reference"><span>YOUR ORDER REFERENCE</span><strong>{orderNumber}</strong></div>}
        <div className="order-success-next"><strong>What happens next?</strong><span>We’ll send an order confirmation to the email address you provided and follow up using your selected contact method.</span></div>
        <div className="order-success-actions"><Link className="button" href="/invitations">Explore invitations <span>↗</span></Link><Link className="order-success-link" href="/">Back to home</Link></div>
      </section>
    </main>
    <SiteFooter />
    <WhatsAppButton phoneNumber={website.whatsappNumber} />
  </div>;
}
