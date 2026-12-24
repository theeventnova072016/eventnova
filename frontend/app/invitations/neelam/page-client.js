'use client';
import { useGeneratedInvitation, invitationTarget, invitationDate } from '../use-generated-invitation';

import {useEffect, useState} from 'react';
import './style.css';

const image = 'https://images.unsplash.com/photo-1762926628297-bbb137ed9968?auto=format&fit=crop&w=2200&q=85';
const events = [['Dholki', 'Thursday · 18 March 2027', '6:30 PM · The Blue Veranda'], ['Nikkah', 'Friday · 19 March 2027', '5:30 PM · The Blue Veranda'], ['Walima', 'Saturday · 20 March 2027', '7:00 PM · Moon Garden']];

export default function NeelamInvitation() {
  const personal = useGeneratedInvitation();


    const [open, setOpen] = useState(false), [guest, setGuest] = useState('Dear family and friends'), [bride, setBride] = useState('Fatima'), [groom, setGroom] = useState('Ali'), [time, setTime] = useState([0, 0, 0, 0]), [sent, setSent] = useState(false), [wish, setWish] = useState('');
    useEffect(() => {
        const q = new URLSearchParams(location.search);
        setGuest(q.get('guest')?.trim() || 'Dear family and friends');
        setBride(personal ? personal.bride || '' : q.get('bride')?.trim() || 'Fatima');
        setGroom(personal ? personal.groom || '' : q.get('groom')?.trim() || 'Ali');
        const tick = () => {
            const n = Math.max(0, invitationTarget(personal, new Date('2027-03-19T17:30:00+05:00').getTime()) - Date.now());
            setTime([Math.floor(n / 86400000), Math.floor(n / 3600000) % 24, Math.floor(n / 60000) % 60, Math.floor(n / 1000) % 60])
        };
        tick();
        const t = setInterval(tick, 1000);
        return () => clearInterval(t)
    }, [personal]);
    const submit = e => {
        e.preventDefault();
        const d = new FormData(e.currentTarget), r = Object.fromEntries(d);
        r.events = d.getAll('events');
        try {
            localStorage.setItem('neelam-rsvp', JSON.stringify(r))
        } catch {
        }
        setSent(true)
    };
    return <main className="neelam">
        {!open && <button type="button" className="neelam-gate" onClick={() => setOpen(true)}
                          aria-label="Open the night garden invitation"><span className="neelam-gate-bg"
                                                                              style={{backgroundImage: `linear-gradient(180deg,rgba(10,18,44,.25),rgba(10,18,44,.88)),url(${image})`}}/><span
            className="neelam-sparkle">✦</span><small>WHEN THE EVENING TURNS TO
            BLUE</small><strong>{groom}<i>&amp;</i>{bride}</strong><em>{guest}</em><b>TOUCH THE STAR TO ENTER</b><span
            className="neelam-star">✧</span></button>}
        <header className="neelam-hero"
                style={{backgroundImage: `linear-gradient(180deg,rgba(10,18,44,.1),rgba(10,18,44,.76)),url(${image})`}}>
            <nav><a href="#neelam-letter">N<span>&amp;</span>F</a><span>AN EVENING UNDER THE STARS</span><a
                className="neelam-nav-rsvp" href="#neelam-rsvp">REPLY ↗</a></nav>
            <div className="neelam-hero-inner"><span
                className="neelam-overline">WITH THE BLESSINGS OF OUR FAMILIES</span><p>{guest}</p>
                <h1>{groom}<i>&amp;</i>{bride}</h1><span className="neelam-script">invite you into their story</span>
                <div className="neelam-hero-date"><span>19</span>
                    <div><b>MARCH</b><b>2027 · ISLAMABAD</b></div>
                </div>
                <a href="#neelam-letter">SCROLL TO EXPLORE <span>↓</span></a></div>
            <span className="neelam-orbit orbit-a"/><span className="neelam-orbit orbit-b"/><span
            className="neelam-hero-caption">A NIGHT TO REMEMBER · 2027</span></header>
        <section className="neelam-letter" id="neelam-letter"><span className="neelam-overline">A LETTER FOR YOU</span>
            <div className="neelam-letter-rule"><i>✦</i></div>
            <h2>Some nights<br/>stay with us forever.</h2><p>We would love for you to join us
                as {groom} and {bride} begin a new chapter. Your presence, laughter and prayers will make this evening
                shine brighter.</p>
            <div className="neelam-from"><span>WITH LOVE</span><strong>{groom}’s family <i>·</i> {bride}’s
                family</strong></div>
        </section>
        <section className="neelam-portrait">
            <div className="neelam-photo" style={{backgroundImage: `url(${image})`}}/>
            <div className="neelam-portrait-copy"><span className="neelam-overline">A PLACE BENEATH THE NIGHT SKY</span>
                <h2>The Blue<br/>Veranda</h2><p>Lanterns in the trees. A table for all. A night made special by the
                    people gathered in it.</p><a target="_blank" rel="noreferrer"
                                                 href="https://maps.google.com/?q=Islamabad+garden+venue">VIEW LOCATION
                    ↗</a><span className="neelam-line-art">✳</span></div>
        </section>
        <section className="neelam-count"><span className="neelam-overline">OUR EVENING IS NEAR</span><h2>The stars are
            counting too</h2>
            <div className="neelam-count-row">{time.map((v, i) => <article key={i}>
                <strong>{String(v).padStart(i ? 2 : 1, '0')}</strong><small>{['DAYS', 'HOURS', 'MINUTES', 'SECONDS'][i]}</small>
            </article>)}</div>
            <div className="neelam-moon">◐</div>
            <p>FRIDAY · 19 MARCH 2027 · 5:30 PM</p></section>
        <section className="neelam-events">
            <div className="neelam-events-heading"><span className="neelam-overline">GATHER WITH US</span><h2>Three
                chapters<br/>of celebration</h2><p>Pick a date, follow the lights, and join us.</p></div>
            <div className="neelam-event-list">{events.map((e, i) => <article key={e[0]}><span
                className="neelam-event-index">0{i + 1}</span>
                <div><h3>{e[0]}</h3><p>{e[1]}</p><small>{e[2]}</small></div>
                <a target="_blank" rel="noreferrer"
                   href={`https://maps.google.com/?q=${encodeURIComponent(e[2])}`}>↗</a></article>)}</div>
        </section>
        <section className="neelam-wish">
            <div><span className="neelam-overline">A LITTLE LIGHT FOR TWO</span><h2>Leave a wish<br/>for the couple</h2>
                <p>Choose a word and send a quiet blessing.</p></div>
            <div className="neelam-wish-card"><span className="neelam-wish-star">✧</span>
                <div className="neelam-wish-choices">{['Joy', 'Barakah', 'Laughter'].map(x => <button type="button"
                                                                                                      className={wish === x ? 'active' : ''}
                                                                                                      key={x}
                                                                                                      onClick={() => setWish(x)}>{x}</button>)}</div>
                <small>{wish ? `A wish of ${wish.toLowerCase()} sent with love.` : 'Your wish will glow here'}</small>
            </div>
        </section>
        <section className="neelam-rsvp" id="neelam-rsvp">
            <div className="neelam-rsvp-intro"><span className="neelam-overline">YOUR PLACE IS WAITING</span><h2>Will we
                see<br/>you there?</h2><p>Kindly share your reply and the celebrations you’ll join.</p><span
                className="neelam-ring">✧</span></div>
            {sent ?
                <div className="neelam-sent"><i>✦</i><h3>We’ve saved your reply</h3><p>Thank you for being part of this
                    celebration.</p></div> :
                <form onSubmit={submit}><label>Your name<input name="name" required placeholder="Name"
                                                               autoComplete="name"/></label><label>Attendance<select
                    name="attendance" defaultValue="" required>
                    <option value="" disabled>Select your response</option>
                    <option>Joyfully accepts</option>
                    <option>Regretfully declines</option>
                </select></label>
                    <fieldset>
                        <legend>Which evenings should we save for you?</legend>
                        {events.map(e => <label key={e[0]}><input type="checkbox" name="events"
                                                                  value={e[0]}/><span>{e[0]}</span><small>{e[1].split(' · ')[0]}</small></label>)}
                    </fieldset>
                    <label>A note for the families<textarea name="message" rows="3" placeholder="Optional"/></label>
                    <button type="submit">SEND YOUR REPLY <span>↗</span></button>
                    <small className="neelam-local">Preview reply only · saved in this browser</small></form>}</section>
        <footer className="neelam-footer"><span>UNDER A SHARED SKY</span><strong>{groom} <i>&amp;</i> {bride}
        </strong><small>19 · 03 · 2027</small></footer>
    </main>
}
