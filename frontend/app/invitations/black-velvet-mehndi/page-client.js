'use client';
import { useAutoPauseAudio } from '@/lib/use-auto-pause-audio';
import { useGeneratedInvitation, invitationTarget, invitationDate } from '../use-generated-invitation';

import {asset} from './asset-map';

import {useEffect, useRef, useState} from 'react';
import './assets/css/styles.css';
import './desktop-frame.css';
import './assets/css/wed-play.css';
import './scratch-redesign.css';

const ROOT = '/invitations/black-velvet-mehndi';
const eventDate = new Date('2028-01-04T18:00:00+05:00').getTime();
const gallery = [
    {src: `${ROOT}/media/gallery/mehndi.webp`, title: 'Mehndi ki raat', alt: 'A warm mehndi gathering'},
    {src: `${ROOT}/media/gallery/mehfil.webp`, title: 'A night of music', alt: 'An intimate mehfil'},
    {src: `${ROOT}/media/gallery/tabla.webp`, title: 'Rhythm & celebration', alt: 'Tabla ready for the celebration'},
];

function Scratch({date}) {
    const canvas = useRef(null);
    const down = useRef(false);
    const strokes = useRef(0);
    const [done, setDone] = useState(false);
    useEffect(() => {
        const el = canvas.current;
        if (!el) return;
        const paint = () => {
            const box = el.getBoundingClientRect();
            const scale = Math.min(window.devicePixelRatio || 1, 2);
            el.width = Math.max(1, Math.round(box.width * scale));
            el.height = Math.max(1, Math.round(box.height * scale));
            const ctx = el.getContext('2d');
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            const g = ctx.createLinearGradient(0, 0, box.width, box.height);
            g.addColorStop(0, '#26131a');
            g.addColorStop(.48, '#704a37');
            g.addColorStop(1, '#251117');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, box.width, box.height);
            ctx.globalAlpha = .22;
            for (let i = 0; i < 80; i++) {
                ctx.fillStyle = i % 2 ? '#e0bb7e' : '#fff0d0';
                ctx.fillRect(((i * 73) % 101) / 101 * box.width, ((i * 47) % 97) / 97 * box.height, 1.1, 1.1)
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            strokes.current = 0;
        };
        paint();
        const resize = new ResizeObserver(paint);
        resize.observe(el);
        return () => resize.disconnect();
    }, []);
    const checkReveal = () => {
        const el = canvas.current;
        if (!el || done) return;
        const {data} = el.getContext('2d').getImageData(0, 0, el.width, el.height);
        let erased = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] < 32) erased++;
        if (erased / (data.length / 4) > .3) setDone(true);
    };
    const scratch = (e) => {
        if (!down.current || done) return;
        const el = canvas.current;
        const r = el.getBoundingClientRect();
        const ctx = el.getContext('2d');
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(e.clientX - r.left, e.clientY - r.top, 25, 0, Math.PI * 2);
        ctx.fill();
        if (strokes.current++ % 6 === 0) checkReveal();
    };
    return <div className={`scratch-wrap ${done ? 'is-revealed' : ''}`}>
        <div className="date-reveal"><span className="date-kicker">You're invited</span><strong
            className="date-main">{date}</strong>
            <div className="date-day"><span>Tuesday</span><span>✦</span><span>6:00 PM</span></div>
        </div>
        {!done && <canvas ref={canvas} className="scratch-canvas" role="button" tabIndex={0}
                          aria-label="Scratch to reveal the wedding date. Press Enter to reveal."
                          onPointerDown={(e) => {
                              down.current = true;
                              e.currentTarget.setPointerCapture(e.pointerId);
                              scratch(e)
                          }} onPointerMove={scratch} onPointerUp={() => {
            down.current = false;
            checkReveal();
        }} onPointerCancel={() => { down.current = false; checkReveal(); }} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setDone(true)}/>}</div>;
}

