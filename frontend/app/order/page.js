import InfoPageHeader from '../eventnova/info-page-header';
import SiteFooter from '../eventnova/site-footer';
import WhatsAppButton from '../eventnova/whatsapp-button';
import { templates } from '../template-data';
import OrderCheckout from './order-checkout';
import { getCommercePlanPrices, getPaymentMethodSettings } from '@/lib/payment-methods';
import AnnouncementBar from '../eventnova/announcement-bar';
import '../eventnova/eventnova.css';
import './order.css';
import { getWebsiteSettings } from '@/lib/site-settings';

export const metadata = {
  title: 'Place your invitation order | EventNova',
  description: 'Choose an EventNova invitation plan and share the details for your celebration.',
};

export default async function OrderPage({ searchParams }) {
  const params = await searchParams;
  const [paymentMethods, planPrices] = await Promise.all([getPaymentMethodSettings(), getCommercePlanPrices()]);
  const website = await getWebsiteSettings();
  const initialPlan = params?.plan === 'Bespoke' ? 'Bespoke' : 'Signature';
  const designName = typeof params?.design === 'string' ? params.design : '';
  const selected = designName ? templates.find((template) => template.name.toLowerCase() === designName.toLowerCase()) : null;
  const templateData = templates.map((template) => ({
    name: template.name,
    style: template.style,
    href: template.href,
    category: template.category,
    image: typeof template.image === 'string' ? template.image : template.image.src,
  }));

  return (
    <div id="eventnova" className="nova-order-page">
      <AnnouncementBar />
      <InfoPageHeader />
      <main>
        <section className="order-hero">
          <span>ALMOST THERE</span>
          <h1>Place your order<br /><em>tell us about your day</em></h1>
          <p>Share your details below. We’ll confirm your order and payment steps with you before work begins.</p>
        </section>
        <OrderCheckout templates={templateData} initialDesign={selected?.name || ''} initialPlan={initialPlan} paymentMethods={paymentMethods} planPrices={planPrices} />
      </main>
      <SiteFooter />
      <WhatsAppButton phoneNumber={website.whatsappNumber} />
    </div>
  );
}
