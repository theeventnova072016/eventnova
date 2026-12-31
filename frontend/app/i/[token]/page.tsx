import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '@/app/eventnova/eventnova.css';
import GeneratedTemplateFrame from './generated-template-frame';
import { templates } from '@/app/template-data';
import { absoluteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

type GeneratedInvitation = {
  occasion?: string;
  customerName?: string;
  template?: { slug?: string; name?: string; category?: string; image_path?: string | null };
  details?: Record<string, string | string[] | null>;
  events?: Array<{ type?: string; date?: string; time?: string; venue?: string; city?: string; map?: string; dress?: string }>;
};

/**
 * Fetch the published invitation for a token, or null when the token is
 * malformed, unpublished, unknown, or the API is unavailable. Wrapped in
 * React cache() so generateMetadata and the page share one request.
 */
const fetchInvitation = cache(async (token: string): Promise<GeneratedInvitation | null> => {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const configuredApiBase = process.env.LARAVEL_API_URL;
  if (!configuredApiBase && process.env.NODE_ENV === 'production') return null;
  const apiBase = configuredApiBase || 'http://127.0.0.1:8000/api';
  try {
    const response = await fetch(`${apiBase.replace(/\/$/, '')}/public-invitations/${token}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    return (await response.json()) as GeneratedInvitation;
  } catch {
    return null;
  }
});

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function invitationNames(invitation: GeneratedInvitation): string {
  const details = invitation.details || {};
  return [text(details.groom), text(details.bride)].filter(Boolean).join(' & ')
    || text(details.celebrantFullName)
    || text(details.celebrant)
    || text(details.eventTitle)
    || text(details.hostName);
}

function formatEventDate(value?: string): string {
  if (!value) return '';
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00+05:00` : value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Karachi' });
}

function coverImageUrl(invitation: GeneratedInvitation): string | undefined {
  const slug = invitation.template?.slug || '';
  const selected = templates.find((template) => template.href === `/invitations/${slug}`) as
    | { name?: string; image?: unknown; fallback?: unknown }
    | undefined;
  const cover = selected?.image ?? selected?.fallback ?? invitation.template?.image_path;
  const coverSrc = typeof cover === 'string' ? cover : (cover as { src?: string } | null | undefined)?.src;
  if (!coverSrc || coverSrc.split('?')[0].endsWith('.svg')) return undefined;
  return absoluteUrl(coverSrc);
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const invitation = await fetchInvitation(token);
  // Private per-customer links should never be indexed, and an unpublished
  // or invalid token must not leak any invitation details in share previews.
  const robots = { index: false, follow: false };
  if (!invitation) {
    return {
      title: 'Invitation | EventNova',
      description: 'A digital invitation by EventNova.',
      robots,
      openGraph: { type: 'website', siteName: 'EventNova', title: 'Invitation | EventNova', description: 'A digital invitation by EventNova.' },
      twitter: { card: 'summary', title: 'Invitation | EventNova', description: 'A digital invitation by EventNova.' },
    };
  }

  const details = invitation.details || {};
  const names = invitationNames(invitation);
  const occasion = text(invitation.occasion);
  const title = names ? `${names} — You're invited | EventNova` : `You're invited | EventNova`;
  const events = invitation.events || [];
  const mainEvent = events.find((event) => /nik|nikk|nakh|wedding/i.test(event.type || '')) || events[0] || {};
  const age = text(details.age);
  const descriptionParts = [
    occasion ? `You're invited to ${/^[aeiou]/i.test(occasion) ? 'an' : 'a'} ${occasion.toLowerCase()}${names ? ` for ${names}` : ''}${age ? `, turning ${age}` : ''}` : `You're invited${names ? ` — ${names}` : ''}`,
    formatEventDate(mainEvent.date),
    [text(mainEvent.venue), text(mainEvent.city)].filter(Boolean).join(', '),
  ].filter(Boolean);
  const description = `${descriptionParts.join(' · ')}. Open your invitation to see the details.`;
  const imageUrl = coverImageUrl(invitation);
  const images = imageUrl ? [{ url: imageUrl, alt: names ? `Invitation for ${names}` : 'EventNova invitation' }] : undefined;

  return {
    title,
    description,
    robots,
    openGraph: {
      type: 'website',
      siteName: 'EventNova',
      title,
      description,
      url: absoluteUrl(`/i/${token}`),
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(images ? { images: images.map((image) => image.url) } : {}),
    },
  };
}

export default async function CustomerInvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invitation = await fetchInvitation(token);
  if (!invitation) notFound();

  const details = invitation.details || {};
  const slug = invitation.template?.slug || '';
  const image = invitation.template?.image_path;
  const title = [details.groom, details.bride].filter((value) => typeof value === 'string' && value.trim()).join(' & ')
    || String(details.celebrantFullName || details.celebrant || details.eventTitle || details.hostName || invitation.customerName || 'You’re invited');

  const selectedTemplate = templates.find((template) => template.href === `/invitations/${slug}`);
  if (selectedTemplate) {
    return <GeneratedTemplateFrame slug={slug} details={details} events={invitation.events || []} />;
  }

  return <main id="eventnova" className="customer-invitation-page" style={{ minHeight: '100vh', padding: '38px 18px', display: 'grid', placeItems: 'center', background: '#f3f0e9' }}>
    <article style={{ width: 'min(100%, 620px)', overflow: 'hidden', borderRadius: 22, background: '#fffdf9', boxShadow: '0 20px 70px #17243b20', border: '1px solid #e7dfd0' }}>
      <div style={{ height: 'min(54vh, 430px)', minHeight: 250, position: 'relative', background: '#e9e2d4' }}>
        {image && <img src={image} alt={`${invitation.template?.name || 'Invitation'} design`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
        <div style={{ position: 'absolute', inset: 'auto 0 0', padding: '70px 25px 23px', color: '#fff', background: 'linear-gradient(transparent,#15223bd9)', textAlign: 'center' }}>
          <span style={{ letterSpacing: '.22em', textTransform: 'uppercase', fontSize: 10 }}>You are invited</span>
          <h1 style={{ margin: '8px 0 3px', fontFamily: 'Georgia,serif', fontWeight: 400, fontSize: 'clamp(30px,8vw,54px)' }}>{title}</h1>
          <p style={{ margin: 0 }}>{invitation.occasion || invitation.template?.name}</p>
          {details.invitationFrom && <p style={{ margin: '7px 0 0', fontSize: 13 }}>Hosted by {details.invitationFrom}</p>}
        </div>
      </div>
      <div style={{ padding: '24px clamp(18px,5vw,38px) 34px' }}>
        {(details.groomParents || details.brideParents) && <p style={{ margin: '0 0 18px', textAlign: 'center', color: '#697386', fontFamily: 'Georgia,serif' }}>{[details.groomParents, details.brideParents].filter(Boolean).join(' · ')}</p>}
        {(invitation.events || []).map((event, index) => <section key={`${event.type || 'event'}-${index}`} style={{ padding: '14px 0', borderBottom: '1px solid #e9e3d8' }}>
          <h2 style={{ margin: 0, fontFamily: 'Georgia,serif', fontWeight: 400, fontSize: 23 }}>{event.type || 'Celebration'}</h2>
          <p style={{ margin: '5px 0', color: '#697386' }}>{[event.date, event.time].filter(Boolean).join(' · ')}</p>
          <p style={{ margin: 0 }}>{[event.venue, event.city].filter(Boolean).join(' · ')}</p>
          {event.map && <a href={event.map} target="_blank" rel="noreferrer" style={{ color: '#1454f5', fontSize: 13 }}>Venue directions ↗</a>}
          {event.dress && <p style={{ margin: '5px 0 0', color: '#697386', fontSize: 13 }}>Dress code: {event.dress}</p>}
        </section>)}
        {details.story && <blockquote style={{ margin: '20px 0 0', color: '#596273', fontFamily: 'Georgia,serif', fontStyle: 'italic' }}>{details.story}</blockquote>}
        {(details.rsvp || details.replyBy || details.guestPhone) && <section style={{ marginTop: 22, padding: 16, textAlign: 'center', borderRadius: 12, background: '#f6f4ef' }}><strong style={{ fontFamily: 'Georgia,serif', fontSize: 19 }}>Kindly reply</strong>{details.rsvp && <p style={{ margin: '5px 0' }}>{details.rsvp}</p>}{details.replyBy && <p style={{ margin: '5px 0', color: '#697386', fontSize: 13 }}>By {details.replyBy}</p>}{details.guestPhone && <p style={{ margin: '5px 0', color: '#697386', fontSize: 13 }}>Questions: {details.guestPhone}</p>}</section>}
        {(details.music || details.photos || details.language || details.colours) && <p style={{ margin: '18px 0 0', textAlign: 'center', color: '#8b94a3', fontSize: 12 }}>{[details.language, details.colours, details.music, details.photos].filter(Boolean).join(' · ')}</p>}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginTop: 24, color: '#8b94a3', fontSize: 12 }}><span>Made with EventNova</span><span>{invitation.template?.name}</span></div>
      </div>
    </article>
  </main>;
}
