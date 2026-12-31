'use client';
import { useAutoPauseAudio } from '@/lib/use-auto-pause-audio';

import { useCallback, useEffect, useRef, useState } from 'react';

import openerVideo from './assets/video/opener.mp4';
import backgroundMusic from './assets/audio/music.mp3';
import clusterImage from './assets/images/cluster.webp';
import dividerImage from './assets/images/divider.webp';
import flowerImage from './assets/images/flower.webp';
import garlandBandImage from './assets/images/garland-band.webp';
import garlandLeftImage from './assets/images/garland-left.webp';
import openerPoster from './assets/images/opener-poster.jpg';
import sprigImage from './assets/images/sprig.webp';
import petal0 from './assets/images/petal0.webp';
import petal1 from './assets/images/petal1.webp';
import petal2 from './assets/images/petal2.webp';
import petal3 from './assets/images/petal3.webp';
import petal4 from './assets/images/petal4.webp';
import petal5 from './assets/images/petal5.webp';
import petal6 from './assets/images/petal6.webp';

const importedAssets = {
  'video/opener.mp4': openerVideo,
  'audio/music.mp3': backgroundMusic,
  'images/cluster.webp': clusterImage,
  'images/divider.webp': dividerImage,
  'images/flower.webp': flowerImage,
  'images/garland-band.webp': garlandBandImage,
  'images/garland-left.webp': garlandLeftImage,
  'images/opener-poster.jpg': openerPoster,
  'images/sprig.webp': sprigImage,
  'images/petal0.webp': petal0, 'images/petal1.webp': petal1, 'images/petal2.webp': petal2,
  'images/petal3.webp': petal3, 'images/petal4.webp': petal4, 'images/petal5.webp': petal5, 'images/petal6.webp': petal6,
};
const asset = (name) => {
  const imported = importedAssets[name];
  if (!imported) throw new Error(`Bloom asset is not registered: ${name}`);
  return typeof imported === 'string' ? imported : imported.src;
};
const events = [
  { title: 'Mehndi', date: 'Tuesday · 15 December 2026', start: '20261215T170000', end: '20261215T220000', time: '5:00 PM', venue: "Water’s Edge, Lahore", note: 'An evening of colour, dholki and mehndi.', url: 'https://share.google/N2DXIhDjIMAk74g7N' },
  { title: 'Nikkah', date: 'Wednesday · 16 December 2026', start: '20261216T190000', end: '20261216T230000', time: '7:00 PM', venue: 'Dera Dari, Lahore', note: 'The Nikkah ceremony, followed by dinner.', url: 'https://maps.app.goo.gl/T4mQ72ddDWQ7UBqg9' },
  { title: 'Barat', date: 'Thursday · 17 December 2026', start: '20261217T190000', end: '20261217T235900', time: '7:00 PM', venue: 'Aura Grande Enclave, Lahore', note: 'Arrival of the Barat and Rukhsati.', url: 'https://share.google/Sj22CUrwQmhdkXYto' },
  { title: 'Walima', date: 'Friday · 18 December 2026', start: '20261218T190000', end: '20261218T230000', time: '7:00 PM', venue: 'The Royals Event Complex, Lahore', note: "Dinner reception hosted by the groom's family.", url: 'https://share.google/2BCM2QJ9oeyllqJIT' },
];
const families = [
  { side: "Groom's family", name: 'Ali Khan', parents: 'Mr. & Mrs. Tariq Khan' },
  { side: "Bride's family", name: 'Fatima Khan', parents: 'Mr. & Mrs. Ahmed Khan' },
];

// Generated invitations carry ISO dates (2026-12-16); show them in words.
function formatInvitationDate(value) {
  const text = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const date = new Date(`${text}T12:00:00+05:00`);
  return Number.isNaN(date.getTime()) ? text : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Karachi' });
}

function Ornament({ src = 'sprig.webp', className = '', alt = '' }) {
  return <div className={`flora ${className}`} data-r aria-hidden="true"><span className="rs"><img src={asset(`images/${src}`)} alt={alt} /></span></div>;
}

