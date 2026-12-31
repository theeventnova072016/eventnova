'use client';
import { useAutoPauseAudio } from '@/lib/use-auto-pause-audio';
import { useGeneratedInvitation, invitationTarget } from '../use-generated-invitation';

import { asset } from './asset-map';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import './assets/css/banafsha.css';
import './wisteria-redesign.css';

const A = '/invitations/wisteria-engagement/assets';
const dateAt = new Date('2027-11-06T12:00:00+05:00').getTime();
const HOLD_MS = 1500; // press-and-hold duration that opens the gate
const GATE_EXIT_MS = 1450; // is-gone cross-dissolve before the gate unmounts
// ?customize=1 personalization preview: read once from the URL on the
// client (server snapshot false, so hydration matches the gated markup).
const subscribeNever = () => () => {};
const isCustomizePreview = () => new URLSearchParams(window.location.search).get('customize') === '1';
const isCustomizePreviewServer = () => false;

function ScratchDate(){
  const canvas=useRef(null),drawing=useRef(false),moves=useRef(0);const[done,setDone]=useState(false);
  useEffect(()=>{const el=canvas.current;if(!el)return;const paint=()=>{const r=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);el.width=Math.max(1,Math.round(r.width*dpr));el.height=Math.max(1,Math.round(r.height*dpr));const ctx=el.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);const g=ctx.createLinearGradient(0,0,r.width,r.height);g.addColorStop(0,'#82709a');g.addColorStop(.5,'#c8b5d3');g.addColorStop(1,'#756286');ctx.globalCompositeOperation='source-over';ctx.fillStyle=g;ctx.fillRect(0,0,r.width,r.height);ctx.fillStyle='rgba(255,255,255,.58)';ctx.font='600 12px serif';ctx.textAlign='center';ctx.fillText('✧  SCRATCH TO REVEAL  ✧',r.width/2,r.height/2);ctx.globalCompositeOperation='destination-out';moves.current=0};paint();const resize=new ResizeObserver(paint);resize.observe(el);return()=>resize.disconnect()},[]);
  const reveal=()=>setDone(true);const check=()=>{const el=canvas.current;if(!el||done)return;const pixels=el.getContext('2d').getImageData(0,0,el.width,el.height).data;let clear=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]<16)clear++;if(clear/(pixels.length/4)>.2)reveal()};const scratch=e=>{if(!drawing.current||done)return;const r=canvas.current.getBoundingClientRect(),ctx=canvas.current.getContext('2d');ctx.beginPath();ctx.arc(e.clientX-r.left,e.clientY-r.top,34,0,Math.PI*2);ctx.fill();if(++moves.current%4===0)check()};
  return <div className={`wisteria-scratch-card ${done?'is-revealed':''}`}><div className="wisteria-scratch-copy"><span>The Baat Pakki of Zara &amp; Hamza</span><strong>6 November 2027</strong><small>Saturday · 12 PM · The Courtyard</small></div>{!done&&<canvas ref={canvas} role="button" tabIndex={0} aria-label="Scratch to reveal the celebration date. Press Enter to reveal." onPointerDown={e=>{drawing.current=true;e.currentTarget.setPointerCapture(e.pointerId);scratch(e)}} onPointerMove={scratch} onPointerUp={()=>{drawing.current=false;check()}} onPointerCancel={()=>{drawing.current=false;check()}} onKeyDown={e=>e.key==='Enter'&&reveal()}/>} {!done&&<button type="button" onClick={reveal}>Tap to reveal the date</button>}</div>;
}

const RING_PETALS = [
  { dx: '-4.2rem', dy: '-3.4rem', rot: '-120deg', delay: '0s', size: '1.5rem' },
  { dx: '-2.4rem', dy: '-4.6rem', rot: '-60deg', delay: '.06s', size: '1.1rem' },
  { dx: '.4rem', dy: '-5rem', rot: '20deg', delay: '.02s', size: '1.6rem' },
  { dx: '3rem', dy: '-4.2rem', rot: '80deg', delay: '.09s', size: '1.2rem' },
  { dx: '4.6rem', dy: '-2.2rem', rot: '140deg', delay: '.04s', size: '1.5rem' },
  { dx: '4.8rem', dy: '.8rem', rot: '190deg', delay: '.12s', size: '1rem' },
  { dx: '-4.8rem', dy: '-.6rem', rot: '-170deg', delay: '.1s', size: '1.2rem' },
  { dx: '-3.4rem', dy: '2.2rem', rot: '-210deg', delay: '.15s', size: '1rem' },
  { dx: '3.6rem', dy: '2.6rem', rot: '230deg', delay: '.14s', size: '1.3rem' },
  { dx: '.8rem', dy: '3.4rem', rot: '280deg', delay: '.18s', size: '1.1rem' },
];
const RING_SPARKLES = [
  { dx: '-3rem', dy: '-2.6rem', delay: '.03s' }, { dx: '2.2rem', dy: '-3.6rem', delay: '.08s' },
  { dx: '4rem', dy: '-.4rem', delay: '.05s' }, { dx: '-4rem', dy: '1.2rem', delay: '.13s' },
  { dx: '1.6rem', dy: '2.8rem', delay: '.16s' },
];

