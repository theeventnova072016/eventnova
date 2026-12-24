'use client';
import { useGeneratedInvitation } from '../use-generated-invitation';

import { useState } from 'react';
import './style.css';
import './flow.css';

const rooftopPhoto = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85';

function addNadiaCalendarEvent() {
  const calendar = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EventNova//Birthday//EN',
    'BEGIN:VEVENT', 'UID:nadia-after-dark-20271016@wedstemplates.local',
    'DTSTAMP:20261214T000000Z', 'DTSTART:20271016T200000', 'DTEND:20271017T010000',
    'SUMMARY:Nadia After Dark — Birthday Rooftop', 'LOCATION:The Atlas Rooftop\\, Karachi',
    'DESCRIPTION:Dinner at eight, cake at ten, dancing until late. Dress code: midnight with a little sparkle.',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const file = new Blob([calendar], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'nadia-after-dark.ics';
  link.click();
  URL.revokeObjectURL(url);
}

export default function NadiaAfterDarkInvitation() {
  const personal = useGeneratedInvitation();
  const celebrant = personal?.celebrantFullName || personal?.celebrant || personal?.bride || personal?.groom || 'Nadia';

  const [inviteOpened, setInviteOpened] = useState(false);
  const [response, setResponse] = useState('yes');
  const [submitted, setSubmitted] = useState(false);
  const [wishName, setWishName] = useState('');
  const [wishText, setWishText] = useState('');
  const [wishes, setWishes] = useState([
    { name: 'Lena', message: 'May this next trip around the sun be your brightest yet.' },
    { name: 'Maya', message: 'Here for every song, every story, and all the cake.' },
  ]);

  function submitRsvp(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  function submitWish(event) {
    event.preventDefault();
    const message = wishText.trim();
    const author = wishName.trim();
    if (!message || !author) return;
    setWishes((current) => [{ name: author, message }, ...current]);
    setWishText('');
  }

  return (
    <main className="nadia-invite">
      <section className={`nadia-opening ${inviteOpened ? 'is-open' : ''}`} aria-label="Open Nadia’s birthday invitation" aria-hidden={inviteOpened}>
        <div className="nadia-opening-card">
          <p className="nadia-kicker"><span /> A NIGHT TO CELEBRATE <span /></p>
          <span className="nadia-opening-orbit" aria-hidden="true"><i>NA</i></span>
          <p className="nadia-opening-label">YOU’RE ON THE LIST FOR</p>
          <h1>{celebrant}<br /><em>after dark</em></h1>
          <p className="nadia-opening-date">SATURDAY · 16 OCTOBER 2027 · KARACHI</p>
          <button type="button" onClick={() => setInviteOpened(true)} tabIndex={inviteOpened ? -1 : 0}>Open invitation <span aria-hidden="true">↗</span></button>
          <small>DINNER · CAKE · DANCING</small>
        </div>
      </section>
      <header className="nadia-topbar">
        <a href="/#invitation-templates" className="nadia-mark" aria-label="EventNova home"><span>NA</span> NIGHT ARCHIVE</a>
        <span className="nadia-top-date">KARACHI · 16 OCT 2027</span>
        <a className="nadia-rsvp-link" href="#nadia-rsvp">RSVP <b aria-hidden="true">↗</b></a>
      </header>

      <section className="nadia-hero" aria-labelledby="nadia-title">
        <div className="nadia-hero-glow" aria-hidden="true" />
        <div className="nadia-hero-copy">
          <p className="nadia-kicker"><span /> A BIRTHDAY AFTER HOURS <span /></p>
          <p className="nadia-pretitle">THE NIGHT BELONGS TO</p>
          <h1 id="nadia-title">{celebrant}<br /><i>after dark</i></h1>
          <p className="nadia-hero-note">One more candle. One more song.<br />All of us under one sky.</p>
          <a href="#the-night" className="nadia-hero-cta">EXPLORE THE NIGHT <span aria-hidden="true">↓</span></a>
        </div>
        <figure className="nadia-hero-photo"><img src={rooftopPhoto} alt="Rooftop party lights glowing over a birthday crowd" /><figcaption>THIRTY. FEARLESS. FULL OF LIGHT.</figcaption></figure>
        <div className="nadia-hero-date" aria-label="Saturday, October 16, 2027"><strong>16</strong><span>OCT<br />2027</span></div>
        <span className="nadia-vertical-label" aria-hidden="true">SAVE THE NIGHT · 08:00 PM</span>
      </section>

      <section className="nadia-manifesto">
        <p className="nadia-kicker">THIRTY, IN HER OWN WORDS</p>
        <h2>“I want the kind of night<br />we talk about <em>forever.</em>”</h2>
        <p>Come for dinner. Stay for the cake. Let the city lights do the rest.</p>
      </section>

      <section className="nadia-event" id="the-night" aria-labelledby="nadia-event-title">
        <div className="nadia-event-top"><p className="nadia-kicker">THE PLAN</p><span>01 — 03</span></div>
        <h2 id="nadia-event-title">The night,<br /><em>in three acts.</em></h2>
        <div className="nadia-itinerary">
          <article><span>08:00 PM</span><h3>First round, first stories</h3><p>Arrive as you are. The first toast is on us.</p></article>
          <article><span>09:00 PM</span><h3>Dinner above the city</h3><p>A rooftop table, a menu made for sharing.</p></article>
          <article><span>10:30 PM</span><h3>Candles, then dancing</h3><p>Save room for cake and one last song.</p></article>
        </div>
      </section>

      <section className="nadia-place" aria-label="Event details">
        <div className="nadia-place-copy">
          <p className="nadia-kicker">KARACHI · SATURDAY, 16 OCTOBER</p>
          <h2>The Atlas<br /><em>Rooftop</em></h2>
          <p>44 Clifton Boulevard<br />Karachi, Pakistan</p>
          <div className="nadia-dress"><span>THE DRESS CODE</span><b>Midnight, with a little sparkle</b><small>Black · silver · your brightest detail</small></div>
          <div className="nadia-actions"><a href="https://maps.google.com/?q=The+Atlas+Rooftop+Karachi" target="_blank" rel="noreferrer">GET DIRECTIONS <span aria-hidden="true">↗</span></a><button type="button" onClick={addNadiaCalendarEvent}>SAVE TO CALENDAR <span aria-hidden="true">＋</span></button></div>
        </div>
        <div className="nadia-place-art" aria-hidden="true"><span className="nadia-moon" /><span className="nadia-roofline" /><span className="nadia-city-label">THE CITY LOOKS BETTER FROM UP HERE</span></div>
      </section>

      <section className="nadia-wishes" aria-labelledby="nadia-wishes-title">
        <div className="nadia-wishes-heading"><p className="nadia-kicker">WORDS FOR THE NEXT CHAPTER</p><h2 id="nadia-wishes-title">Birthday wishes<br /><em>under the stars</em></h2><p>Leave Nadia a note to read when the candles are out and the music slows.</p></div>
        <div className="nadia-wish-board">
          <div className="nadia-wish-cards" aria-live="polite">{wishes.map((wish, index) => <article className="nadia-wish-card" key={`${wish.name}-${index}`}><span aria-hidden="true">✦</span><p>“{wish.message}”</p><small>— {wish.name}</small></article>)}</div>
          <form className="nadia-wish-form" onSubmit={submitWish}>
            <label htmlFor="nadia-wish-name">YOUR NAME</label><input id="nadia-wish-name" value={wishName} onChange={(event) => setWishName(event.target.value)} placeholder="Who’s sending this?" required />
            <label htmlFor="nadia-wish-message">A WISH FOR NADIA</label><textarea id="nadia-wish-message" value={wishText} onChange={(event) => setWishText(event.target.value)} placeholder="Leave a bright little note…" rows={3} required />
            <button type="submit">Add to the wish wall <span aria-hidden="true">✦</span></button>
          </form>
        </div>
      </section>

      <section className="nadia-rsvp" id="nadia-rsvp" aria-labelledby="nadia-rsvp-title">
        <p className="nadia-kicker">YOUR NAME IS ON THE LIST</p>
        <h2 id="nadia-rsvp-title">Are you in?</h2>
        <p className="nadia-rsvp-sub">Let us save you a place above the city.</p>
        {submitted ? (
          <div className="nadia-thanks" role="status"><span>✦</span><h3>{response === 'yes' ? 'We’ll see you under the stars.' : 'We’ll save you a slice for next time.'}</h3><p>Your reply has been noted.</p></div>
        ) : (
          <form onSubmit={submitRsvp}>
            <label htmlFor="nadia-guest-name">YOUR NAME</label>
            <input id="nadia-guest-name" name="guest" placeholder="Type your name" required />
            <div className="nadia-response" role="group" aria-label="Your response">
              <button type="button" className={response === 'yes' ? 'selected' : ''} aria-pressed={response === 'yes'} onClick={() => setResponse('yes')}>I’LL BE THERE</button>
              <button type="button" className={response === 'no' ? 'selected' : ''} aria-pressed={response === 'no'} onClick={() => setResponse('no')}>CAN’T MAKE IT</button>
            </div>
            <button type="submit" className="nadia-submit">SEND YOUR REPLY <span aria-hidden="true">→</span></button>
          </form>
        )}
      </section>

      <footer className="nadia-footer"><span>NA / 30</span><p>Here’s to the next bright thing.</p><a href="mailto:lena@example.com">Need anything? Write to Lena</a></footer>
    </main>
  );
}