export default function BlackVelvetMehndi() {
  const personal = useGeneratedInvitation();

    const [opened, setOpened] = useState(false);
    const [guest, setGuest] = useState('Dear family and friends');
    const [playing, setPlaying] = useState(false);
    const [slide, setSlide] = useState(0);
    const [count, setCount] = useState([0, 0, 0, 0]);
    const [rsvp, setRsvp] = useState(false);
    const [lights, setLights] = useState([]);
    const audio = useRef(null);
    useAutoPauseAudio(audio);
    useEffect(() => {
        const q = new URLSearchParams(location.search);
        setGuest(q.get('guest')?.trim() || 'Dear family and friends');
        const tick = () => {
            const n = Math.max(0, invitationTarget(personal, eventDate) - Date.now());
            setCount([Math.floor(n / 86400000), Math.floor(n / 3600000) % 24, Math.floor(n / 60000) % 60, Math.floor(n / 1000) % 60])
        };
        tick();
        const timer = setInterval(tick, 1000);
        const obs = new IntersectionObserver((entries) => entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add('is-visible');
                obs.unobserve(e.target)
            }
        }), {threshold: .1});
        document.querySelectorAll('#invitation .reveal').forEach((e) => obs.observe(e));
        document.body.classList.add('blackvelvet-locked');
        return () => {
            clearInterval(timer);
            obs.disconnect();
            document.body.classList.remove('blackvelvet-locked')
        }
    }, [personal]);
    useEffect(() => {
        if (!opened) return;
        const obs = new IntersectionObserver((entries) => entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add('is-visible');
                obs.unobserve(e.target)
            }
        }), {threshold: .1});
        document.querySelectorAll('#invitation .reveal:not(.is-visible)').forEach((e) => obs.observe(e));
        return () => obs.disconnect()
    }, [opened]);
    const open = () => {
        setOpened(true);
        document.body.classList.remove('blackvelvet-locked');
        audio.current?.play().then(() => setPlaying(true)).catch(() => {
        })
    };
    const music = () => {
        if (!audio.current) return;
        if (audio.current.paused) audio.current.play().then(() => setPlaying(true)).catch(() => {
        }); else {
            audio.current.pause();
            setPlaying(false)
        }
    };
    const submit = (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        try {
            localStorage.setItem('black-velvet-rsvp', JSON.stringify(data));
            setRsvp(true)
        } catch {
            setRsvp(true)
        }
    };
    const bell = (index) => {
        setLights((s) => s.includes(index) ? s : [...s, index]);
        if (window.AudioContext) {
            const c = new AudioContext();
            const o = c.createOscillator();
            const g = c.createGain();
            o.frequency.value = 540 + index * 70;
            g.gain.value = .035;
            o.connect(g);
            g.connect(c.destination);
            o.start();
            g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .35);
            o.stop(c.currentTime + .36)
        }
    };
    return <div className="invitation-preview-shell">
        <main id="invitation" className="black-velvet" style={{
            '--plum': '#241218',
            '--ivory': '#f1e3ce',
            '--champagne': '#c9a35f',
            '--mauve': '#b76556',
            '--lilac': '#e6cbc5'
        }}>
            <audio ref={audio} src={asset(`${ROOT}/media/music.mp3`)} loop preload="none"
                   onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}/>
            <button id="musicToggle" className={`music-toggle ${playing ? 'is-playing' : ''}`} type="button"
                    onClick={music} aria-label={playing ? 'Pause background music' : 'Play background music'}><span
                className="music-bars" aria-hidden="true"><i/><i/><i/></span><span>{playing ? 'PAUSE' : 'MUSIC'}</span>
            </button>
            {!opened && <section id="hero" className="hero is-closed" role="button" tabIndex={0}
                                 aria-label="Tap to open the wedding invitation" onClick={open}
                                 onKeyDown={(e) => e.key === 'Enter' && open()}>
                <video suppressHydrationWarning className="hero-video" src={asset(`${ROOT}/media/intro.mp4`)}
                       poster={asset(`${ROOT}/media/intro-poster.webp`)} muted playsInline autoPlay loop/>
                <div className="hero-veil"/>
                <div id="openingMark" className="opening-mark"><span className="opening-label"
                                                                     style={{display: "block"}}>Tap to open</span><span
                    className="opening-ripple"/></div>
                <div className="hero-content"><p className="bismillah" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ
                    الرَّحِيمِ</p><p className="translation">In the name of Allah, the Most Gracious, the Most
                    Merciful</p>
                    <div className="hero-divider"><span>✦</span></div>
                    <p className="hero-welcome">With the blessings of our families</p>
                    <div className="couple-names">
                        <div><h1>Mahnoor</h1><p>The Bride</p><small>Dr. Mahnoor Khalid</small></div>
                        <span className="name-ampersand">&amp;</span>
                        <div><h1>Hassan</h1><p>The Groom</p><small>Hassan Ahmed</small></div>
                    </div>
                    <p className="hero-invitation">invite you to celebrate their Mehndi</p><p
                        className="hero-closing">{guest}</p><a className="scroll-cue" href="#welcome"
                                                               onClick={(e) => e.stopPropagation()}><span>Scroll</span><i/></a>
                </div>
            </section>}
            {opened && <>
                <section id="hero" className="hero is-open">
                    <video suppressHydrationWarning className="hero-video" src={asset(`${ROOT}/media/intro.mp4`)}
                           poster={asset(`${ROOT}/media/intro-poster.webp`)} muted playsInline autoPlay loop/>
                    <div className="hero-veil"/>
                    <div className="hero-content"><p className="bismillah" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ
                        الرَّحِيمِ</p>
                        <div className="hero-divider"><span>✦</span></div>
                        <p className="hero-welcome">With the blessings of our families</p>
                        <div className="couple-names">
                            <div><h1>Mahnoor</h1><p>The Bride</p><small>Dr. Mahnoor Khalid</small></div>
                            <span className="name-ampersand">&amp;</span>
                            <div><h1>Hassan</h1><p>The Groom</p><small>Hassan Ahmed</small></div>
                        </div>
                        <p className="hero-invitation">invite you to celebrate their Mehndi</p><p
                            className="hero-closing">{guest}</p><a className="scroll-cue"
                                                                   href="#welcome"><span>Scroll</span><i/></a></div>
                </section>
                <div className="floral-divider" aria-hidden="true"><img
                    src={asset(`${ROOT}/assets/images/floral-divider.webp`)} alt=""/></div>
                <section id="welcome" className="welcome-section section-pad">
                    <div className="section-shell welcome-shell">
                        <div className="welcome-copy reveal"><h2>A night wrapped in joy</h2><p>With grateful hearts, we
                            invite you to celebrate the Mehndi of Hassan Ahmed and Dr. Mahnoor Khalid. Your presence and
                            prayers will make this evening complete.</p>
                            <div className="signature">Hassan &amp; Mahnoor</div>
                        </div>
                    </div>
                </section>
                <section className="families-section section-pad">
                    <div className="section-shell">
                        <header className="section-heading reveal"><span className="eyebrow">A celebration shared</span>
                            <h2>Two families, one joyful night</h2><span className="ornament"><i/></span></header>
                        <div className="family-pair reveal">
                            <article><span>With love from</span><strong>Mahnoor’s family</strong></article>
                            <i aria-hidden="true">✦</i>
                            <article><span>With love from</span><strong>Hassan’s family</strong></article>
                        </div>
                        <p className="family-note reveal">We look forward to celebrating together with you.</p></div>
                </section>
                <div className="floral-divider" aria-hidden="true"><img
                    src={asset(`${ROOT}/assets/images/floral-divider.webp`)} alt=""/></div>
                <section id="date" className="scratch-section section-pad">
                    <div className="section-shell scratch-layout">
                        <div className="scratch-intro reveal"><span className="eyebrow">A date to hold close</span>
                            <h2 id="scratchHeading">Save the Date</h2><span className="ornament"><i/></span>
                            <p>One evening, a thousand reasons to celebrate. Uncover the date and join us for a night of music, color, and family.</p>
                            <span className="scratch-caption">THE MEHNDI OF MAHNOOR &amp; HASSAN</span>
                        </div>
                        <div className="scratch-card reveal"><div className="scratch-topline"><span>AN EVENING OF MEHNDI</span><i>✦</i><span>LAHORE · 2028</span></div>
                            <div className="scratch-frame-shell"><img
                                src={asset(`${ROOT}/assets/images/scratch-frame.webp`)} alt=""
                                className="scratch-frame-overlay" aria-hidden="true"/><Scratch date="January 4, 2028"/>
                            </div>
                            <p className="scratch-note">Scratch gently to reveal your invitation</p></div>
                    </div>
                </section>
                <section className="gallery-section section-pad" aria-label="Gallery">
                    <div className="section-shell">
                        <header className="section-heading reveal"><span className="eyebrow">Our story</span>
                            <h2>Moments, softly held</h2><span className="ornament"><i/></span></header>
                        <div id="galleryFrame" className="gallery-frame reveal">
                            <figure className="gallery-slide is-active"><img src={asset(gallery[slide].src)}
                                                                             alt={gallery[slide].alt}/>
                                <figcaption>{gallery[slide].title}</figcaption>
                            </figure>
                            <span className="gallery-corner gallery-corner-a"/><span
                            className="gallery-corner gallery-corner-b"/></div>
                        <div id="galleryDots" className="gallery-dots"
                             aria-label="Choose gallery image">{gallery.map((g, i) => <button key={g.title}
                                                                                              className={slide === i ? 'is-active' : ''}
                                                                                              onClick={() => setSlide(i)}
                                                                                              aria-label={`Gallery image ${i + 1}`}/>)}</div>
                    </div>
                </section>
                <div className="floral-divider" aria-hidden="true"><img
                    src={asset(`${ROOT}/assets/images/floral-divider.webp`)} alt=""/></div>
                <section className="countdown-section section-pad">
                    <div className="section-shell countdown-shell">
                        <header className="section-heading reveal"><span
                            className="eyebrow">Until the mehndi night</span><h2>Counting every heartbeat</h2><span
                            className="ornament"><i/></span></header>
                        <div className="countdown reveal" aria-label="Wedding countdown">{count.map((v, i) => <div
                            key={i}>
                            <strong>{String(v).padStart(i ? 2 : 1, '0')}</strong><span>{['days', 'hours', 'minutes', 'seconds'][i]}</span>
                        </div>)}</div>
                    </div>
                </section>
                <section className="program-section section-pad">
                    <div className="section-shell program-shell">
                        <header className="section-heading reveal"><span className="eyebrow">Tuesday, 4 January</span>
                            <h2>The Evening</h2><span className="ornament"><i/></span></header>
                        <div
                            className="timeline reveal">{[['6:00 PM', 'Guests arrive', 'Welcome drinks and greetings'], ['6:45 PM', 'The Mehndi', 'Henna, music and family blessings'], ['8:00 PM', 'Dinner', 'An evening shared around the table']].map(([time, title, detail], i) =>
                            <article key={title}><span className="timeline-index">0{i + 1}</span>
                                <time>{time}</time>
                                <h3>{title}</h3><p>{detail}</p></article>)}</div>
                    </div>
                </section>
                <section className="venue-section section-pad">
                    <div className="section-shell">
                        <div className="venue-card reveal"><span className="eyebrow">The venue</span>
                            <div className="venue-divider"><span>✦</span></div>
                            <h2>The Farm House</h2><p>Lahore, Pakistan</p><a id="mapLink" className="venue-map-button"
                                                                             href="https://maps.google.com/?q=The+Farm+House+Lahore"
                                                                             target="_blank" rel="noreferrer">View on
                                Google Maps</a></div>
                    </div>
                </section>
                <section className="gifts-section section-pad">
                    <div className="gift-bloom"><i/><i/><i/></div>
                    <div className="gift-copy reveal"><span className="eyebrow">With all our hearts</span><h2>Your
                        presence is our present</h2><p>Your love, blessings, and prayers are the greatest gift.</p>
                    </div>
                </section>
                <section className="rsvp-section section-pad">
                    <div className="section-shell rsvp-shell">
                        <header className="section-heading reveal"><span className="eyebrow">Your response</span>
                            <h2>Kindly RSVP</h2><span className="ornament"><i/></span></header>
                        {rsvp ?
                            <div className="rsvp-success"><span className="eyebrow">Thank you</span><h3>Your response
                                has been received</h3><p>We look forward to celebrating with you.</p></div> :
                            <form id="rsvpForm" className="rsvp-form reveal" onSubmit={submit}>
                                <label><span>Name</span><input name="name" required autoComplete="name"/></label><label><span>Email</span><input
                                name="email" type="email"
                                autoComplete="email"/></label><label><span>Attendance</span><select name="attendance"
                                                                                                    required
                                                                                                    defaultValue="">
                                <option value="" disabled>Select your response</option>
                                <option>Joyfully accepts</option>
                                <option>Regretfully declines</option>
                            </select></label><label><span>Number of guests</span><select name="guests" defaultValue="1">
                                <option>1</option>
                                <option>2</option>
                                <option>3</option>
                                <option>4</option>
                                <option>5+</option>
                            </select></label><label className="form-wide"><span>Message</span><textarea name="message"
                                                                                                        rows="3"/></label>
                                <div className="form-footer form-wide">
                                    <div><p>Please reply before the celebration</p><small>For questions, contact the
                                        family</small></div>
                                    <button type="submit" className="primary-button">Send RSVP</button>
                                </div>
                            </form>}</div>
                </section>
                <footer className="closing-section">
                    <div className="closing-arch reveal"><span className="ornament light"><i/></span><p
                        className="bismillah" lang="ar">بَارَكَ اللّٰهُ لَكُمَا</p><p className="dua-translation">May
                        Allah bless you both and join you together in goodness.</p><h2>We can't wait to celebrate with
                        you.</h2>
                        <div className="closing-names">Mahnoor <span>&amp;</span> Hassan</div>
                        <small>January 4, 2028 · Lahore</small></div>
                </footer>
            </>}
        </main>
    </div>;
}
