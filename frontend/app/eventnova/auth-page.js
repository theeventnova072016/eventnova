import Link from 'next/link';
import AnnouncementBar from './announcement-bar';
import InfoPageHeader from './info-page-header';
import SiteFooter from './site-footer';
import WhatsAppButton from './whatsapp-button';
import { getWebsiteSettings } from '@/lib/site-settings';
import './eventnova.css';
import './auth.css';

// Shared shell for the customer auth pages, matching the info pages:
// announcement bar, shared site header, footer and WhatsApp button.
export default async function AuthPage({ children }) {
  const website = await getWebsiteSettings();
  return (
    <div id="eventnova" className="nova-info-page auth-page">
      <AnnouncementBar />
      <InfoPageHeader />
      <main className="auth-main">
        <div className="auth-wrap">
          <Link href="/personalize" className="auth-back">← Back to templates</Link>
          {children}
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton phoneNumber={website.whatsappNumber} />
    </div>
  );
}
