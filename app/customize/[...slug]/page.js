import { notFound } from 'next/navigation';
import { templates } from '../../template-data';
import InvitationCustomizer from './preview-client';
import '../../eventnova/eventnova.css';

function templateSlug(template) {
  return template.href.replace(/^\/invitations\//, '').replace(/\/$/, '');
}

export function generateStaticParams() {
  return templates.map((template) => ({ slug: templateSlug(template).split('/') }));
}

export async function generateMetadata({ params }) {
  const { slug: slugParts } = await params;
  const slug = slugParts.join('/');
  const template = templates.find((item) => templateSlug(item) === slug);
  return { title: template ? `Personalize ${template.name} | EventNova` : 'Invitation preview | EventNova' };
}

export default async function CustomizeInvitationPage({ params }) {
  const { slug: slugParts } = await params;
  const slug = slugParts.join('/');
  const template = templates.find((item) => templateSlug(item) === slug);
  if (!template) notFound();

  return (
    <div id="eventnova" className="invitation-customizer-page">
      <InvitationCustomizer template={{
        name: template.name,
        slug: templateSlug(template),
        category: template.category || 'Events',
        href: template.href,
        image: typeof template.image === 'string' ? template.image : template.image.src,
      }} />
    </div>
  );
}
