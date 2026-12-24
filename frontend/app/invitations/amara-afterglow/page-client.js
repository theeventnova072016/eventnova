'use client';
import { useGeneratedInvitation } from '../use-generated-invitation';

import { useState } from 'react';
import './style.css';
import './flow.css';

const photo = 'https://img.magnific.com/free-photo/young-beautiful-woman-with-curly-hair-holiday-cap-holding-air-balloons-birthday-gift-smiling-with-happy-face-standing-light-wall_141793-56903.jpg?ga=GA1.1.2021805393.1796076272&semt=ais_hybrid&w=740&q=80';

function addCalendarEvent() {
  const calendar = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EventNova//Birthday//EN',
    'BEGIN:VEVENT', 'UID:amara-afterglow-20270508@wedstemplates.local',
    'DTSTAMP:20261214T000000Z', 'DTSTART:20270508T193000', 'DTEND:20270508T230000',
    'SUMMARY:Amara’s Birthday Dinner', 'LOCATION:The Glasshouse\\, 24 Garden Avenue',
    'DESCRIPTION:Dinner at eight, cake at ten. Dress code: something you can dance in.',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const file = new Blob([calendar], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'amara-birthday-dinner.ics';
  link.click();
  URL.revokeObjectURL(url);
}

export default function AmaraAfterglowInvitation() {
  const personal = useGeneratedInvitation();
  const celebrant = personal?.celebrantFullName || personal?.celebrant || personal?.bride || personal?.groom || 'Amara';

  const [inviteOpened, setInviteOpened] = useState(false);
  const [response, setResponse] = useState('yes');
  const [submitted, setSubmitted] = useState(false);
  const [wishName, setWishName] = useState('');
  const [wishText, setWishText] = useState('');
  const [wishes, setWishes] = useState([
    { name: 'Lena', message: 'Here’s to thirty years of you making every room brighter.' },
    { name: 'Sofia', message: 'Save me a seat near the cake. Love you always!' },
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
    <main className="amara-invite">
      <section className={`amara-opening ${inviteOpened ? 'is-open' : ''}`} aria-label="Open Amara’s birthday invitation" aria-hidden={inviteOpened}>
        <div className="amara-opening-frame">
          <p className="amara-kicker">LENA & FRIENDS INVITE YOU</p>
          <span className="amara-opening-seal" aria-hidden="true">A</span>
          <h1>{celebrant}<br /><i>turns thirty</i></h1>
          <p className="amara-opening-date">SATURDAY · 08 MAY 2027</p>
          <button type="button" onClick={() => setInviteOpened(true)} tabIndex={inviteOpened ? -1 : 0}>Open invitation <span aria-hidden="true">↓</span></button>
          <small>MADE WITH LOVE, FOR YOU</small>
        </div>
      </section>
      <header className="amara-topbar">
        <a href="/#invitation-templates" className="amara-wordmark" aria-label="EventNova home"><span>A</span> EventNova</a>
        <p>LENA & FRIENDS <i>invite you to celebrate</i></p>
      </header>

      <section className="amara-hero" aria-labelledby="amara-title">
        <div className="amara-hero-copy">
          <p className="amara-kicker">A NIGHT FOR THE STORYBOOKS</p>
          <p className="amara-age"><span>30</span><i>and just getting started</i></p>
          <h1 id="amara-title">{celebrant}</h1>
          <p className="amara-turning">is turning thirty</p>
          <div className="amara-date-line"><span>08</span><span>MAY</span><span>2027</span><b>·</b><span>SATURDAY</span></div>
          <a className="amara-primary" href="#dinner-details">Come to the table <span aria-hidden="true">↓</span></a>
        </div>
        <figure className="amara-portrait">
          <img src={photo} alt="Birthday celebrant in a party hat with a gift and pink balloons" />
          <figcaption>For my favorite people, always.</figcaption>
          <span className="amara-photo-stamp">A LITTLE<br />OLDER, A LOT<br />MORE GRATEFUL</span>
        </figure>
        <span className="amara-side-note" aria-hidden="true">AN EVENING TO REMEMBER</span>
      </section>

      <section className="amara-note">
        <p className="amara-kicker">A NOTE FROM AMARA</p>
        <h2>Thirty feels better<br />with you around.</h2>
        <p>Come hungry, stay late, and bring the stories we’ll still be telling at forty. I’ve saved a seat for you at the candlelit table.</p>
        <span className="amara-signature">With love, Amara</span>
      </section>

      <section className="amara-details" id="dinner-details" aria-labelledby="amara-dinner-title">
        <div className="amara-detail-image" role="img" aria-label="A candlelit dinner table ready for a birthday celebration"><span>AN EVENING<br />AROUND THE TABLE</span></div>
        <article className="amara-event-card">
          <div className="amara-event-heading">
            <div className="amara-date-badge"><span>SAT</span><strong>08</strong><span>MAY</span></div>
            <div><p className="amara-kicker">THE CELEBRATION</p><h2 id="amara-dinner-title">Birthday Dinner</h2></div>
          </div>
          <dl className="amara-facts">
            <div><dt>WHEN</dt><dd>Saturday, May 8, 2027 <span>7:30 PM · dinner at eight, cake at ten</span></dd></div>
            <div><dt>WHERE</dt><dd>The Glasshouse <span>24 Garden Avenue</span></dd></div>
            <div><dt>WEAR</dt><dd>Something you can dance in <span>Black · gold · or your favorite white</span></dd></div>
          </dl>
          <div className="amara-event-actions">
            <a href="https://maps.google.com/?q=The+Glasshouse+24+Garden+Avenue" target="_blank" rel="noreferrer">Get directions <span aria-hidden="true">↗</span></a>
            <button type="button" onClick={addCalendarEvent}>Add to calendar <span aria-hidden="true">＋</span></button>
          </div>
        </article>
      </section>

      <section className="amara-schedule" aria-labelledby="amara-schedule-title">
        <p className="amara-kicker">A LOOSE PLAN</p>
        <h2 id="amara-schedule-title">No rush. Just good company.</h2>
        <div className="amara-schedule-list">
          <p><time>7:30</time><span><b>Arrive & raise a glass</b><small>Something sparkling, something delicious</small></span></p>
          <p><time>8:00</time><span><b>Gather around the table</b><small>A long dinner with all my favorite people</small></span></p>
          <p><time>10:00</time><span><b>Cake, candles & one more song</b><small>Make a wish before we dance</small></span></p>
        </div>
      </section>

      <section className="amara-wishes" aria-labelledby="amara-wishes-title">
        <div className="amara-wishes-heading"><p className="amara-kicker">A LITTLE LOVE TO KEEP</p><h2 id="amara-wishes-title">Birthday wishes<br /><i>for Amara</i></h2><p>Leave a note for the next chapter. Your wish will join the keepsake wall.</p></div>
        <div className="amara-wish-board">
          <div className="amara-wish-cards" aria-live="polite">{wishes.map((wish, index) => <article className="amara-wish-card" key={`${wish.name}-${index}`}><span aria-hidden="true">✳</span><p>“{wish.message}”</p><small>— {wish.name}</small></article>)}</div>
          <form className="amara-wish-form" onSubmit={submitWish}>
            <label htmlFor="amara-wish-name">YOUR NAME</label><input id="amara-wish-name" value={wishName} onChange={(event) => setWishName(event.target.value)} placeholder="Who’s sending this?" required />
            <label htmlFor="amara-wish-message">A BIRTHDAY WISH</label><textarea id="amara-wish-message" value={wishText} onChange={(event) => setWishText(event.target.value)} placeholder="Write a little something for Amara…" rows={3} required />
            <button type="submit">Pin your wish <span aria-hidden="true">✳</span></button>
          </form>
        </div>
      </section>

      <section className="amara-rsvp" id="amara-rsvp" aria-labelledby="amara-rsvp-title">
        <div><p className="amara-kicker">SAVE YOUR SEAT</p><h2 id="amara-rsvp-title">Will you be there?</h2><p>A quick reply helps Lena set the table.</p></div>
        {submitted ? (
          <div className="amara-thanks" role="status"><span>✳</span><h3>{response === 'yes' ? 'There’s a seat with your name on it.' : 'We’ll miss you at the table.'}</h3><p>Thanks for letting Lena know.</p></div>
        ) : (
          <form onSubmit={submitRsvp}>
            <label className="amara-label" htmlFor="amara-guest-name">YOUR NAME</label>
            <input id="amara-guest-name" name="guest" placeholder="First and last name" required />
            <div className="amara-response-options" role="group" aria-label="Your response">
              <button type="button" className={response === 'yes' ? 'selected' : ''} aria-pressed={response === 'yes'} onClick={() => setResponse('yes')}>Yes, save me a seat</button>
              <button type="button" className={response === 'no' ? 'selected' : ''} aria-pressed={response === 'no'} onClick={() => setResponse('no')}>I can’t make it</button>
            </div>
            <button type="submit" className="amara-primary">Send my reply <span aria-hidden="true">→</span></button>
          </form>
        )}
      </section>

      <footer className="amara-footer"><span>AMARA · THIRTY</span><p>It won’t be the same without you.</p><a href="tel:+12025550123">Questions? Call Lena</a></footer>
    </main>
  );
}