export default function WisteriaEngagement() {
  const personal = useGeneratedInvitation();
  const customize = useSyncExternalStore(subscribeNever, isCustomizePreview, isCustomizePreviewServer);

  const [open, setOpen] = useState(false); // gate fully gone (unmounted)
  const [leaving, setLeaving] = useState(false); // gate is-gone cross-dissolve
  const [holding, setHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [guest, setGuest] = useState('Dear family and friends');
  const [count, setCount] = useState([0, 0, 0, 0]);
  const [ringState, setRingState] = useState('idle'); // idle | placing | placed
  const ringTimer = useRef(null);
  const [stars] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [dua, setDua] = useState('');
  const [duaSent, setDuaSent] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);
  const audio = useRef(null);
  useAutoPauseAudio(audio);
  const enteredRef = useRef(false);
  const holdFrame = useRef(null);
  const holdSource = useRef(null); // { type: 'pointer', id } | { type: 'key' }
  const exitTimer = useRef(null);
  const awakeTimer = useRef(null);

  const stopHoldFrame = useCallback(() => {
    if (holdFrame.current !== null) window.cancelAnimationFrame(holdFrame.current);
    holdFrame.current = null;
    holdSource.current = null;
    setHolding(false);
  }, []);

  // Early release / leave / cancel: progress snaps back to 0, gate stays shut.
  const cancelHold = useCallback((source) => {
    if (enteredRef.current || !holdSource.current) return;
    if (source && (source.type !== holdSource.current.type || source.id !== holdSource.current.id)) return;
    stopHoldFrame();
    setHoldProgress(0);
  }, [stopHoldFrame]);

  const enter = useCallback(() => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    stopHoldFrame();
    audio.current?.play().then(() => setPlaying(true)).catch(() => {});
    awakeTimer.current = window.setTimeout(() => document.querySelector('#hero')?.classList.add('is-awake'), 250);
    setLeaving(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    exitTimer.current = window.setTimeout(() => setOpen(true), reduced ? 80 : GATE_EXIT_MS);
  }, [stopHoldFrame]);

  const startHold = useCallback((source) => {
    if (enteredRef.current || holdSource.current) return;
    holdSource.current = source;
    setHolding(true);
    const startedAt = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / HOLD_MS);
      setHoldProgress(progress);
      if (progress >= 1) { enter(); return; }
      holdFrame.current = window.requestAnimationFrame(tick);
    };
    holdFrame.current = window.requestAnimationFrame(tick);
  }, [enter]);

  // Personalization preview: gate is not rendered (see below), music is
  // not autoplayed, hero just wakes. generated=1 guests get the gate.
  useEffect(() => {
    if (!customize) return undefined;
    enteredRef.current = true;
    awakeTimer.current = window.setTimeout(() => document.querySelector('#hero')?.classList.add('is-awake'), 250);
    return () => window.clearTimeout(awakeTimer.current);
  }, [customize]);

  useEffect(() => () => {
    if (holdFrame.current !== null) window.cancelAnimationFrame(holdFrame.current);
    window.clearTimeout(exitTimer.current);
    window.clearTimeout(awakeTimer.current);
  }, []);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setGuest(query.get('guest')?.trim() || 'Dear family and friends');
    const tick = () => {
      const left = Math.max(0, invitationTarget(personal, dateAt) - Date.now());
      setCount([Math.floor(left / 86400000), Math.floor(left / 3600000) % 24, Math.floor(left / 60000) % 60, Math.floor(left / 1000) % 60]);
    };
    tick(); const interval = window.setInterval(tick, 1000);
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); } }), { threshold: .12 });
    document.querySelectorAll('.wisteria-root .rv').forEach((el) => observer.observe(el));
    return () => { window.clearInterval(interval); observer.disconnect(); window.clearTimeout(ringTimer.current); };
  }, [personal]);

  const toggleMusic = () => {
    if (!audio.current) return;
    if (audio.current.paused) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    else { audio.current.pause(); setPlaying(false); }
  };
  const placeRing = () => {
    if (ringState !== 'idle') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setRingState('placed'); return; }
    setRingState('placing');
    ringTimer.current = window.setTimeout(() => setRingState('placed'), 1350);
  };
  const resetRing = () => { window.clearTimeout(ringTimer.current); setRingState('idle'); };
  const calendar = () => {
    const blob = new Blob(['BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nDTSTART;TZID=Asia/Karachi:20271106T120000\r\nDTEND;TZID=Asia/Karachi:20271106T160000\r\nSUMMARY:Zara & Hamza Engagement\r\nLOCATION:The Courtyard\r\nEND:VEVENT\r\nEND:VCALENDAR'], { type: 'text/calendar' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'zara-hamza-engagement.ics'; link.click(); URL.revokeObjectURL(link.href);
  };
  const submitDua = (e) => { e.preventDefault(); setDuaSent(true); };
  const submitRsvp = (e) => { e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget)); try { localStorage.setItem('wisteria-engagement-rsvp', JSON.stringify(data)); } catch {} setRsvpSent(true); };

  return <div className="wisteria-root">
    <audio ref={audio} src={asset(`${A}/audio/music.mp3`)} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    {!open && !customize && <div id="gate" className={leaving ? 'is-gone' : undefined} aria-hidden={leaving || undefined}><div className="stage" style={{ background: `#302247 url(${asset(`${A}/img/veil.webp`)}) center/cover` }}>
      <img className="poster" src={asset(`${A}/img/veil.webp`)} alt="Moonlit wisteria courtyard" />
      <video suppressHydrationWarning id="openVideo" src={asset(`${A}/video/opener.mp4`)} poster={asset(`${A}/img/veil.webp`)} muted playsInline preload="metadata" />
      <div className="gate-ui"><div><p className="gate-dear">{guest}</p><p className="gate-eyebrow">You are invited</p><h1 className="gate-names">Zara <span>&amp;</span> Hamza</h1></div><div><button type="button" className={`hold ${holding ? 'is-down' : ''}`} style={{ '--hold-progress': holdProgress }} aria-label="Press and hold for a moment to open the invitation" tabIndex={leaving ? -1 : undefined}
        onPointerDown={(e) => { if (e.button > 0) return; e.preventDefault(); startHold({ type: 'pointer', id: e.pointerId }); }}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(), m = 10; if (e.clientX < r.left - m || e.clientX > r.right + m || e.clientY < r.top - m || e.clientY > r.bottom + m) cancelHold({ type: 'pointer', id: e.pointerId }); }}
        onPointerUp={(e) => cancelHold({ type: 'pointer', id: e.pointerId })}
        onPointerLeave={(e) => cancelHold({ type: 'pointer', id: e.pointerId })}
        onPointerCancel={(e) => cancelHold({ type: 'pointer', id: e.pointerId })}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (!e.repeat) startHold({ type: 'key' }); }}
        onKeyUp={(e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); cancelHold({ type: 'key' }); }}
        onBlur={() => cancelHold()}
      ><svg viewBox="0 0 100 100" aria-hidden="true"><circle className="hold-track" cx="50" cy="50" r="48" pathLength="1" /><circle cx="50" cy="50" r="48" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - holdProgress} /></svg><span className="core" /></button><p className="hold-label">Hold for a moment</p><p className="hold-sub">and make a dua</p></div></div>
      <button type="button" className="skip on" tabIndex={leaving ? -1 : undefined} onClick={() => enter()}>Skip ›</button>
    </div></div>}
    <main className="page" id="app">
      <button className={`music on ${playing ? 'is-playing' : ''}`} type="button" onClick={toggleMusic} aria-label={playing ? 'Pause music' : 'Play music'} />
      <section id="hero" className="has-bg">
        <div className="bg" /><div className="moonglow" /><div className="mist m1" /><div className="mist m2" />
        <div className="hero-text"><p className="hero-dear">{guest}</p><p className="eyebrow">You are invited to the Baat Pakki of</p><h1 className="hero-names"><span className="ink i1">Zara</span> <span className="amp">&amp;</span> <span className="ink i2">Hamza</span></h1><p className="reflect">Zara &amp; Hamza</p><p className="eyebrow">Saturday · 6 November 2027 · The Courtyard</p></div>
      </section>
      <section className="sec rv promise-letter"><p className="eyebrow">With the blessings of our families</p><h2 className="h2">A promise beneath the wisteria</h2><p className="lede">With grateful hearts, Zara Ahmed and Hamza Malik invite you to celebrate their Baat Pakki, surrounded by the people they love.</p><img className="divider" src={asset(`${A}/img/petal-1.webp`)} alt="" /></section>
      <section className="sec family-chapter rv"><p className="eyebrow">A gathering of two families</p><h2 className="h2">One promise, held by many</h2><div className="family-pair"><article><span>With love from</span><strong>Zara’s family</strong></article><i aria-hidden="true">✦</i><article><span>With love from</span><strong>Hamza’s family</strong></article></div><p className="family-note">Together, we look forward to welcoming you beneath the wisteria.</p></section>
      <section className="sec date-chapter rv"><div className="wisteria-date-copy"><p className="eyebrow">A little date to keep</p><h2 className="h2">Save the Date</h2><img src={asset(`${A}/img/petal-1.webp`)} alt=""/><p>Keep this evening close. We would be delighted to celebrate the beginning of our next chapter with you.</p><span className="wisteria-date-caption">A day shared with family, wrapped in love and duas.</span></div><div className="wisteria-date-frame"><div className="wisteria-date-topline"><span>THE BAAT PAKKI OF</span><i>✧</i><span>ZARA · HAMZA</span></div><ScratchDate/><p className="wisteria-scratch-prompt">Scratch gently to reveal your invitation date</p></div></section>
      <section className="sec promise rv"><p className="eyebrow">A little promise</p><h2 className="h2">Place the ring on her hand</h2>
        <div className={`hand is-${ringState}`}>
          <img className="bare" src={asset(`${A}/img/hand-bare.webp`)} alt="A hand awaiting a ring" />
          <img className="ringed" src={asset(`${A}/img/hand-ring.webp`)} alt="" aria-hidden="true" />
          {ringState !== 'idle' && <div className="ring-petals" aria-hidden="true">
            {RING_PETALS.map((petal, i) => <img key={`petal-${i}`} className="ring-petal" src={asset(`${A}/img/petal-1.webp`)} alt="" style={{ '--dx': petal.dx, '--dy': petal.dy, '--rot': petal.rot, '--delay': petal.delay, width: petal.size }} />)}
            {RING_SPARKLES.map((sparkle, i) => <span key={`sparkle-${i}`} className="ring-sparkle" style={{ '--dx': sparkle.dx, '--dy': sparkle.dy, '--delay': sparkle.delay }}>✦</span>)}
          </div>}
          <button type="button" className={`float-ring is-${ringState}`} aria-label="Tap to place the ring on her finger" disabled={ringState !== 'idle'} onClick={placeRing}><img src={asset(`${A}/img/ring-alone.webp`)} alt="" /></button>
        </div>
        <p className="hint-ring">{ringState === 'idle' ? 'Touch the ring to place it on her hand' : ringState === 'placing' ? 'Placing the ring…' : ' '}</p>
        <div aria-live="polite">{ringState === 'placed' && <><p className="promise-done">Mubarak ho! A promise, held close ✦</p><button type="button" className="pill ring-replay" onClick={resetRing}>Replay</button></>}</div>
      </section>
      <section className="sec moon-sec rv"><p className="eyebrow">Until we celebrate together</p><h2 className="h2">Counting every heartbeat</h2><div className="count">{count.map((n, i) => <div key={i}><b>{String(n).padStart(i ? 2 : 1, '0')}</b><span>{['Days','Hours','Minutes','Seconds'][i]}</span></div>)}</div><div className="moonwrap" aria-hidden="true"><svg viewBox="0 0 100 100"><circle className="track" cx="50" cy="50" r="46" /><circle className="prog" cx="50" cy="50" r="46" strokeDasharray="289" strokeDashoffset="120" /></svg><img style={{ position: 'absolute', inset: '14%', width: '72%', height: '72%', objectFit: 'contain', borderRadius: '50%' }} src={asset(`${A}/img/moon.webp`)} alt="" /></div><p className="moon-note">Saturday, 6 November 2027 · 12 PM onwards</p><button type="button" className="pill" onClick={calendar}>Add to calendar</button></section>
      <section className="sec moments rv"><p className="eyebrow">Our story</p><h2 className="h2">Little moments, softly held</h2><div className="duo"><button className="frame a" type="button"><img src={asset(`${A}/img/bangles.webp`)} alt="Bangles chosen for the celebration" /></button><button className="frame b" type="button"><img src={asset(`${A}/img/alcove.webp`)} alt="A quiet courtyard alcove" /></button><img className="bangles" src={asset(`${A}/img/bangles.webp`)} alt="" /></div><p className="quote">A new chapter, beneath a familiar sky.</p></section>
      <section className="sec venue rv"><p className="eyebrow">A moonlit gathering</p><h2 className="venue-name">The Courtyard</h2><p className="venue-when">Saturday · 6 November · 12 PM onwards</p><div className="venue-art"><img src={asset(`${A}/img/venue.webp`)} alt="The courtyard dressed for an evening celebration" /></div><p className="venue-addr">A quiet garden, made warm by family and friends.</p><a className="pill solid" href="https://maps.google.com/?q=The+Courtyard" target="_blank" rel="noreferrer">View the venue</a></section>
      <section className="sec wall rv"><p className="eyebrow">A light for the couple</p><h2 className="h2">Leave a dua by lantern light</h2><div className="sky">{['14%','36%','60%','83%'].map((left,i)=><button key={left} className={`lan ${stars.includes(i+7)?'mine':''}`} style={{left,top:`${18+i%2*26}%`}} onClick={(e)=>{e.currentTarget.classList.toggle('mine')}}><img src={asset(`${A}/img/lantern.webp`)} alt="Light a lantern" /></button>)}</div><form className="dua-form" onSubmit={submitDua}><p className="dua-count">A quiet wish for Zara &amp; Hamza</p><div className="chips">{['Love','Barakah','Joy'].map((x)=><button type="button" key={x} className="chip" onClick={()=>setDua(x)}>{x}</button>)}</div><input className="field" value={dua} maxLength={80} onChange={(e)=>setDua(e.target.value)} placeholder="Write a short dua" /><button className="pill" type="submit">Send your dua</button><p className="dua-msg">{duaSent ? 'Your kind wish is glowing with them.' : ''}</p></form></section>
      <section className="sec rsvp rv"><div className="wisteria-rsvp-intro"><p className="eyebrow">Kindly reply</p><h2 className="h2">Join us in the garden</h2><p className="rsvp-welcome">Your presence would make our celebration brighter. Please share your reply with us.</p><div className="rsvp-event-note"><span>Saturday</span><strong>6 November 2027</strong><span>12 PM onwards · The Courtyard</span></div><img src={asset(`${A}/img/petal-1.webp`)} alt=""/></div><div className="card"><div className="rsvp-card-heading"><span>REPLY WITH LOVE</span><i>✧</i><span>ZARA &amp; HAMZA</span></div>{rsvpSent ? <p className="rsvp-done"><span className="check">✓</span>Thank you for your reply</p> : <form onSubmit={submitRsvp}><label className="l" htmlFor="guestName">Your name</label><input id="guestName" name="name" type="text" required placeholder="Name"/><label className="l" htmlFor="guestReply">Your response</label><select id="guestReply" name="attendance" required defaultValue=""><option value="" disabled>Select a response</option><option>Joyfully accepts</option><option>Regretfully declines</option></select><label className="l" htmlFor="guestNote">A note for the family</label><textarea id="guestNote" name="message" placeholder="Optional message"/><button className="pill solid" type="submit">Send RSVP</button></form>}<div className="contacts"><p className="contact"><b>The family</b><span>For any questions about the day</span></p></div></div></section>
      <section className="night near">
          <div className="stick">
              <div className="layer back" />
              <div className="layer mid"><img src={asset(`${A}/img/night-mid.webp`)} alt="" /></div>
              {/*<div className="layer front"><img src={asset(`${A}/img/night-front.webp`)} alt="" /></div>*/}
              <div className="fade" />
                <div className="close-text"><p className="eyebrow">بَارَكَ اللّٰهُ لَكُمَا</p><button type="button" className="close-names" onClick={(e)=>e.currentTarget.classList.toggle('on')}>Zara &amp; Hamza</button><p className="close-en">May Allah bless you both and join you together in goodness.</p><p className="close-guest">We look forward to celebrating with you.</p><p className="tap-hint">Ameen</p></div></div></section>
    </main>
  </div>;
}
