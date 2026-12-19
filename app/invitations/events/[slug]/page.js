import { notFound } from 'next/navigation';
import EventInvitation from '../page-client';
import { eventTemplates } from '../data';

export function generateStaticParams() {
  return eventTemplates.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = eventTemplates.find((item) => item.slug === slug);
  return { title: event ? `${event.title} | EventNova` : 'Event invitation | EventNova' };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const event = eventTemplates.find((item) => item.slug === slug);
  if (!event) notFound();
  return <EventInvitation event={event} />;
}
