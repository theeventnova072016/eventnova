import { templates } from '../template-data';
import { eventNovaMarkup } from './content';
import EventNovaLandingClient from './landing-client';
import './eventnova.css';

export default function EventNovaLanding() {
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
      contactEmail={process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'ahmaddeveloper0370@gmail.com'}
      whatsappNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''}
    />
  );
}
