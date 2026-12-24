import { templates } from '../template-data';
import { eventNovaMarkup } from './content';
import EventNovaLandingClient from './landing-client';
import './eventnova.css';
import { getWebsiteSettings } from '@/lib/site-settings';

export default async function EventNovaLanding() {
  const settings = await getWebsiteSettings();
  const heroImage = typeof templates[0].image === 'string' ? templates[0].image : templates[0].image.src;
  const invitationTemplates = templates.map(({ name, style, href, image, category }) => ({
    name,
    style,
    href,
    category,
    image: typeof image === 'string' ? image : image.src,
  }));

  return (
    <EventNovaLandingClient
      markup={eventNovaMarkup}
      heroImage={heroImage}
      templates={invitationTemplates}
      contactEmail={settings.contactEmail}
      whatsappNumber={settings.whatsappNumber}
    />
  );
}
