'use client';

import { useEffect, useRef } from 'react';

type InvitationEvent = { type?: string; date?: string; time?: string; venue?: string; city?: string; map?: string; dress?: string };

function calendarStamp(date?: string, time?: string, hoursAfter = 0) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return '';
  const parsedTime = (time || '00:00').match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  let hour = Number(parsedTime?.[1] || 0);
  if (parsedTime?.[3]?.toUpperCase() === 'PM' && hour < 12) hour += 12;
  if (parsedTime?.[3]?.toUpperCase() === 'AM' && hour === 12) hour = 0;
  const value = new Date(`${date}T${String(hour).padStart(2, '0')}:${parsedTime?.[2] || '00'}:00+05:00`);
  if (Number.isNaN(value.getTime())) return '';
  return new Date(value.getTime() + hoursAfter * 3600000).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export default function GeneratedTemplateFrame({ slug, details, events }: { slug: string; details: Record<string, unknown>; events: InvitationEvent[] }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const url = `/invitations/${slug.split('/').map(encodeURIComponent).join('/')}?customize=1&generated=1`;

  useEffect(() => {
    const firstEvent = events.find((event) => /nik|nikk|nakh|wedding/i.test(event.type || '')) || events[0] || {};
    const mapped = {
      ...details,
      groomFamily: details.groomParents || '',
      brideFamily: details.brideParents || '',
      date: firstEvent.date || details.date || details.weddingDate || '',
      time: firstEvent.time || details.time || '',
      venue: [firstEvent.venue, firstEvent.city].filter(Boolean).join(', ') || details.venue || '',
      eventName: details.eventName || details.eventTitle || details.celebrant || firstEvent.type || '',
      celebrantFullName: details.celebrantFullName || details.celebrant || '',
      celebrant: details.celebrant || details.celebrantFullName || '',
      age: details.age || '',
      host: details.host || details.hostName || details.invitationFrom || '',
      hostName: details.hostName || details.host || details.invitationFrom || '',
      story: details.story || details.description || '',
      description: details.story || details.description || '',
      venueName: firstEvent.venue || details.venueName || details.venue || '',
      venueAddress: firstEvent.city || details.venueAddress || '',
      venueMapUrl: firstEvent.map || details.venueMapUrl || '',
      mapUrl: firstEvent.map || details.mapUrl || '',
      events: events.map((event) => ({
        title: event.type || 'Celebration', type: event.type || 'Celebration', date: event.date || '', time: event.time || '',
        venue: [event.venue, event.city].filter(Boolean).join(', '), venueName: event.venue || '', city: event.city || '',
        url: event.map || '#', map: event.map || '', dress: event.dress || '',
        note: event.dress ? `Dress code: ${event.dress}` : '',
        start: calendarStamp(event.date, event.time), end: calendarStamp(event.date, event.time, 1),
      })),
    };
    const send = () => frame.current?.contentWindow?.postMessage({ type: 'eventnova:personalize-preview', details: mapped }, window.location.origin);
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === frame.current?.contentWindow && event.data?.type === 'eventnova:preview-ready') send();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [details, events]);

  return <main style={{ position: 'fixed', inset: 0, zIndex: 1000, background: '#fff' }}><iframe ref={frame} title="Your personalized invitation" src={url} style={{ display: 'block', width: '100%', height: '100%', border: 0 }} /></main>;
}
