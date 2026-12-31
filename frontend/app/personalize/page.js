import { templates } from '../template-data';
import InfoPageHeader from '../eventnova/info-page-header';
import AnnouncementBar from '../eventnova/announcement-bar';
import SiteFooter from '../eventnova/site-footer';
import WhatsAppButton from '../eventnova/whatsapp-button';
import '../eventnova/eventnova.css';
import { getWebsiteSettings } from '@/lib/site-settings';

export const metadata = {
  title: 'Personalize an invitation | EventNova',
  description: 'Choose an invitation template to personalize.',
};

const selectedNames = ['Bloom', 'The Long Table', 'Aarav’s Garden Birthday'];

export default async function PersonalizePage() {
  const website = await getWebsiteSettings();
  const selectedTemplates = selectedNames.map((name) => templates.find((template) => template.name === name)).filter(Boolean);
  return <div id="eventnova" className="nova-info-page personalize-page">
    <AnnouncementBar />
    <InfoPageHeader />
    <main className="personalize-main">
      <header className="personalize-heading"><span>MAKE IT YOURS</span><h1>Choose your <em>invitation.</em></h1><p>Select a design to open its personalization form and live preview. Guests get 2 free previews — create a free account for unlimited personalization.</p></header>
      <div className="personalize-grid">{selectedTemplates.map((template) => <article className="personalize-card" key={template.href}>
        <a className="personalize-card-image" href={`/customize/${template.href.replace(/^\/invitations\//, '')}`}><img src={typeof template.image === 'string' ? template.image : template.image.src} alt={`${template.name} invitation`} /><span>PERSONALIZE ↗</span></a>
        <div><small>{template.category}</small><h2>{template.name}</h2><p>{template.style}</p><a href={`/customize/${template.href.replace(/^\/invitations\//, '')}`}>Choose this invitation <span aria-hidden="true">↗</span></a></div>
      </article>)}</div>
    </main>
    <SiteFooter /><WhatsAppButton phoneNumber={website.whatsappNumber} />
  </div>;
}
