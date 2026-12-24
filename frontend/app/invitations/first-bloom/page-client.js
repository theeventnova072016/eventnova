'use client';
import { useGeneratedInvitation, invitationTarget, invitationDate } from '../use-generated-invitation';

import { useEffect, useState } from 'react';
import './style.css';

const bloomPhoto = 'https://alfred.alboompro.com/crop/width/600/height/400/mode/jpeg/quality/70/url/storage.alboom.ninja/sites/4389/albuns/351636/img_4338.jpg?t=1542847661';
const bloomEventDate = new Date('2027-06-20T10:30:00+05:00');

const starterWishes = [
  { name: 'Dadi & Dada', message: 'May your life bloom with sunshine, kind hearts, and a thousand little joys.' },
  { name: 'Auntie Noor', message: 'You made every day brighter from the very first hello. Happy first birthday, little one!' },
];

export default function FirstBloomInvitation() {
  const personal = useGeneratedInvitation();
  const celebrant = personal?.celebrantFullName || personal?.celebrant || personal?.bride || personal?.groom || 'Mira';

  const [opened, setOpened] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [wishes, setWishes] = useState(starterWishes);
  const [reply, setReply] = useState('yes');
  const [sent, setSent] = useState(false);
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    const update = () => {
      const left = Math.max(0, invitationTarget(personal, bloomEventDate.getTime()) - Date.now());
      setCountdown({ days: Math.floor(left / 86400000), hours: Math.floor((left % 86400000) / 3600000), minutes: Math.floor((left % 3600000) / 60000), seconds: Math.floor((left % 60000) / 1000) });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [personal]);

  function addWish(event) {
    event.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setWishes((current) => [{ name: name.trim(), message: message.trim() }, ...current]);
    setName('');
    setMessage('');
  }

  return <main className="bloom-invite">
    <section className={`bloom-gate ${opened ? 'is-open' : ''}`} aria-label="Open the first birthday invitation" aria-hidden={opened}>
      <div className="bloom-gate-card"><span aria-hidden="true">❀</span><p>A LITTLE GARDEN PARTY FOR YOU</p><h1>Our sweet<br /><i>girl turns one</i></h1><span className="bloom-gate-date">SUNDAY · 20 JUNE 2027</span><button type="button" tabIndex={opened ? -1 : 0} onClick={() => setOpened(true)}>Open your invitation <span>✿</span></button><small>ONE YEAR OF LOVELY LITTLE THINGS</small></div>
    </section>
    <header className="bloom-nav"><a href="/#invitation-templates"><span>❀</span> EventNova</a><p>THE GARDEN IS GROWING <i>· One sweet year</i></p></header>
    <section className="bloom-hero" aria-labelledby="bloom-title">
      <span className="bloom-corner bloom-corner-a" aria-hidden="true">✿</span><span className="bloom-corner bloom-corner-b" aria-hidden="true">❀</span>
      <div className="bloom-copy"><p className="bloom-kicker">COME WANDER THROUGH OUR GARDEN</p><div className="bloom-age"><span>01</span><i>one year in full bloom</i></div><h1 id="bloom-title">{celebrant}</h1><p className="bloom-turning">is one today!</p><div className="bloom-date"><span>20</span><span>JUN</span><span>2027</span><b>·</b><span>SUNDAY</span></div><a className="bloom-button" href="#garden-party">Come to the garden <span>↓</span></a></div>
      <figure className="bloom-photo"><img src={bloomPhoto} alt="Little girl celebrating her first birthday in a garden portrait" onError={(event) => { event.currentTarget.style.display = 'none'; }} /><figcaption>Mira in the garden <span>·</span> one year of magic</figcaption><span className="bloom-photo-stamp">GROW<br />WITH<br />LOVE</span></figure>
      <span className="bloom-side-note">GROWING WITH LOVE</span>
    </section>
    <section className="bloom-note"><p className="bloom-kicker">A NOTE FROM MAMA & PAPA</p><h2>One year of you<br /><i>has been pure magic.</i></h2><p>From your first smile to your favorite little songs, this year has been our loveliest adventure. Come celebrate our bright-eyed Mira with a garden picnic, sweet treats, and all the people who love her most.</p><span>With all our love, Mama & Papa</span></section>
    <section className="bloom-countdown" aria-label="Countdown to Mira’s birthday party"><p className="bloom-kicker">THE GARDEN PARTY IS ALMOST HERE</p><h2>Save a little sunshine for us</h2><div className="bloom-countdown-grid">{['days', 'hours', 'minutes', 'seconds'].map((unit) => <div key={unit}><strong>{countdown ? String(countdown[unit]).padStart(2, '0') : '--'}</strong><span>{unit}</span></div>)}</div><p>Until Mira’s first birthday party · June 20, 2027</p></section>
    <section className="bloom-details" id="garden-party" aria-labelledby="bloom-event-title"><div className="bloom-detail-art"><span aria-hidden="true">✿</span><b>COME FOR THE<br />CAKE & FLOWERS</b><i aria-hidden="true">☼ · ✿ · ☼</i></div><article className="bloom-event-card"><div className="bloom-event-heading"><div className="bloom-date-badge"><span>JUN</span><strong>20</strong><span>SUN</span></div><div><p className="bloom-kicker">THE LITTLE GARDEN PARTY</p><h2 id="bloom-event-title">Mira’s First Birthday</h2></div></div><dl><div><dt>WHEN</dt><dd>Sunday, June 20, 2027 <span>10:30 AM – 1:30 PM · cake at eleven</span></dd></div><div><dt>WHERE</dt><dd>Buttercup Garden <span>7 Rosewater Lane, Islamabad</span></dd></div><div><dt>WHAT TO WEAR</dt><dd>Picnic-ready & comfy <span>Lavender, soft pink, or your favorite garden colors</span></dd></div></dl><a href="https://maps.google.com/?q=7+Rosewater+Lane+Islamabad" target="_blank" rel="noreferrer">Find the garden <span>↗</span></a></article></section>
    <section className="bloom-schedule"><p className="bloom-kicker">A DAY IN THE GARDEN</p><h2>A few little things<br /><i>to make her day bloom.</i></h2><div><p><time>10:30</time><span><b>Come say hello</b><small>Garden games, picnic blankets & lemonade</small></span></p><p><time>11:00</time><span><b>Make a wish with Mira</b><small>Cake, candles, claps & one very happy birthday girl</small></span></p><p><time>12:00</time><span><b>Flowers, photos & treats</b><small>Take home a tiny bloom and a sweet memory</small></span></p></div></section>
    <section className="bloom-wishes" aria-labelledby="bloom-wishes-title"><div><p className="bloom-kicker">A PETAL FOR HER KEEPSAKE BOOK</p><h2 id="bloom-wishes-title">Birthday wishes<br /><i>for little Mira</i></h2><p>Write a wish for Mira to discover in her keepsake book one day.</p></div><div className="bloom-wish-layout"><div className="bloom-wish-cards" aria-live="polite">{wishes.map((wish, index) => <article key={`${wish.name}-${index}`}><span>❀</span><p>“{wish.message}”</p><small>— {wish.name}</small></article>)}</div><form onSubmit={addWish}><label htmlFor="bloom-name">YOUR NAME</label><input id="bloom-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Who’s sending this?" required /><label htmlFor="bloom-message">A WISH FOR MIRA</label><textarea id="bloom-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Leave a little love for her future self…" rows={3} required /><button type="submit">Leave a little love <span>❀</span></button></form></div></section>
    <section className="bloom-rsvp" id="bloom-rsvp"><div><p className="bloom-kicker">SAVE A SPOT ON THE PICNIC BLANKET</p><h2>Will you<br /><i>celebrate with us?</i></h2><p>Please reply by June 11 so we know how much cake to bake.</p></div>{sent ? <div className="bloom-thanks" role="status"><span>❀</span><h3>{reply === 'yes' ? 'We’ll save you a place in the sun!' : 'We’ll miss your lovely face.'}</h3><p>Thanks for letting Mama & Papa know.</p></div> : <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}><label htmlFor="bloom-guest">YOUR NAME</label><input id="bloom-guest" placeholder="First and last name" required /><div role="group" aria-label="Your response"><button type="button" className={reply === 'yes' ? 'selected' : ''} aria-pressed={reply === 'yes'} onClick={() => setReply('yes')}>We’ll be there</button><button type="button" className={reply === 'no' ? 'selected' : ''} aria-pressed={reply === 'no'} onClick={() => setReply('no')}>We can’t make it</button></div><button className="bloom-button" type="submit">Send RSVP <span>→</span></button></form>}</section>
    <footer className="bloom-footer"><span>MIRA · FIRST BLOOM</span><p>May your little life always be in bloom.</p><a href="/#invitation-templates">Made with love at EventNova</a></footer>
  </main>;
}