function Divider({ className = '' }) {
  return <div className={`rule ${className}`} data-r><img src={asset('images/divider.webp')} alt="" /></div>;
}

function Reveal({ children, className = '', delay = 0, as: Tag = 'div', ...props }) {
  return <Tag className={className} data-r style={{ '--d': `${delay}s` }} {...props}>{children}</Tag>;
}

function PetalCanvas({ enabled, burstKey }) {
  const canvasRef = useRef(null);
  const burstRef = useRef(0);
  useEffect(() => { burstRef.current = burstKey; }, [burstKey]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const images = Array.from({ length: 7 }, (_, i) => {
      const image = new Image(); image.src = asset(`images/petal${i}.webp`); return image;
    });
    let frame = 0, last = 0, lastBurstKey = burstRef.current, lastAmbient = 0;
    const petals = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr; canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`; canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const add = (x = Math.random() * innerWidth, y = -20, amount = 1) => {
      for (let i = 0; i < amount; i++) petals.push({ image: images[(Math.random() * images.length) | 0], x: x + (Math.random() - .5) * 160, y: y - Math.random() * 80, vx: (Math.random() - .5) * 25, vy: 24 + Math.random() * 45, size: 12 + Math.random() * 14, phase: Math.random() * 6, spin: (Math.random() - .5) * 2, life: 8 + Math.random() * 4, age: 0 });
    };
    const tick = (time) => {
      frame = requestAnimationFrame(tick);
      if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const dt = Math.min(.05, (time - (last || time)) / 1000); last = time;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (burstRef.current !== lastBurstKey) { lastBurstKey = burstRef.current; add(innerWidth / 2, innerHeight * .44, 24); }
      if (time - lastAmbient > 700) { lastAmbient = time; add(Math.random() * innerWidth, -10, 1); }
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i]; p.age += dt; p.x += (p.vx + Math.sin(p.age * 1.5 + p.phase) * 16) * dt; p.y += p.vy * dt; p.phase += p.spin * dt;
        if (p.age > p.life || p.y > innerHeight + 30) { petals.splice(i, 1); continue; }
        const fade = Math.min(1, p.age * 2, (p.life - p.age) * .8);
        if (p.image.complete && p.image.naturalWidth) { ctx.save(); ctx.globalAlpha = fade * .8; ctx.translate(p.x, p.y); ctx.rotate(p.phase); ctx.drawImage(p.image, -p.size / 2, -p.size / 2, p.size, p.size); ctx.restore(); }
      }
    };
    resize(); window.addEventListener('resize', resize); frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, [enabled]);
  return <canvas ref={canvasRef} className="petal-canvas" aria-hidden="true" />;
}

function ScratchCard({ onReveal, couple, date, time, venue }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const scratchMoveCount = useRef(0);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = bounds.width * dpr; canvas.height = bounds.height * dpr;
    ctx.scale(dpr, dpr);
    const gradient = ctx.createLinearGradient(0, 0, bounds.width, bounds.height);
    gradient.addColorStop(0, '#d8c7a6'); gradient.addColorStop(.5, '#eee2c9'); gradient.addColorStop(1, '#c8b18b');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, bounds.width, bounds.height);
    ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.font = '600 12px Cormorant Garamond'; ctx.textAlign = 'center'; ctx.fillText('✧  SCRATCH TO REVEAL  ✧', bounds.width / 2, bounds.height / 2);
    // Opaque paint clears the coating fully so the scratch threshold can be reached.
    ctx.fillStyle = '#000';
    ctx.globalCompositeOperation = 'destination-out';
  }, []);
  const revealIfCleared = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 16) clear++;
    if (clear / (pixels.length / 4) > .18) { setRevealed(true); onReveal(); }
  };
  const point = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  };
  const scratch = (event) => {
    if (!drawing.current || revealed) return;
    const ctx = canvasRef.current.getContext('2d'); const [x, y] = point(event);
    ctx.beginPath(); ctx.arc(x, y, 32, 0, Math.PI * 2); ctx.fill();
    scratchMoveCount.current += 1;
    if (scratchMoveCount.current % 3 === 0) revealIfCleared();
  };
  return <div className={`scratch ${revealed ? 'revealed' : ''}`}>
    <span className="k">THE NIKKAH OF {couple}</span><strong className="d">{date}</strong><span className="dd">Wedding celebration</span><span className="t">{time} · {venue}</span>
    {!revealed && <canvas ref={canvasRef} aria-label="Scratch to reveal the wedding date" onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); scratch(e); }} onPointerMove={scratch} onPointerUp={() => { drawing.current = false; revealIfCleared(); }} onPointerCancel={() => { drawing.current = false; revealIfCleared(); }} />}
    {!revealed && <button type="button" className="scratch-reveal" onClick={() => { setRevealed(true); onReveal(); }}>Tap to reveal date</button>}
  </div>;
}

function CalendarButton({ event, couple = 'Ali & Fatima' }) {
  const add = () => {
    const safeCouple = couple.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    const content = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EventNova//Bloom Invitation//EN', 'BEGIN:VEVENT', `UID:${event.start.toLowerCase()}-${safeCouple}@eventnova`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`, `DTSTART;TZID=Asia/Karachi:${event.start}`, `DTEND;TZID=Asia/Karachi:${event.end}`, `SUMMARY:${event.title} — ${couple}`, `LOCATION:${event.venue}`, `DESCRIPTION:${event.note}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${event.title.toLowerCase()}-ali-fatima.ics`; a.click(); URL.revokeObjectURL(url);
  };
  return <button type="button" className="btn" onClick={add}><CalendarIcon /> Add to calendar</button>;
}
function CalendarIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>; }

