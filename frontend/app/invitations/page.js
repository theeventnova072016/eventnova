import { templates } from '../template-data';
import InfoPageHeader from '../eventnova/info-page-header';
import AnnouncementBar from '../eventnova/announcement-bar';
import WhatsAppButton from '../eventnova/whatsapp-button';
import { InvitationCatalog } from '../eventnova/landing-client';
import SiteFooter from '../eventnova/site-footer';
import '../eventnova/eventnova.css';
import { getWebsiteSettings } from '@/lib/site-settings';

export const metadata = {
  title: 'Invitation designs | EventNova',
  description: 'Browse wedding, birthday, and event invitation designs from EventNova.',
};

const invitationTemplates = templates.map(({ name, style, href, image, category }) => ({
  name,
  style,
  href,
  category,
  image: typeof image === 'string' ? image : image.src,
}));

export default async function InvitationsPage() {
  const website = await getWebsiteSettings();
  return (
    <div id="eventnova" className="nova-info-page nova-invitation-catalog-page">
      <AnnouncementBar />
      <InfoPageHeader />
      <main className="invitation-page-main">
        <InvitationCatalog templates={invitationTemplates} variant="collection" />
      </main>
      <SiteFooter />
      <WhatsAppButton phoneNumber={website.whatsappNumber} />
    </div>
  );
}
