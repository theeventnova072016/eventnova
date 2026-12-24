'use client';
import { useGeneratedInvitation, invitationTarget, invitationDate } from '../use-generated-invitation';

import { useEffect, useState } from 'react';
import './style.css';

const orbitPhoto = 'https://i.wfolio.ru/x/D48ScH1DA6jxU_uSH-Or-C0cJClpP-QP/lEAL128xEMPGM2o_rKw_kMPHKR9vAJ80/bDhkYafLSC8EW6N8f9BOMS4IPdfxm9Yr/uzWtjp26xyGTkET6Fs1zaOFYJuUmiund/lsSAF9T3JPbn8W4fhT_rwA.jpg';
const orbitEventDate = new Date('2027-06-13T11:00:00+05:00');

const starterWishes = [
  { name: 'Nani & Nana', message: 'May your little universe always be full of wonder, giggles, and love.' },
  { name: 'Uncle Sam', message: 'One tiny step for you, one giant leap for all of us. Happy first orbit!' },
];

export default function FirstOrbitInvitation() {
  const personal = useGeneratedInvitation();
  const celebrant = personal?.celebrantFullName || personal?.celebrant || personal?.bride || personal?.groom || 'Theo';

  const [opened, setOpened] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [wishes, setWishes] = useState(starterWishes);
  const [reply, setReply] = useState('yes');
  const [sent, setSent] = useState(false);
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    const update = () => {
      const left = Math.max(0, invitationTarget(personal, orbitEventDate.getTime()) - Date.now());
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

  return <main className="orbit-invite">
    <section className={`orbit-gate ${opened ? 'is-open' : ''}`} aria-label="Open the first birthday invitation" aria-hidden={opened}>
      <div className="orbit-gate-card"><span className="orbit-gate-planet" aria-hidden="true">✦</span><p>MISSION CONTROL HAS A MESSAGE</p><h1>Our little<br /><i>star turns one</i></h1><span className="orbit-gate-date">SUNDAY · 13 JUNE 2027</span><button type="button" tabIndex={opened ? -1 : 0} onClick={() => setOpened(true)}>Open your invitation <span>↗</span></button><small>ONE WHOLE YEAR OF WONDER</small></div>
    </section>
    <header className="orbit-nav"><a href="/#invitation-templates"><span>✦</span> EventNova</a><p>MISSION 001 <i>· First trip around the sun</i></p></header>
    <section className="orbit-hero" aria-labelledby="orbit-title">
      <div className="orbit-copy"><p className="orbit-kicker">A VERY IMPORTANT SPACE MISSION</p><div className="orbit-age"><span>01</span><i>one small candle, one giant year</i></div><h1 id="orbit-title">{celebrant}</h1><p className="orbit-turning">is turning one!</p><div className="orbit-date"><span>13</span><span>JUN</span><span>2027</span><b>·</b><span>SUNDAY</span></div><a className="orbit-button" href="#launch">Join the launch <span>↓</span></a></div>
      <figure className="orbit-photo"><img src={orbitPhoto} alt="Baby boy in a blue first birthday portrait setup" onError={(event) => { event.currentTarget.style.display = 'none'; }} /><figcaption>Theo’s first orbit <span>·</span> one year loved</figcaption><span className="orbit-photo-stamp">ONE<br />WHOLE<br />YEAR</span></figure>
      <span className="orbit-side-note">ONE YEAR AROUND THE SUN</span>
    </section>
    <section className="orbit-note"><p className="orbit-kicker">A NOTE FROM THE GROWN-UPS</p><h2>Our favorite little<br /><i>adventure begins.</i></h2><p>Twelve months of firsts, tiny toes, belly laughs, and a love bigger than the whole galaxy. Come celebrate Theo’s first trip around the sun with the people who make his world shine.</p><span>With love, Mama & Papa</span></section>
    <section className="orbit-countdown" aria-label="Countdown to Theo’s birthday party"><p className="orbit-kicker">COUNTING DOWN TO THE BIG DAY</p><h2>See you at the launchpad</h2><div className="orbit-countdown-grid">{['days', 'hours', 'minutes', 'seconds'].map((unit) => <div key={unit}><strong>{countdown ? String(countdown[unit]).padStart(2, '0') : '--'}</strong><span>{unit}</span></div>)}</div><p>Until Theo’s first birthday party · June 13, 2027</p></section>
    <section className="orbit-details" id="launch" aria-labelledby="orbit-event-title"><div className="orbit-detail-art"><span aria-hidden="true">☾</span><b>COUNTDOWN TO<br />CAKE TIME</b><i aria-hidden="true">✦ · ✧ · ✦</i></div><article className="orbit-event-card"><div className="orbit-event-heading"><div className="orbit-date-badge"><span>JUN</span><strong>13</strong><span>SUN</span></div><div><p className="orbit-kicker">THE BIG LAUNCH</p><h2 id="orbit-event-title">Theo’s First Birthday</h2></div></div><dl><div><dt>WHEN</dt><dd>Sunday, June 13, 2027 <span>11:00 AM – 2:00 PM · cake at noon</span></dd></div><div><dt>WHERE</dt><dd>The Little Blue House <span>18 Skyview Lane, Lahore</span></dd></div><div><dt>WHAT TO WEAR</dt><dd>Your comfiest mission gear <span>Pastel blue, cloud white, or starry silver</span></dd></div></dl><a href="https://maps.google.com/?q=18+Skyview+Lane+Lahore" target="_blank" rel="noreferrer">Get directions <span>↗</span></a></article></section>
    <section className="orbit-schedule"><p className="orbit-kicker">FLIGHT PLAN</p><h2>Three little moments<br /><i>to make a big memory.</i></h2><div><p><time>11:00</time><span><b>Mission check-in</b><small>Snacks, bubbles & a warm welcome</small></span></p><p><time>12:00</time><span><b>Cake & candle countdown</b><small>One wish, one candle, all of us singing</small></span></p><p><time>1:00</time><span><b>Play among the stars</b><small>Little games, family photos & goodbye treats</small></span></p></div></section>
    <section className="orbit-wishes" aria-labelledby="orbit-wishes-title"><div><p className="orbit-kicker">NOTES FROM MISSION CONTROL</p><h2 id="orbit-wishes-title">Birthday wishes<br /><i>for our little star</i></h2><p>Leave Theo a wish to read when he’s a little bigger.</p></div><div className="orbit-wish-layout"><div className="orbit-wish-cards" aria-live="polite">{wishes.map((wish, index) => <article key={`${wish.name}-${index}`}><span>✦</span><p>“{wish.message}”</p><small>— {wish.name}</small></article>)}</div><form onSubmit={addWish}><label htmlFor="orbit-name">YOUR NAME</label><input id="orbit-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Who’s sending this?" required /><label htmlFor="orbit-message">A WISH FOR THEO</label><textarea id="orbit-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a little note for his future self…" rows={3} required /><button type="submit">Send your wish <span>✦</span></button></form></div></section>
    <section className="orbit-rsvp" id="orbit-rsvp"><div><p className="orbit-kicker">PLEASE REPORT TO THE LAUNCHPAD</p><h2>Will you<br /><i>join our crew?</i></h2><p>Let us know by June 4 so we can save you a space suit (and a cupcake).</p></div>{sent ? <div className="orbit-thanks" role="status"><span>✦</span><h3>{reply === 'yes' ? 'We saved you a spot aboard!' : 'We’ll miss you among the stars.'}</h3><p>Thanks for letting Mama & Papa know.</p></div> : <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}><label htmlFor="orbit-guest">YOUR NAME</label><input id="orbit-guest" placeholder="First and last name" required /><div role="group" aria-label="Your response"><button type="button" className={reply === 'yes' ? 'selected' : ''} aria-pressed={reply === 'yes'} onClick={() => setReply('yes')}>Count me in</button><button type="button" className={reply === 'no' ? 'selected' : ''} aria-pressed={reply === 'no'} onClick={() => setReply('no')}>Can’t make it</button></div><button className="orbit-button" type="submit">Send RSVP <span>→</span></button></form>}</section>
    <footer className="orbit-footer"><span>THEO · FIRST ORBIT</span><p>One year down. A whole universe to go.</p><a href="/#invitation-templates">Made with love at EventNova</a></footer>
  </main>;
}
