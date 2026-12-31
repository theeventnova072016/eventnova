'use client';
import { usePauseOnPageHidden } from '@/lib/use-auto-pause-audio';

import { useEffect, useRef, useState } from 'react';
import './events.css';
import './corporate.css';
import './academic.css';

function Countdown({ target }) {
  const [remaining, setRemaining] = useState(null);
  useEffect(() => {
    const update = () => {
      const total = Math.max(0, new Date(target).getTime() - Date.now());
      setRemaining({ days: Math.floor(total / 86400000), hours: Math.floor((total / 3600000) % 24), minutes: Math.floor((total / 60000) % 60), seconds: Math.floor((total / 1000) % 60) });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [target]);
  const values = remaining || { days: '--', hours: '--', minutes: '--', seconds: '--' };
  return <div className="event-countdown" aria-label="Countdown to the event">{Object.entries(values).map(([unit, value]) => <div className="event-count-unit" key={unit}><strong>{String(value).padStart(2, '0')}</strong><span>{unit}</span></div>)}</div>;
}

function Lines({ text }) { return text.split('\n').map((line, index) => <span key={`${line}-${index}`}>{line}</span>); }
function DateStamp({ event }) { return <div className="event-date-stamp"><span>THE DATE</span><strong>{event.date}</strong><small>{event.time}</small></div>; }

function UniversityGallery({ event }) {
  return <section className="academic-gallery" aria-labelledby="academic-gallery-title">
    <header><span className="event-eyebrow">A CLOSER LOOK AT MERIDIAN</span><h2 id="academic-gallery-title">A campus full of possibility.</h2><p>Some places stay with us long after we leave them.</p></header>
    <div className="academic-gallery-grid">{event.gallery.map((item, index) => <figure className={`academic-gallery-card academic-gallery-card-${index + 1}`} key={item.image}><img src={item.image} alt={item.alt} loading="lazy" /><figcaption><span>0{index + 1}</span>{item.caption}</figcaption></figure>)}</div>
  </section>;
}

function ConvocationDayPlan({ event }) {
  return <section className="academic-day-plan" aria-labelledby="academic-day-plan-title">
    <div className="academic-day-plan-heading"><span className="event-eyebrow">SUNDAY · 25 APRIL 2027</span><h2 id="academic-day-plan-title">Convocation<br />day plan.</h2><p>From the first welcome to the final toast, here’s how we’ll celebrate the Class of 2027.</p></div>
    <ol>{event.dayPlan.map((item, index) => <li key={item.time} style={{ '--row-index': index }}><time>{item.time}</time><span className="academic-plan-marker" aria-hidden="true">✳</span><div><h3>{item.title}</h3><p>{item.detail}</p></div></li>)}</ol>
  </section>;
}

function CampusGallery({ event }) {
  return <section className="campus-gallery" aria-labelledby="campus-gallery-title">
    <header><span className="event-eyebrow">THE PEOPLE · THE PLACE · THE NIGHT</span><h2 id="campus-gallery-title">Our kind of campus night.</h2><p>One last time around the quad before the year becomes a story.</p></header>
    <div className="campus-gallery-grid">{event.gallery.map((item, index) => <figure className={`campus-gallery-card campus-gallery-card-${index + 1}`} key={item.image}><img src={item.image} alt={item.alt} loading="lazy" /><figcaption><span>0{index + 1}</span>{item.caption}{item.credit && <a href={item.credit} target="_blank" rel="noreferrer">Photo credit ↗</a>}</figcaption></figure>)}</div>
  </section>;
}

function FestivalGallery({ event }) {
  return <section className="festival-gallery" aria-labelledby="festival-gallery-title">
    <header><span className="event-eyebrow">A FIELD GUIDE TO THE EVENING</span><h2 id="festival-gallery-title">Pick a path.<br /><i>Find your festival.</i></h2><p>There's no one way through the night. Follow whatever catches your ear.</p></header>
    <div className="festival-gallery-grid">{event.gallery.map((item, index) => <figure className={`festival-gallery-card festival-gallery-card-${index + 1}`} key={item.image}><img src={item.image} alt={item.alt} loading="lazy" /><figcaption><span>0{index + 1} / FIELD NOTE</span>{item.caption}</figcaption></figure>)}</div>
  </section>;
}

function CampusMusicControl() {
  const contextRef = useRef(null);
  const timerRef = useRef(null);
  const voicesRef = useRef([]);
  const [playing, setPlaying] = useState(false);
  const stop = () => {
    window.clearInterval(timerRef.current);
    timerRef.current = null;
    voicesRef.current.forEach(({ gain }) => { gain.gain.cancelScheduledValues(contextRef.current?.currentTime || 0); gain.gain.setTargetAtTime(0, contextRef.current?.currentTime || 0, .18); });
    setPlaying(false);
  };
  useEffect(() => () => { window.clearInterval(timerRef.current); contextRef.current?.close(); }, []);
usePauseOnPageHidden(stop);
  const toggle = async () => {
    if (playing) { stop(); return; }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = contextRef.current || new AudioContextClass();
    contextRef.current = context;
    await context.resume();
    if (!voicesRef.current.length) voicesRef.current = [0, 1, 2].map((index) => {
      const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = index === 0 ? 'triangle' : 'sine'; oscillator.frequency.value = 110;
      gain.gain.value = 0; oscillator.connect(gain); gain.connect(context.destination); oscillator.start();
      return { oscillator, gain };
    });
    const notes = [261.63, 329.63, 392, 493.88, 392, 329.63, 293.66, 349.23, 440, 523.25, 440, 349.23];
    let beat = 0;
    const playBeat = () => {
      const now = context.currentTime; const note = notes[beat % notes.length];
      const frequencies = [note, note / 2, note * 1.5];
      voicesRef.current.forEach(({ oscillator, gain }, index) => {
        oscillator.frequency.setTargetAtTime(frequencies[index], now, .035);
        gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(.0001, now);
        gain.gain.exponentialRampToValueAtTime(index === 0 ? .075 : .028, now + .035);
        gain.gain.exponentialRampToValueAtTime(.0001, now + .24);
      });
      beat += 1;
    };
    playBeat(); timerRef.current = window.setInterval(playBeat, 300); setPlaying(true);
  };
  return <button className={`campus-music ${playing ? 'is-playing' : ''}`} type="button" onClick={toggle} aria-pressed={playing} aria-label={playing ? 'Pause campus party music' : 'Play campus party music'}><span className="campus-music-bars" aria-hidden="true"><i /><i /><i /><i /></span><span>{playing ? 'Music on' : 'Play the party mix'}</span><span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span></button>;
}

function EventRsvp({ event }) {
  const [submitted, setSubmitted] = useState(false);
  const [attendance, setAttendance] = useState('');
  const [guestName, setGuestName] = useState('');
  const companyLunch = event.slug === 'lunch-invitation';
  const companyMeeting = event.slug === 'company-annual-meeting';
  const universityConvocation = event.slug === 'university-convocation';
  const campusParty = event.slug === 'college-annual-party';
  const supperParty = event.slug === 'dinner-party';
  const festival = event.slug === 'festival-event';

  function submitRsvp(e) {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    setGuestName(new FormData(e.currentTarget).get('name') || '');
    setSubmitted(true);
  }

  return <section className={`event-rsvp ${companyLunch ? 'event-rsvp-company-lunch' : ''} ${companyMeeting ? 'event-rsvp-company-meeting' : ''} ${universityConvocation ? 'event-rsvp-academic' : ''} ${campusParty ? 'event-rsvp-campus' : ''} ${supperParty ? 'event-rsvp-supper' : ''} ${festival ? 'event-rsvp-festival' : ''}`} id="rsvp" aria-labelledby="event-rsvp-title">
    <div className="event-rsvp-inner">
      <div className="event-rsvp-heading"><span className="event-eyebrow">{companyLunch ? 'TEAM GATHERING · RSVP' : companyMeeting ? 'NORTHSTAR STUDIO · 2027' : universityConvocation ? 'MERIDIAN UNIVERSITY · COMMENCEMENT' : supperParty ? 'SUPPER CLUB · YOUR PLACE AT THE TABLE' : 'KINDLY REPLY'}</span><h2 id="event-rsvp-title">{event.rsvpTitle || (event.mood === 'academic' ? 'Celebrate with us.' : event.mood === 'corporate' ? 'Save your place.' : 'Will you join us?')}</h2><p>{event.rsvpIntro || <>Let us know if you can make it to <strong>{event.title}</strong>.</>}</p><div className="event-rsvp-note"><span>{event.date}</span><i aria-hidden="true">✳</i><span>{event.venue}</span></div></div>
      <div className="event-rsvp-card">
        {companyLunch && <div className="company-lunch-form-intro"><span>01 <i>／</i> YOUR RSVP</span><p>A seat, a plate, and good company. Let us know what to set aside for you.</p></div>}
        {companyMeeting && <div className="company-meeting-form-intro"><span>N</span><div><b>ATTENDEE RESPONSE · 2027</b><p>{event.rsvpFormIntro}</p></div></div>}
        {universityConvocation && <div className="academic-rsvp-form-intro"><span>MU</span><div><b>CLASS OF 2027</b><p>{event.rsvpFormIntro}</p></div></div>}
        {campusParty && <div className="campus-rsvp-form-intro"><span aria-hidden="true">✳</span><div><b>QUAD ACCESS · RSVP 2027</b><p>Count yourself in, tell us who’s coming with you, and we’ll get the night ready.</p></div></div>}
        {festival && <div className="festival-rsvp-form-intro"><span aria-hidden="true">✳</span><div><b>GATE PASS · OPEN STREETS 2027</b><p>Bring your people, tell us what you need, and we’ll have your festival pass ready.</p></div></div>}
        {supperParty && <div className="supper-rsvp-form-intro"><span>SC</span><div><b>TABLE 08 · SATURDAY EVENING</b><p>Tell Nadia &amp; Omar who’s joining the table and what would make dinner lovely for you.</p></div></div>}
        {submitted ? <div className="event-rsvp-success" role="status"><span aria-hidden="true">✳</span><p className="event-eyebrow">THANK YOU FOR REPLYING</p><h3>{attendance === 'yes' ? `We’ll save you a place, ${guestName}.` : `Thank you for letting us know, ${guestName}.`}</h3><p>{attendance === 'yes' ? 'We look forward to celebrating together.' : 'We’ll miss you at the gathering.'}</p><button type="button" onClick={() => setSubmitted(false)}>Edit your reply</button></div> : <form className="event-rsvp-form" onSubmit={submitRsvp}>
          <label><span>{event.rsvpNameLabel || (campusParty ? 'Student name' : 'Your name')}</span><input name="name" type="text" autoComplete="name" required placeholder={companyMeeting || campusParty ? 'First and last name' : 'Full name'} /></label>
          <label><span>{event.rsvpEmailLabel || 'Email address'}</span><input name="email" type="email" autoComplete="email" required placeholder={event.rsvpEmailPlaceholder || (companyLunch ? 'you@company.com' : 'you@example.com')} /></label>
          {universityConvocation && <><label><span>{event.rsvpGuestLabel}</span><input name="graduate" type="text" required placeholder={event.rsvpGuestPlaceholder} /></label><label><span>{event.rsvpRelationshipLabel}</span><select name="relationship" defaultValue="" required><option value="" disabled>Select relationship</option>{event.rsvpRelationshipOptions.map((relationship) => <option key={relationship}>{relationship}</option>)}</select></label></>}
          {campusParty && <label><span>Student year</span><select name="year" defaultValue="" required><option value="" disabled>Select your year</option><option>First year</option><option>Second year</option><option>Third year</option><option>Final year</option><option>Graduate student</option><option>Faculty / staff</option></select></label>}
          <fieldset><legend>{event.rsvpAttendanceQuestion || (supperParty ? 'Can we save you a seat?' : 'Will you be joining us?')}</legend><label className={`event-rsvp-choice ${attendance === 'yes' ? 'is-selected' : ''}`}><input type="radio" name="attendance" value="yes" required checked={attendance === 'yes'} onChange={() => setAttendance('yes')} /><span>{event.rsvpAcceptLabel || 'Joyfully accepts'}</span></label><label className={`event-rsvp-choice ${attendance === 'no' ? 'is-selected' : ''}`}><input type="radio" name="attendance" value="no" checked={attendance === 'no'} onChange={() => setAttendance('no')} /><span>{event.rsvpDeclineLabel || 'Regretfully declines'}</span></label></fieldset>
          {companyLunch || companyMeeting ? <label><span>{event.rsvpTeamLabel}</span><input name="team" type="text" autoComplete="organization-title" placeholder={event.rsvpTeamPlaceholder} /></label> : attendance !== 'no' && <label><span>{supperParty ? 'Seats at your table (including you)' : campusParty ? 'Crew size (including you)' : event.rsvpGuestCountLabel || 'Number of guests'}</span><select name="guests" defaultValue="1"><option value="1">Just me</option>{[2, 3, 4, 5, 6].map((count) => <option value={count} key={count}>{count} {supperParty ? 'seats' : 'people'}</option>)}</select></label>}
          {supperParty && attendance !== 'no' && <label><span>Meal preference</span><select name="mealPreference" defaultValue="no-preference"><option value="no-preference">No preference</option><option value="vegetarian">Vegetarian</option><option value="vegan">Vegan</option><option value="pescatarian">Pescatarian</option></select></label>}
          <label className="event-rsvp-wide"><span>{event.rsvpNoteLabel || 'A note for the hosts'} <small>OPTIONAL</small></span><textarea name="note" rows="3" placeholder={event.rsvpNotePlaceholder || 'Anything you would like us to know?'} /></label>
          <div className="event-rsvp-submit event-rsvp-wide"><p>{event.rsvpSubmitNote || 'Your reply helps the hosts plan the day.'}</p><button type="submit">{event.rsvpSubmitLabel || 'Send my reply'} <span aria-hidden="true">→</span></button></div>
        </form>}
      </div>
    </div>
  </section>;
}

function EventStage({ event }) {
  const picture = <img src={event.image} alt={event.alt} />;
  if (event.mood === 'corporate') return <section className="event-stage event-stage-corporate">
    <div className="corporate-masthead"><div className="corporate-brand-lockup" aria-label={`${event.logo.wordmark} temporary logo`}><span className="corporate-monogram">{event.logo.mark}<i>.</i></span><span>{event.logo.wordmark}</span></div><span>ANNUAL ASSEMBLY <b>／</b> 2027</span></div>
    <div className="corporate-copy"><span className="event-eyebrow">{event.eyebrow}</span><h1><Lines text={event.headline} /></h1><p className="event-intro">{event.intro}</p><a className="corporate-agenda-link" href="#agenda">View the agenda <span aria-hidden="true">↓</span></a></div>
    <div className="corporate-photo">{picture}<span>PEOPLE · PURPOSE · PROGRESS</span><b>01 — THE YEAR TOGETHER</b></div>
    <div className="corporate-eventbar"><div><span>DATE & TIME</span><strong>Thursday, 22 April 2027</strong><small>9:30 AM – 2:00 PM</small></div><div><span>VENUE</span><strong>Northstar HQ</strong><small>The Forum · Level 8</small></div><div className="corporate-count"><span>COUNTING DOWN TO THE ASSEMBLY</span><Countdown target={event.countdownAt} /></div></div>
  </section>;
  if (event.mood === 'academic') return <section className="event-stage event-stage-academic">
    <div className="academic-masthead"><span className="academic-crest"><strong>MU</strong><small>EST. 1898</small></span><span>{event.institution}</span><span>COMMENCEMENT <i>／</i> CLASS OF 2027</span></div>
    <div className="academic-copy"><span className="event-eyebrow">{event.eyebrow}</span><p className="academic-host">{event.host}</p><h1><Lines text={event.headline} /></h1><p className="event-intro">{event.intro}</p><DateStamp event={event} /><Countdown target={event.countdownAt} /><a className="academic-details-link" href="#details">Join us for commencement <span aria-hidden="true">↓</span></a></div>
    <figure className="academic-photo">{picture}<span className="academic-seal"><small>THE</small><b>2027</b><small>GRADUATES</small></span><figcaption>MERIDIAN UNIVERSITY · FOUNDERS HALL</figcaption></figure>
    <div className="academic-footline"><span>ONE MILESTONE</span><b>✳</b><span>A THOUSAND POSSIBILITIES</span></div>
  </section>;
  if (event.mood === 'campus') return <section className="event-stage event-stage-campus" style={{ '--event-hero-image': `url("${event.image}")` }}>
    <div className="campus-topline"><span>MERIDIAN UNIVERSITY <i>✳</i> SPRING ’27</span><span>STUDENT COUNCIL PRESENTS</span></div>
    <div className="campus-poster-copy"><span className="event-eyebrow">{event.eyebrow}</span><p className="event-host-line">{event.host} invites you to</p><h1><Lines text={event.headline} /></h1><p className="event-intro">{event.intro}</p><div className="campus-hero-meta"><DateStamp event={event} /><div><span className="campus-meta-label">DOORS OPEN IN</span><Countdown target={event.countdownAt} /></div></div><a href="#rsvp" className="campus-hero-cta">Save your spot <span aria-hidden="true">↗</span></a></div>
    <div className="campus-poster-sticker" aria-hidden="true"><span>END OF YEAR</span><b>’27</b><span>QUAD PARTY</span></div><span className="campus-side-note">DANCE · MEET · MAKE A NIGHT OF IT</span>
  </section>;
  if (event.mood === 'supper') return <section className="event-stage event-stage-supper">
    <div className="supper-masthead"><span className="supper-monogram">SC</span><span>THE SUPPER CLUB <i>／</i> NO. 08</span><span>AN EVENING BY NADIA &amp; OMAR</span></div>
    <div className="supper-copy"><span className="event-eyebrow">{event.eyebrow} · YOU’RE INVITED</span><p className="event-host-line">{event.host} warmly invite you to dinner</p><h1><Lines text={event.headline} /></h1><p className="event-intro">{event.intro}</p><div className="supper-hero-meta"><DateStamp event={event} /><div><span className="supper-count-label">UNTIL THE FIRST POUR</span><Countdown target={event.countdownAt} /></div></div><a className="supper-save-seat" href="#rsvp">Reserve your place <span aria-hidden="true">↗</span></a></div>
    <figure className="supper-photo">{picture}<span className="supper-photo-label">A TABLE FOR GOOD COMPANY</span><figcaption><span>NO. 08</span> Come hungry. Leave a little later.</figcaption></figure>
    <div className="supper-hero-seal" aria-hidden="true"><span>ONE EVENING</span><b>08</b><span>AT THE TABLE</span></div>
  </section>;
  if (event.mood === 'festival') return <section className="festival-stage" style={{ '--festival-image': `url("${event.image}")` }}>
    <div className="festival-stage-glow" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="festival-topline"><span><b>✳</b> OPEN STREETS COLLECTIVE</span><span>RIVERSIDE COMMONS · 2027</span></div>
    <div className="festival-poster-copy"><span className="festival-edition">THE SUMMER GATHERING <i>／</i> VOL. 01</span><p className="festival-host">{event.host} invites you out</p><h1><Lines text={event.headline} /></h1><p className="festival-intro">{event.intro}</p><div className="festival-meta"><DateStamp event={event} /><div><span>GATES OPEN IN</span><Countdown target={event.countdownAt} /></div></div><a href="#festival-program" className="festival-cta">Explore the evening <span aria-hidden="true">↓</span></a></div>
    <figure className="festival-hero-photo">{picture}<figcaption>LIVE LOUD · EAT WELL · STAY CURIOUS</figcaption></figure>
    <div className="festival-stamp" aria-hidden="true"><span>ONE NIGHT</span><b>05</b><span>JUNE ’27</span></div>
    <div className="festival-ticker" aria-hidden="true"><div>LIVE MUSIC <b>✳</b> STREET FOOD <b>✳</b> MAKERS MARKET <b>✳</b> RIVERSIDE NIGHTS <b>✳</b> LIVE MUSIC <b>✳</b> STREET FOOD <b>✳</b></div></div>
  </section>;
  return <section className="event-stage event-stage-sunlit">
    <div className="sunlit-copy"><span className="event-eyebrow">{event.eyebrow}</span><p className="event-host-line">{event.host} saved you a seat</p><h1><Lines text={event.headline} /></h1><p className="event-intro">{event.intro}</p><DateStamp event={event} /><Countdown target={event.countdownAt} /></div>
    <figure className="sunlit-photo">{picture}<figcaption>GOOD FOOD · GOOD COMPANY</figcaption></figure><span className="sunlit-flower" aria-hidden="true">✳</span>
  </section>;
}

function DinnerEnvelope({ opening, onOpen }) {
  return <section className={`dinner-envelope-gate ${opening ? 'is-opening' : ''}`} aria-label="Dinner invitation envelope">
    <div className="dinner-envelope-scene">
      <div className="dinner-envelope-header"><span>THE SUPPER CLUB</span><i aria-hidden="true">✳</i><span>NADIA &amp; OMAR · 8 MAY</span></div>
      <div className="dinner-envelope-card">
        <p className="dinner-envelope-kicker">A NOTE FOR YOU</p>
        <h1>An evening<br /><em>at our table.</em></h1>
        <div className="dinner-envelope-wrap" aria-hidden="true">
          <div className="dinner-envelope-letter"><span>YOU’RE INVITED</span><b>Saturday<br />8 May · 7:30</b><small>NO. 14 · THE OLD QUARTER</small></div>
          <div className="dinner-envelope-body" />
          <div className="dinner-envelope-flap" />
          <div className="dinner-envelope-pocket" />
          <div className="dinner-envelope-seal">SC</div>
        </div>
        <p className="dinner-envelope-instruction">A candlelit dinner, good wine, and one seat saved for you.</p>
        <button className="dinner-envelope-open" type="button" onClick={onOpen}>Open your invitation <span aria-hidden="true">↗</span></button>
      </div>
      <p className="dinner-envelope-foot">UNHURRIED EVENINGS · GOOD COMPANY · SOMETHING SWEET</p>
    </div>
  </section>;
}

function FestivalGate({ opening, onOpen }) {
  return <section className={`festival-gate ${opening ? 'is-opening' : ''}`} aria-label="Festival invitation opening">
    <div className="festival-gate-backdrop" />
    <div className="festival-gate-content"><span className="festival-gate-kicker">OPEN STREETS COLLECTIVE PRESENTS</span><h1>A night<br /><i>in lights.</i></h1><p>Saturday · 5 June · Riverside Commons</p><button type="button" onClick={onOpen}><span aria-hidden="true">✳</span> Enter the festival <span aria-hidden="true">↗</span></button><small>LIVE MUSIC · STREET FOOD · MAKERS MARKET</small></div>
    <span className="festival-gate-orbit festival-gate-orbit-a" aria-hidden="true" /><span className="festival-gate-orbit festival-gate-orbit-b" aria-hidden="true" />
  </section>;
}

export default function EventInvitation({ event }) {
  const [previewEvent, setPreviewEvent] = useState(event);
  useEffect(() => {
    const receivePersonalization = (message) => {
      if (message.origin !== window.location.origin || message.data?.type !== 'eventnova:personalize-preview') return;
      const details = message.data.details || {};
      setPreviewEvent((current) => ({ ...current, title: details.eventName || current.title, host: details.host || current.host, date: details.date || current.date, time: details.time || current.time, venue: details.venue || current.venue, note: details.description || current.note }));
    };
    window.addEventListener('message', receivePersonalization);
    if (new URLSearchParams(window.location.search).get('customize') === '1') window.parent.postMessage({ type: 'eventnova:preview-ready' }, window.location.origin);
    return () => window.removeEventListener('message', receivePersonalization);
  }, []);
  event = previewEvent;
  const isDinner = event.slug === 'dinner-party';
  const isFestival = event.slug === 'festival-event';
  const [opened, setOpened] = useState(!isDinner && !isFestival);
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if ((!isDinner && !isFestival) || opened) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isDinner, isFestival, opened]);
  const openInvitation = () => {
    if (opening || opened) return;
    setOpening(true);
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1000;
    window.setTimeout(() => setOpened(true), delay);
  };
  const style = { '--event-accent': event.accent, '--event-accent-2': event.accent2, '--event-paper': event.paper, '--event-ink': event.ink };
  return <div className={`event-invitation event-${event.mood} ${isDinner && !opened ? 'dinner-invitation-locked' : ''}`} style={style}>
    {isDinner && !opened && <DinnerEnvelope opening={opening} onOpen={openInvitation} />}
    {isFestival && !opened && <FestivalGate opening={opening} onOpen={openInvitation} />}
    <main aria-hidden={(isDinner || isFestival) && !opened} inert={(isDinner || isFestival) && !opened}>
      <EventStage event={event} />
      {event.mood === 'campus' && <CampusMusicControl />}
      {event.mood === 'academic' && <section className="academic-quote"><span className="academic-quote-mark" aria-hidden="true">“</span><span className="event-eyebrow">A WORD FOR THE ROAD AHEAD</span><blockquote>{event.quote}</blockquote><p>— {event.quoteBy}</p><span className="academic-quote-rule" /></section>}
      {event.mood === 'academic' && <UniversityGallery event={event} />}
      {event.mood === 'campus' && <CampusGallery event={event} />}
      {event.mood === 'festival' && <FestivalGallery event={event} />}
      <section className={`event-details ${event.mood === 'corporate' ? 'event-details-corporate' : ''} ${event.mood === 'academic' ? 'event-details-academic' : ''} ${event.mood === 'campus' ? 'event-details-campus' : ''} ${event.mood === 'supper' ? 'event-details-supper' : ''} ${event.mood === 'festival' ? 'event-details-festival' : ''}`} id="details"><div className="event-details-heading"><span className="event-eyebrow">{event.mood === 'corporate' ? 'A MORNING FOR WHAT’S NEXT' : event.mood === 'academic' ? 'A DAY TO HONOR THE JOURNEY' : event.mood === 'campus' ? 'YOUR PASS TO CAMPUS AFTER HOURS' : event.mood === 'supper' ? 'A NOTE FOR YOUR EVENING' : event.mood === 'festival' ? 'YOUR FESTIVAL FIELD GUIDE' : 'THE GATHERING'}</span><h2>{event.mood === 'corporate' ? 'Progress is a team effort.' : event.mood === 'academic' ? 'Celebrate the Class of 2027.' : event.mood === 'campus' ? <>We’d love<br />to see you<span className="campus-heading-spark">✳</span></> : event.mood === 'supper' ? <>An evening<br />at the table.</> : event.mood === 'festival' ? <>Meet you<br />under the lights.</> : 'We’d love to see you.'}</h2><p>{event.mood === 'campus' ? 'Meet us beneath the lights for Meridian’s end-of-year party.' : event.mood === 'supper' ? 'A candlelit dinner, a few good bottles, and the people who make a long evening fly by.' : event.mood === 'festival' ? 'Make your way to Riverside Commons for a night of music, makers, food, and open-air discoveries.' : event.note}</p></div>
        <div className={`event-detail-grid ${event.mood === 'campus' ? 'campus-pass-grid' : ''}`}>
          <article>{event.mood === 'campus' && <span className="campus-pass-number">01 <i>／</i> ADMIT ONE</span>}<span>{event.mood === 'campus' ? 'DATE & DOORS' : 'WHEN'}</span><h3>{event.date}</h3><p>{event.time}</p>{event.mood === 'campus' && <b className="campus-pass-stamp">APR <strong>30</strong> ’27</b>}</article>
          <article>{event.mood === 'campus' && <span className="campus-pass-number">02 <i>／</i> FIND YOUR PEOPLE</span>}<span>{event.mood === 'campus' ? 'MEET US AT' : 'WHERE'}</span><h3>{event.venue.split(' · ')[0]}</h3><p>{event.venue.split(' · ').slice(1).join(' · ')}</p>{event.mood === 'campus' && <b className="campus-pass-map" aria-hidden="true">✳</b>}</article>
        </div>
        <a className="event-map-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}`} target="_blank" rel="noreferrer">Find the venue <span aria-hidden="true">↗</span></a>
        <a className="event-rsvp-jump" href="#rsvp">Reply to the invitation <span aria-hidden="true">↓</span></a>
      </section>
      {event.mood === 'corporate' ? <section className="company-agenda" id="agenda"><div className="company-agenda-heading"><span className="event-eyebrow">THE PROGRAM · 22 APRIL 2027</span><h2>A morning built<br />around what’s next.</h2><p>One shared perspective. Four moments to reflect, align and reconnect.</p></div><ol>{event.agenda.map((item, index) => <li key={item.time} style={{ '--row-index': index }}><span className="company-agenda-index">0{index + 1}</span><time>{item.time}</time><div><h3>{item.title}</h3><p>{item.detail}</p></div><span className="company-agenda-track">{item.track}</span></li>)}</ol></section> : event.mood === 'academic' ? <ConvocationDayPlan event={event} /> : event.mood === 'campus' ? <section className="campus-schedule"><div><span className="event-eyebrow">FRIDAY NIGHT · MERIDIAN QUAD</span><h2>From golden hour<br />to last song.</h2><p>Pull up early, find your people, and let the night take its time.</p></div><ol>{event.schedule.map(([time, activity], index) => <li key={time + activity} style={{ '--row-index': index }}><span className="campus-schedule-index">0{index + 1}</span><time>{time}</time><span>{activity}</span></li>)}</ol></section> : event.mood === 'festival' ? <section className="festival-program" id="festival-program"><header><span className="event-eyebrow">RUN OF SHOW · SATURDAY 5 JUNE</span><h2>Follow the sound.</h2><p>A loose plan for a night made to wander.</p></header><ol>{event.schedule.map(([time, activity], index) => <li key={time + activity} style={{ '--festival-index': index }}><span className="festival-program-number">0{index + 1}</span><time>{time}</time><span className="festival-program-spark" aria-hidden="true">✳</span><h3>{activity}</h3></li>)}</ol></section> : event.mood === 'supper' ? <section className="supper-menu" id="menu"><div className="supper-menu-heading"><span className="event-eyebrow">THE EVENING · SATURDAY, 8 MAY</span><h2>A little something<br />for every course.</h2><p>Unhurried plates, good conversation, and plenty of room for dessert.</p><span className="supper-menu-seal" aria-hidden="true">SC</span></div><ol>{event.schedule.map(([time, activity], index) => <li key={time + activity} style={{ '--row-index': index }}><span className="supper-menu-index">0{index + 1}</span><time>{time}</time><span className="supper-menu-rule" aria-hidden="true" /><div><h3>{activity}</h3><p>{index === 0 ? 'A drink and a chance to settle into the evening.' : index === 1 ? 'Seasonal dishes, passed around and enjoyed together.' : 'Something sweet before we call it a night.'}</p></div><span className="supper-menu-star" aria-hidden="true">✳</span></li>)}</ol></section> : <section className="event-schedule"><div><span className="event-eyebrow">ON THE DAY</span><h2>Make room<br />for a little joy.</h2><p>Come for one moment, stay for them all.</p></div><ol>{event.schedule.map(([time, activity], index) => <li key={time + activity} style={{ '--row-index': index }}><time>{time}</time><span>{activity}</span></li>)}</ol></section>}
      <EventRsvp event={event} />
      <section className={`event-closing ${event.mood === 'academic' ? 'event-closing-academic' : ''} ${event.mood === 'supper' ? 'event-closing-supper' : ''} ${event.mood === 'festival' ? 'event-closing-festival' : ''}`}><span className="event-eyebrow">{event.mood === 'academic' ? 'CLASS OF 2027' : event.mood === 'campus' ? 'ONE LAST NIGHT TOGETHER' : event.mood === 'supper' ? 'THE LAST POUR' : event.mood === 'festival' ? 'THE NIGHT IS YOURS' : 'COME AS YOU ARE'}</span><h2>{event.mood === 'academic' ? 'The beginning of everything.' : event.mood === 'campus' ? 'See you after hours.' : event.mood === 'supper' ? 'Stay for one more.' : event.mood === 'festival' ? 'Meet us in the glow.' : 'Make a day of it.'}</h2><p>{event.mood === 'academic' ? 'Celebrate this milestone with us, then raise a glass to all that lies ahead.' : event.mood === 'campus' ? 'Come for the bands, stay until the last song, and leave with one more Meridian story.' : event.mood === 'supper' ? 'A good evening is even better when no one is watching the clock.' : event.mood === 'festival' ? 'One river. A thousand little moments. See you when the lights come on.' : event.note}</p><a href={event.mood === 'supper' || event.mood === 'festival' ? '#rsvp' : '#details'}>{event.mood === 'academic' ? 'Ceremony details' : event.mood === 'campus' ? 'Party details' : event.mood === 'supper' ? 'Save me a seat' : event.mood === 'festival' ? 'Get your pass' : 'See the details'} <span aria-hidden="true">↑</span></a></section>
    </main>
  </div>;
}
