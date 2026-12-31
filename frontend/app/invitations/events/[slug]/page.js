import { notFound } from 'next/navigation';
import EventInvitation from '../page-client';
import { eventTemplates } from '../data';
import { templateMetadata } from '@/lib/template-metadata';

export function generateStaticParams() {
  return eventTemplates.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = eventTemplates.find((item) => item.slug === slug);
  return templateMetadata(`/invitations/events/${slug}`, {
    title: event ? `${event.title} | EventNova` : 'Event invitation | EventNova',
    description: event?.intro,
    image: event?.image,
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const event = eventTemplates.find((item) => item.slug === slug);
  if (!event) notFound();
  return <EventInvitation event={event} />;
}