function CelebrationCard({ event, index, onPetal, couple }) {
  return <Reveal className="ev" delay={index * .12}>
    <Ornament className={`evsprig ${index % 2 ? 'er' : 'el'}`} src="sprig.webp" />
    <p className="when">{event.date}</p><h3 className="write">{event.title}</h3><p className="time">{event.time}</p><p className="venue">{event.venue}</p><p className="note">{event.note}</p>
    <div className="btns"><a className="btn" href={event.url} target="_blank" rel="noreferrer">Venue location</a><CalendarButton event={event} couple={couple} /></div>
    <img className="sep" src={asset('images/divider.webp')} alt="" onClick={onPetal} />
  </Reveal>;
}

export default function BloomInvitation({ generatedInvitation = null }) {
  const [opened, setOpened] = useState(false);
  const [coverVisible, setCoverVisible] = useState(true);
  const [musicNotice, setMusicNotice] = useState('');
  const [coverOpening, setCoverOpening] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [countdown, setCountdown] = useState([0, 0, 0, 0]);
  const [burstKey, setBurstKey] = useState(0);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [rsvpLocalOnly, setRsvpLocalOnly] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const generatedDetails = generatedInvitation?.details || {};
  const [guestName, setGuestName] = useState(generatedInvitation?.customerName || 'Family & Friends');
  const [generatedEvents, setGeneratedEvents] = useState(null);
  const [previewDetails, setPreviewDetails] = useState({
    groom: generatedDetails.groom || 'Ali', bride: generatedDetails.bride || 'Fatima',
    groomFamily: generatedDetails.groomParents || 'Mr. & Mrs. Tariq Khan',
    brideFamily: generatedDetails.brideParents || 'Mr. & Mrs. Ahmed Khan',
    date: formatInvitationDate(generatedInvitation?.events?.[0]?.date) || '16 December 2026',
    time: generatedInvitation?.events?.[0]?.time || '7:00 PM',
    venue: [generatedInvitation?.events?.[0]?.venue, generatedInvitation?.events?.[0]?.city].filter(Boolean).join(', ') || 'Dera Dari, Lahore',
    replyBy: formatInvitationDate(generatedDetails.replyBy),
    music: generatedDetails.music || 'The template’s music',
    story: generatedDetails.story || '',
  });
  const couple = `${previewDetails.groom} & ${previewDetails.bride}`;
  const previewEvents = generatedEvents?.length
    ? generatedEvents
    : generatedInvitation?.events?.length
    ? generatedInvitation.events.map((event, index) => ({
      ...events[index % events.length],
      title: event.type || `Celebration ${index + 1}`,
      date: formatInvitationDate(event.date),
      start: '20261216T190000',
      end: '20261216T230000',
      time: event.time || '',
      venue: [event.venue, event.city].filter(Boolean).join(', '),
      note: event.dress ? `Dress code: ${event.dress}` : '',
      url: event.map || '#',
    }))
    : events.map((event, index) => index === 1 ? {
      ...event,
      date: previewDetails.date,
      time: previewDetails.time,
      venue: previewDetails.venue,
    } : event);
  const previewFamilies = families.map((family, index) => ({
    ...family,
    name: index === 0 ? previewDetails.groom : previewDetails.bride,
    parents: index === 0 ? previewDetails.groomFamily : previewDetails.brideFamily,
  }));
  const [attendanceChoice, setAttendanceChoice] = useState('');
  const musicEnabled = previewDetails.music !== 'No music';
  const musicRef = useRef(null);
  useAutoPauseAudio(musicRef);
  const videoRef = useRef(null);
  const finishRef = useRef(null);

  const openInvitation = useCallback(() => {
    if (opened) return;
    setCoverOpening(true);
    if (videoRef.current) videoRef.current.pause();
    if (musicEnabled) musicRef.current?.play().then(() => setPlaying(true)).catch(() => {});
    finishRef.current = window.setTimeout(() => {
      setOpened(true); document.body.classList.add('go'); document.documentElement.classList.remove('locked');
      window.setTimeout(() => setCoverVisible(false), 1400);
    }, 1200);
  }, [opened, musicEnabled]);

  const beginOpen = useCallback(() => {
    if (opened || coverOpening) return;
    setCoverOpening(true);
    if (musicEnabled) musicRef.current?.play().then(() => setPlaying(true)).catch(() => {});
    const video = videoRef.current;
    if (!video) { openInvitation(); return; }
    const fallback = window.setTimeout(openInvitation, 4600);
    video.onended = () => { window.clearTimeout(fallback); openInvitation(); };
    video.play().catch(openInvitation);
  }, [coverOpening, opened, openInvitation, musicEnabled]);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const guest = query.get('guest')?.trim();
    const guestUpdate = guest ? window.requestAnimationFrame(() => setGuestName(guest.slice(0, 80))) : null;
    const receivePersonalization = (event) => {
      if (event.origin !== window.location.origin || event.data?.type !== 'eventnova:personalize-preview') return;
      const next = event.data.details || {};
      setPreviewDetails((current) => Object.fromEntries(Object.keys(current).map((key) => {
        const value = String(next[key] ?? current[key]);
        return [key, (key === 'date' || key === 'replyBy' ? formatInvitationDate(value) : value).slice(0, key === 'story' ? 500 : key === 'venue' ? 100 : 48)];
      })));
      if (next.music === 'No music') { musicRef.current?.pause(); setPlaying(false); }
      if (Array.isArray(next.events)) setGeneratedEvents(next.events.map((item) => ({ ...item, title: String(item.title || 'Celebration'), date: formatInvitationDate(item.date), time: String(item.time || ''), venue: String(item.venue || ''), note: String(item.note || ''), url: String(item.url || '#') })));
    };
    window.addEventListener('message', receivePersonalization);
    const preventContextMenu = (event) => {
      if (query.get('customize') === '1') event.preventDefault();
    };
    window.addEventListener('contextmenu', preventContextMenu);
    if (query.get('customize') === '1') {
      window.parent.postMessage({ type: 'eventnova:preview-ready' }, window.location.origin);
    }
    return () => {
      window.removeEventListener('message', receivePersonalization);
      window.removeEventListener('contextmenu', preventContextMenu);
      if (guestUpdate !== null) window.cancelAnimationFrame(guestUpdate);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('locked');
    const observer = new IntersectionObserver((items) => items.forEach((item) => { if (item.isIntersecting) { item.target.classList.add('in'); observer.unobserve(item.target); } }), { threshold: .15 });
    document.querySelectorAll('[data-r]').forEach((node) => observer.observe(node));
    const quranObserver = new IntersectionObserver((items) => {
      if (items.some((item) => item.isIntersecting)) { musicRef.current?.pause(); setMusicNotice('Music paused in respect of the Quranic verse'); }
      else setMusicNotice('');
    }, { threshold: .55 });
    document.querySelectorAll('.inv .script, .closing .dua').forEach((node) => quranObserver.observe(node));
    return () => { observer.disconnect(); quranObserver.disconnect(); window.clearTimeout(finishRef.current); document.documentElement.classList.remove('locked'); document.body.classList.remove('go'); };
  }, []);

  useEffect(() => {
    const targetDate = new Date(previewDetails.date);
    const timeMatch = String(previewDetails.time || '').trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (!Number.isNaN(targetDate.getTime()) && timeMatch) {
      let hours = Number(timeMatch[1]);
      if (timeMatch[3]?.toUpperCase() === 'PM' && hours < 12) hours += 12;
      if (timeMatch[3]?.toUpperCase() === 'AM' && hours === 12) hours = 0;
      targetDate.setHours(hours, Number(timeMatch[2]), 0, 0);
    }
    const tick = () => {
      const parsedTime = targetDate.getTime();
      const diff = Number.isNaN(parsedTime) ? 0 : Math.max(0, parsedTime - Date.now());
      setCountdown([Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60]);
    };
    tick(); const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [previewDetails.date, previewDetails.time]);

  const toggleMusic = () => {
    if (!musicEnabled) return;
    const audio = musicRef.current; if (!audio) return;
    if (audio.paused) audio.play().then(() => setPlaying(true)).catch(() => {}); else { audio.pause(); setPlaying(false); }
  };
  const submitRsvp = async (event) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    if (!form.get('name') || !form.get('attendance')) { setRsvpError('Please enter your name and choose an attendance option.'); return; }
    const response = Object.fromEntries(form.entries());
    response.events = form.getAll('events');
    const endpoint = process.env.NEXT_PUBLIC_RSVP_ENDPOINT;
    try {
      if (endpoint) {
        const result = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(response) });
        if (!result.ok) throw new Error('RSVP service returned an error');
      } else {
        localStorage.setItem('eventnova-bloom-rsvp', JSON.stringify(response));
        setRsvpLocalOnly(true);
      }
      setRsvpError(''); setRsvpSent(true); setBurstKey((key) => key + 1);
    } catch { setRsvpError('We could not send your RSVP. Please try again later.'); }
  };
  const petalBurst = () => setBurstKey((key) => key + 1);

  return <>
    <PetalCanvas enabled={opened} burstKey={burstKey} />
    {coverVisible && <div id="cover" className={`cover ${coverOpening ? 'opening' : ''} ${opened ? 'gone' : ''}`} role="button" tabIndex={0} aria-label="Open the invitation" onClick={beginOpen} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') beginOpen(); }}>
      <div className="cover-stage"><video suppressHydrationWarning ref={videoRef} id="openVideo" className="cover-video" src={asset('video/opener.mp4')} poster={asset('images/opener-poster.jpg')} muted playsInline preload="auto" /></div>
      <span className="bud-halo" aria-hidden="true"><i /><i /></span>
      <div className="cover-title"><p>A WEDDING INVITATION FOR</p><h2>{guestName}</h2><span className="cover-couple">{previewDetails.groom} &amp; {previewDetails.bride} invite you</span></div>
      <p className="cover-hint"><span>TAP THE BUD TO OPEN</span></p>
      <button type="button" className="skip" onClick={(e) => { e.stopPropagation(); openInvitation(); }}>SKIP ›</button>
    </div>}

    <main id="page" className="page" aria-live="polite">
      <section className="hero" id="hero" onClick={() => document.body.classList.add('tapped')}>
        <div className="hang hang-l" onClick={petalBurst}><span className="rs"><img src={asset('images/cluster.webp')} alt="" /></span></div>
        <div className="hang hang-r" onClick={petalBurst}><span className="rs"><img src={asset('images/cluster.webp')} alt="" /></span></div>
        <div className="hero-text">
          <p className="eyebrow">TOGETHER WITH THEIR FAMILIES</p><p className="lead">joyfully invite you to celebrate the wedding of</p>
          <h1 className="names"><span className="n1">{previewDetails.groom}</span><span className="amp">&amp;</span><span className="n2">{previewDetails.bride}</span></h1>
          <Divider /><p className="hero-date">{previewDetails.date}</p><p className="hero-place">{previewDetails.venue}</p>
        </div>
        <div className="garland gl" onClick={petalBurst}><span className="rs"><img src={asset('images/garland-left.webp')} alt="" /></span></div>
        <div className="garland gr" onClick={petalBurst}><span className="rs"><img src={asset('images/garland-left.webp')} alt="" /></span></div>
        <p className="tap-hint"><span>Tap the flowers</span></p><div className="scroll-cue"><i /></div>
      </section>

      <section className="sec inv" id="invitation">
        <Reveal className="band"><img src={asset('images/garland-band.webp')} alt="" /></Reveal>
        <Reveal className="inv-in">
          <p className="script">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p><p className="label">{previewDetails.groomFamily}</p>
          <p className="body">request the pleasure of your company<br />at the wedding of their son</p><p className="nm">{previewDetails.groom}</p><p className="body">&amp;</p><p className="nm">{previewDetails.bride}</p>
          <p className="body">daughter of<br />{previewDetails.brideFamily}</p><p className="body">Your presence and prayers would make<br />our celebration complete.</p>{previewDetails.story ? <p className="body">{previewDetails.story}</p> : null}
        </Reveal>
        <Reveal className="swag"><img src={asset('images/garland-band.webp')} alt="" /></Reveal>
      </section>

      <section className="sec family-sec" id="families" aria-labelledby="families-title">
        <Reveal><p className="eyebrow">WITH THE BLESSINGS OF</p><h2 className="h2" id="families-title">Our Families</h2><Divider /><p className="family-intro">Two families, one joyful celebration</p></Reveal>
        <div className="family-grid">
          {previewFamilies.map((family, index) => <Reveal className="family-card" delay={index * .12} key={family.side}>
            <Ornament className="family-flower" src="flower.webp" />
            <p className="family-side">{family.side}</p><h3>{family.name}</h3><Divider /><p className="family-parents">{family.parents}</p>
          </Reveal>)}
        </div>
        <Ornament className="family-corner family-left" src="sprig.webp" /><Ornament className="family-corner family-right" src="sprig.webp" />
      </section>

      <section className="sec frame" id="save-date">
        <Reveal><p className="eyebrow">THE MOST SPECIAL DAY</p><h2 className="h2">Save the Date</h2><Divider /><p className="p">Scratch the card to reveal the date</p></Reveal>
        <Reveal className="scard-wrap"><ScratchCard onReveal={petalBurst} couple={couple} date={previewDetails.date} time={previewDetails.time} venue={previewDetails.venue} /></Reveal>
        <Reveal className="btns"><CalendarButton event={previewEvents[1]} couple={couple} /></Reveal>
        <Ornament className="corner tr" src="flower.webp" /><Ornament className="corner bl lean" src="sprig.webp" />
      </section>

      <section className="sec frame" id="countdown">
        <Reveal className="countdown-heading"><p className="eyebrow">UNTIL WE SAY QUBOOL HAI</p><h2 className="h2">Counting the days</h2><Divider /></Reveal>
        <Reveal className="cd">{countdown.map((value, i) => <div key={i}><b>{String(value).padStart(2, '0')}</b><span>{['Days', 'Hours', 'Minutes', 'Seconds'][i]}</span></div>)}</Reveal>
        <Ornament className="countdown-flower countdown-left" src="flower.webp" /><Ornament className="countdown-flower countdown-right" src="flower.webp" />
      </section>

      <section className="sec evsec" id="celebrations">
        <Reveal className="evband"></Reveal>
        <div className="arch-wrap"><Reveal className="awning" /><Reveal className="arch"><p className="eyebrow">JOIN US FOR</p><h2 className="h2">The Celebrations</h2><Divider /></Reveal><Ornament className="crown" src="flower.webp" /></div>
        {previewEvents.map((event, index) => <CelebrationCard key={event.title} event={event} index={index} onPetal={petalBurst} couple={couple} />)}
        <Ornament className="evsprig el" src="sprig.webp" />
      </section>

      <section className="sec frame" id="rsvp">
        <Reveal><p className="eyebrow">{previewDetails.replyBy ? `KINDLY RESPOND BY ${previewDetails.replyBy}` : 'KINDLY RESPOND'}</p><h2 className="h2">Will you join us?</h2><Divider /></Reveal>
        {rsvpSent ? <div className="thanks">{rsvpLocalOnly ? 'Thank you. Your response has been saved on this device.' : 'Thank you. Your RSVP has been received.'}</div> : <form className="form" onSubmit={submitRsvp}>
          <p className="form-intro">Please reply for each guest in your invitation.</p>
          <Reveal className="fld"><label htmlFor="rName">Your full name</label><input id="rName" name="name" type="text" autoComplete="name" placeholder="Name on your invitation" required /></Reveal>
          <Reveal className="fld"><label htmlFor="rContact">Email or phone <span className="optional">(optional)</span></label><input id="rContact" name="contact" type="text" autoComplete="email" placeholder="How we can reach you" /></Reveal>
          <Reveal className="fld"><span className="lbl">Can you join us?</span><div className="choice"><label><input type="radio" name="attendance" value="yes" required onChange={() => setAttendanceChoice('yes')} /> Happily, we’ll be there</label><label><input type="radio" name="attendance" value="no" onChange={() => setAttendanceChoice('no')} /> Sorry, we can’t make it</label></div></Reveal>
          {attendanceChoice === 'yes' && <Reveal className="fld"><label htmlFor="rGuests">Number attending <span className="optional">(including you)</span></label><select id="rGuests" name="guestCount" defaultValue="1" required><option value="1">1 guest</option><option value="2">2 guests</option><option value="3">3 guests</option><option value="4">4 guests</option><option value="5">5 guests</option><option value="6">6 guests</option></select></Reveal>}
          {attendanceChoice === 'yes' && <Reveal className="fld"><span className="lbl">Which celebrations will you attend?</span><div className="choice event-choice">{events.map((item) => <label key={item.title}><input type="checkbox" name="events" value={item.title} /> {item.title}</label>)}</div></Reveal>}
          <Reveal className="fld"><label htmlFor="rNote">Dietary needs or a note <span className="optional">(optional)</span></label><textarea id="rNote" name="note" placeholder="Let us know how we can make your visit comfortable" /></Reveal>
          {rsvpError && <p className="err" style={{ display: 'block' }}>{rsvpError}</p>}<button type="submit" className="btn solid">Send RSVP</button>
        </form>}
        <Ornament className="corner tr" src="flower.webp" /><Ornament className="corner bl lean" src="sprig.webp" />
      </section>

      <section className="sec closing">
        <Reveal className="swag2"><img src={asset('images/garland-band.webp')} alt="" /></Reveal>
        <Reveal><p className="dua">بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ</p><p className="line">We look forward to celebrating with you</p><p className="cn">{previewDetails.groom} &amp; {previewDetails.bride}</p></Reveal>
      </section>
    </main>

    {musicEnabled && <button type="button" className={`music ${playing ? 'playing' : ''}`} id="musicBtn" aria-label={playing ? 'Pause background music' : 'Play background music'} onClick={toggleMusic}><span aria-hidden="true">{playing ? '♫' : '♪'}</span></button>}
    <audio ref={musicRef} id="music" src={asset('audio/music.mp3')} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    {musicNotice && <div className="qq-note" aria-live="polite">{musicNotice}</div>}
  </>;
}
