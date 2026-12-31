'use client';
import { usePauseOnPageHidden } from '@/lib/use-auto-pause-audio';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import './birthday.css';
import './birthday-ui-fixes.css';
import birthdayBoyPhoto from './assets/birthday-boy.webp';

/**
 * ============================================================================
 * NEXT.JS-READY BOY'S BIRTHDAY INVITATION DATA & THEMES
 * Follow the Wisteria Engagement garden-courtyard editorial rhythm while
 * housing all Boy's Birthday content (Aarav · Level 08 / Turning Eight).
 * ============================================================================
 */
const DEFAULT_BOY_INVITATION_DATA = {
  celebrantFirstName: 'Aarav',
  celebrantFullName: 'Aarav Verma · Level 08',
  milestoneNumber: '8',
  milestoneBadge: 'LEVEL 08 · TURNING EIGHT',
  eyebrowGate: 'Hold for a moment and make a wish',
  heroEyebrow: 'DEAR FAMILY AND FRIENDS',
  heroLead: 'You are invited to the 8th Birthday Celebration of',
  eventDateISO: '2026-12-27T16:00:00',
  eventDateFormatted: 'December 27, 2026',
  eventDayOfWeek: 'Sunday',
  eventTimeFormatted: '4:00 PM – 8:00 PM',
  venueName: 'Wisteria Garden Courtyard',
  venueAddress: '19 Blossom Grove Lane, Garden Courtyard District',
  venueMapUrl: 'https://maps.google.com/?q=Wisteria+Garden+Courtyard',
  secretQuestCode:
    'SECRET QUEST & DRESS CODE: Explorer Tunics, Sneakers & Ready for Treasure Riddles · Garden Gate 02',
  gateBackdropImage:
    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1600&q=85',
  heroImage: birthdayBoyPhoto.src,
  venueImage:
    'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=85',
  welcomeHeading: 'A joyful day beneath the open sky',
  welcomeBody:
    'Eight turns around the sun filled with curiosity, loud laughter, rocket sketches, and garden adventures. Gather with us under the wisteria pergola as we celebrate Aarav turning eight with games, cake, lanterns, and flying balloons.',
  hosts: [
    {
      label: 'MOM & CO-HOST',
      name: 'Meera Verma',
      note: 'Curating snack power-ups, garden games & sweet birthday treats',
    },
    {
      label: 'DAD & CO-HOST',
      name: 'Rohan Verma',
      note: 'Hosting the treasure hunt, wish lanterns & evening balloons',
    },
  ],
  wishPromptTitle: 'A little wish',
  wishPromptSubtitle: 'Light all eight birthday candles & release a wish into the garden sky',
  wishBlessing:
    '“May every new year bring brighter skies, braver curiosity, and laughter that echoes across the garden.”',
  memoryReels: [
    {
      id: 'reel-01',
      tag: 'YEAR 01',
      title: 'First Candle & Giggles',
      caption: 'Wide-eyed wonder at his very first birthday cake beneath warm garden lights.',
      image:
        'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'reel-02',
      tag: 'YEAR 04',
      title: 'Balloons & Backyard Quests',
      caption: 'Chasing colorful balloons across the lawn and inventing secret treasure maps.',
      image:
        'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'reel-03',
      tag: 'YEAR 06',
      title: 'Sparklers & Big Dreams',
      caption: 'Counting down to wishes with family and friends under evening fairy lights.',
      image:
        'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'reel-04',
      tag: 'LEVEL 08',
      title: 'Aarav Turns Eight',
      caption: 'A bright new level begins with family, friends, and a birthday wish.',
      image: birthdayBoyPhoto.src,
    },
  ],
  schedule: [
    {
      stage: 'STAGE 01',
      time: '4:00 PM',
      title: 'Arrival & Snack Power-Ups',
      description:
        'Explorer badge check-in, berry spritzers, popcorn cones & mini slider power-ups in the courtyard.',
    },
    {
      stage: 'STAGE 02',
      time: '5:00 PM',
      title: 'Games & Treasure Hunt',
      description:
        'Garden relay races, compass clues & a playful treasure quest tucked beneath the wisteria vines.',
    },
    {
      stage: 'STAGE 03',
      time: '6:15 PM',
      title: 'Cake & Wish Ceremony',
      description:
        'Lighting the eight birthday candles, singing together & sending glowing wishes skyward.',
    },
    {
      stage: 'STAGE 04',
      time: '7:00 PM',
      title: 'Pizza & Balloons Finale',
      description:
        'Wood-fired pizza feast, gelato cups, lantern wishes & a grand finale of flying balloons.',
    },
  ],
  initialWishes: [
    {
      id: 'w-1',
      author: 'Uncle Kabir',
      tag: 'Big Adventures',
      message: 'Keep exploring every corner of the world, Aarav — happy 8th birthday!',
    },
    {
      id: 'w-2',
      author: 'Nani & Nana',
      tag: 'Endless Joy',
      message: 'May your eighth year overflow with health, kindness, and bright smiles.',
    },
    {
      id: 'w-3',
      author: 'Rhea & Dev',
      tag: 'Rocket Fuel',
      message: 'Saved our spot for the treasure hunt and pizza finale!',
    },
  ],
  closingQuote:
    'May your days ahead be filled with joy, laughter, and big adventures',
  closingSignoff: 'With love, Aarav, Mom & Dad',
};

const GARDEN_THEMES = {
  wisteria: {
    name: 'Wisteria Courtyard',
    bg: '#F7F5F9',
    surface: '#FFFFFF',
    softSurface: '#EFEBF4',
    ink: '#241F2B',
    muted: '#665E73',
    accent: '#7D689B',
    accentDeep: '#5A4775',
    accentSoft: '#E3DAEF',
    sage: '#6E8574',
    gold: '#C59B52',
    border: 'rgba(125, 104, 155, 0.22)',
    balloons: [
      { fill: '#8E78AD', highlight: '#F3EEFA' },
      { fill: '#7B9A85', highlight: '#EDF7F0' },
      { fill: '#D4A857', highlight: '#FFF8E6' },
      { fill: '#C88EA7', highlight: '#FDF0F5' },
    ],
  },
  meadow: {
    name: 'Sunlit Meadow',
    bg: '#F6F8F4',
    surface: '#FFFFFF',
    softSurface: '#E9EFE5',
    ink: '#1D2820',
    muted: '#59695D',
    accent: '#5C7F67',
    accentDeep: '#3F5C48',
    accentSoft: '#D7E6DC',
    sage: '#7A9666',
    gold: '#C89B4B',
    border: 'rgba(92, 127, 103, 0.22)',
    balloons: [
      { fill: '#5C7F67', highlight: '#EBF5EE' },
      { fill: '#D4A44C', highlight: '#FFF7E4' },
      { fill: '#7B95B8', highlight: '#EDF3FC' },
      { fill: '#C7826B', highlight: '#FDF0EB' },
    ],
  },
  apricot: {
    name: 'Warm Apricot Garden',
    bg: '#FBF7F3',
    surface: '#FFFFFF',
    softSurface: '#F4EAE0',
    ink: '#2B211B',
    muted: '#6F5E53',
    accent: '#B97852',
    accentDeep: '#8E5636',
    accentSoft: '#F3DFD1',
    sage: '#728B76',
    gold: '#C99848',
    border: 'rgba(185, 120, 82, 0.22)',
    balloons: [
      { fill: '#C47E54', highlight: '#FFF1E8' },
      { fill: '#728B76', highlight: '#ECF5EE' },
      { fill: '#D5A24A', highlight: '#FFF7E3' },
      { fill: '#7F8FB3', highlight: '#EEF2FC' },
    ],
  },
};

/**
 * ============================================================================
 * SUBTLE WEB AUDIO CELEBRATION CHIME (OPTIONAL, ZERO EXTERNAL FILES)
 * ============================================================================
 */
function useCelebrationAudio() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef(null);
  const timerRef = useRef(null);

  const playNotes = (ctx, notes) => {
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.16);
      gain.gain.setValueAtTime(0.0001, now + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.032, now + i * 0.16 + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.16 + 2.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.16);
      osc.stop(now + i * 0.16 + 2.7);
    });
  };

  const start = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      if (ctxRef.current.state === 'suspended') ctxRef.current.resume();

      const chords = [
        [392.0, 493.88, 587.33, 783.99],
        [329.63, 392.0, 493.88, 659.25],
        [261.63, 329.63, 392.0, 523.25],
        [293.66, 369.99, 440.0, 587.33],
      ];
      let idx = 0;
      playNotes(ctxRef.current, chords[0]);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        idx = (idx + 1) % chords.length;
        if (ctxRef.current) playNotes(ctxRef.current, chords[idx]);
      }, 3200);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const stop = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPlaying(false);
  };

  const toggle = () => (playing ? stop() : start());
  usePauseOnPageHidden(stop);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (ctxRef.current) ctxRef.current.close().catch(() => {});
    };
  }, []);

  return { playing, toggle, start };
}

/**
 * ============================================================================
 * GLOSSY FLYING BALLOON SVG & ANIMATED BALLOON/CONFETTI LAYER
 * ============================================================================
 */
function GlossyBalloonSVG({ fill, highlight, stringColor, size = 56, uid = 'bal' }) {
  const gradId = `wisteria-bal-${uid}-${fill.replace('#', '')}`;
  return (
    <svg
      width={size}
      height={Math.round(size * 1.8)}
      viewBox="0 0 76 138"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-sm"
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="26%" r="72%">
          <stop offset="0%" stopColor={highlight} stopOpacity="0.98" />
          <stop offset="46%" stopColor={fill} stopOpacity="0.95" />
          <stop offset="100%" stopColor={fill} stopOpacity="0.84" />
        </radialGradient>
      </defs>
      <path
        d="M38 78 C32 93, 44 106, 37 121 C33 129, 40 134, 38 137"
        stroke={stringColor}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path d="M34.5 76.5 L41.5 76.5 L39.5 80.5 L36.5 80.5 Z" fill={fill} />
      <path
        d="M38 6 C55.5 6, 69 20, 69 39.5 C69 58.5, 53 73, 38 76.5 C23 73, 7 58.5, 7 39.5 C7 20, 20.5 6, 38 6 Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M22 19 C17.5 25.5, 16 33, 18 41"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.58"
      />
    </svg>
  );
}

function FlyingBalloonsOverlay({ theme }) {
  const ambientList = useMemo(
    () => [
      { id: 'w-amb-1', left: 6, size: 42, duration: 22, delay: 0, drift: 24, rotate: 7, idx: 0 },
      { id: 'w-amb-2', left: 19, size: 34, duration: 26, delay: 5, drift: -22, rotate: -6, idx: 1 },
      { id: 'w-amb-3', left: 81, size: 40, duration: 24, delay: 2.5, drift: -26, rotate: 8, idx: 2 },
      { id: 'w-amb-4', left: 92, size: 36, duration: 28, delay: 8, drift: 20, rotate: -7, idx: 3 },
    ],
    []
  );

  return (
    <div className="fixed inset-0 z-30 pointer-events-none overflow-hidden" aria-hidden="true">
      {ambientList.map((balloon) => {
        const tone = theme.balloons[balloon.idx % theme.balloons.length];
        return (
          <div
            key={balloon.id}
            className="absolute animate-wisteria-ambient"
            style={{
              left: `${balloon.left}%`,
              bottom: '-150px',
              opacity: 0.4,
              '--bal-dur': `${balloon.duration}s`,
              '--bal-delay': `${balloon.delay}s`,
              '--bal-drift': `${balloon.drift}px`,
              '--bal-rot': `${balloon.rotate}deg`,
            }}
          >
            <GlossyBalloonSVG uid={balloon.id} fill={tone.fill} highlight={tone.highlight} stringColor={theme.muted} size={balloon.size} />
          </div>
        );
      })}
    </div>
  );
}

/**
 * ============================================================================
 * BOTANICAL WISTERIA & STARLIGHT DIVIDER
 * ============================================================================
 */
function WisteriaBotanicalRule({ color, secondary }) {
  return (
    <div className="flex items-center justify-center gap-3 my-5" aria-hidden="true">
      <span className="h-[1px] w-10 sm:w-16 opacity-50" style={{ backgroundColor: color }} />
      <svg width="28" height="22" viewBox="0 0 28 22" fill="none">
        <path
          d="M14 2C14 7 18 11 23 11C18 11 14 15 14 20C14 15 10 11 5 11C10 11 14 7 14 2Z"
          stroke={color}
          strokeWidth="1.2"
        />
        <circle cx="14" cy="11" r="2" fill={secondary || color} />
        <circle cx="4" cy="11" r="1.2" fill={secondary || color} opacity="0.7" />
        <circle cx="24" cy="11" r="1.2" fill={secondary || color} opacity="0.7" />
      </svg>
      <span className="h-[1px] w-10 sm:w-16 opacity-50" style={{ backgroundColor: color }} />
    </div>
  );
}

/**
 * ============================================================================
 * 1. FULL-BLEED OPENING GATE ("Hold for a moment and make a wish" / "Skip ›")
 * ============================================================================
 */
function OpeningWishGate({ data, theme, dismissed, onDismiss }) {
  const [progress, setProgress] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const holdIntervalRef = useRef(null);

  const startHold = () => {
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    holdIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(holdIntervalRef.current);
          onDismiss();
          return 100;
        }
        return prev + 4;
      });
    }, 35);
  };

  const stopHold = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setProgress((prev) => (prev < 100 ? 0 : 100));
  };

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center transition-all duration-900 ease-out overflow-hidden ${
        dismissed
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
      style={{ backgroundColor: '#231D2C', color: '#FAF8FC' }}
      aria-hidden={dismissed}
    >
      {/* Full-bleed Birthday Garden Backdrop */}
      {!imgFailed && (
        <img
          src={data.gateBackdropImage}
          alt=""
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-40 animate-wisteria-slowzoom"
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(44, 35, 58, 0.58) 0%, rgba(25, 20, 34, 0.88) 100%)',
        }}
      />

      {/* Rising Balloons Behind Gate */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-[12%] animate-wisteria-ambient"
          style={{
            bottom: '-140px',
            opacity: 0.7,
            '--bal-dur': '14s',
            '--bal-delay': '0s',
            '--bal-drift': '24px',
            '--bal-rot': '7deg',
          }}
        >
          <GlossyBalloonSVG
            uid="gate-b1"
            fill={theme.balloons[0].fill}
            highlight={theme.balloons[0].highlight}
            stringColor="#E9E2F3"
            size={54}
          />
        </div>
        <div
          className="absolute right-[14%] animate-wisteria-ambient"
          style={{
            bottom: '-140px',
            opacity: 0.7,
            '--bal-dur': '16s',
            '--bal-delay': '1.6s',
            '--bal-drift': '-24px',
            '--bal-rot': '-8deg',
          }}
        >
          <GlossyBalloonSVG
            uid="gate-b2"
            fill={theme.balloons[2].fill}
            highlight={theme.balloons[2].highlight}
            stringColor="#E9E2F3"
            size={48}
          />
        </div>
      </div>

      {/* Top-right Skip › button */}
      <button
        type="button"
        onClick={onDismiss}
        className="fixed top-6 right-6 z-20 inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs tracking-[0.2em] uppercase text-white/80 hover:text-white border border-white/25 backdrop-blur-xs transition-colors cursor-pointer"
      >
        <span>Skip</span>
        <span aria-hidden="true">›</span>
      </button>

      {/* Center Hold-to-Wish Ritual */}
      <div className="relative z-10 max-w-md w-full flex flex-col items-center">
        <span className="text-[11px] uppercase tracking-[0.3em] text-purple-200/80 mb-3">
          {data.milestoneBadge}
        </span>

        <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight mb-3">
          {data.celebrantFirstName}’s 8th Birthday
        </h1>

        <p className="font-serif italic text-lg sm:text-xl text-purple-100/90 mb-8">
          {data.eyebrowGate}
        </p>

        {/* Hold or Tap Button with Circular Ring */}
        <button
          type="button"
          onMouseDown={startHold}
          onMouseUp={stopHold}
          onMouseLeave={stopHold}
          onTouchStart={startHold}
          onTouchEnd={stopHold}
          onClick={onDismiss}
          className="group relative w-28 h-28 rounded-full flex flex-col items-center justify-center border border-amber-200/60 bg-white/10 backdrop-blur-md transition-transform duration-300 hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            boxShadow: `0 0 ${18 + progress * 0.25}px rgba(212, 168, 87, 0.35)`,
          }}
          aria-label="Hold for a moment and make a wish to open invitation"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            className="mb-1 text-amber-200"
          >
            <path
              d="M12 2.5C9.5 6 7 8.2 7 11.8C7 14.8 9.2 17 12 17C14.8 17 17 14.8 17 11.8C17 8.2 14.5 6 12 2.5Z"
              fill="currentColor"
              opacity="0.9"
            />
            <path
              d="M12 17V21.5M9.5 21.5H14.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-[10px] uppercase tracking-[0.22em] text-white/95">
            Make a Wish
          </span>
        </button>

        <p className="mt-5 text-xs tracking-[0.2em] uppercase text-white/65">
          Tap or hold to enter the garden
        </p>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * 2. HERO OPENING ("Dear family and friends · You are invited...")
 * ============================================================================
 */
function HeroOpening({ data, theme }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <header className="relative pt-24 pb-16 sm:pt-32 sm:pb-24 px-6 text-center overflow-hidden">
      <div className="max-w-3xl mx-auto">
        <p
          className="text-[11px] sm:text-xs uppercase tracking-[0.32em] mb-4"
          style={{ color: theme.muted }}
        >
          {data.heroEyebrow}
        </p>

        <p
          className="font-serif italic text-xl sm:text-2xl mb-3"
          style={{ color: theme.accent }}
        >
          {data.heroLead}
        </p>

        <h1
          className="font-serif text-5xl sm:text-7xl font-normal tracking-tight leading-[1.06] mb-3"
          style={{ color: theme.ink }}
        >
          {data.celebrantFirstName}
        </h1>

        <p
          className="text-xs uppercase tracking-[0.28em] font-medium mb-6"
          style={{ color: theme.accentDeep }}
        >
          {data.milestoneBadge}
        </p>

        <WisteriaBotanicalRule color={theme.accent} secondary={theme.gold} />

        {/* Date, Time & Venue Line */}
        <div
          className="mt-4 mb-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm uppercase tracking-[0.22em]"
          style={{ color: theme.muted }}
        >
          <span>{data.eventDateFormatted}</span>
          <span style={{ color: theme.accent }}>·</span>
          <span>{data.eventTimeFormatted}</span>
          <span style={{ color: theme.accent }}>·</span>
          <span>{data.venueName}</span>
        </div>

        {/* Arched Garden Birthday Keepsake Photo + Floating Balloons */}
        <div className="relative mx-auto max-w-sm sm:max-w-md">
          <div
            className="pointer-events-none hidden sm:block absolute -left-14 top-12 z-20 animate-wisteria-float"
            aria-hidden="true"
          >
            <GlossyBalloonSVG
              uid="hero-l"
              fill={theme.balloons[0].fill}
              highlight={theme.balloons[0].highlight}
              stringColor={theme.muted}
              size={52}
            />
          </div>

          <div
            className="pointer-events-none hidden sm:block absolute -right-14 bottom-14 z-20 animate-wisteria-float-slow"
            aria-hidden="true"
          >
            <GlossyBalloonSVG
              uid="hero-r"
              fill={theme.balloons[2].fill}
              highlight={theme.balloons[2].highlight}
              stringColor={theme.muted}
              size={48}
            />
          </div>

          <div
            className="p-3 sm:p-4 rounded-t-[180px] rounded-b-3xl border shadow-sm"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
            }}
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[166px] rounded-b-2xl bg-stone-100">
              {!imgErr ? (
                <img
                  src={data.heroImage}
                  alt={`${data.celebrantFirstName} celebrating his 8th birthday`}
                  onError={() => setImgErr(true)}
                  className="w-full h-full object-cover object-center animate-wisteria-slowzoom"
                  style={{ objectPosition: 'center 38%' }}
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center font-serif italic text-2xl"
                  style={{ color: theme.accent }}
                >
                  {data.celebrantFullName}
                </div>
              )}

              <div
                className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.2em] backdrop-blur-md border text-white"
                style={{ backgroundColor: `${theme.accentDeep}CC`, borderColor: 'rgba(255,255,255,.35)' }}
              >
                {data.milestoneBadge}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * ============================================================================
 * 3. WELCOME & FAMILY BLESSING ("A joyful day beneath the open sky")
 * ============================================================================
 */
function WelcomeAndHosts({ data, theme }) {
  return (
    <section id="welcome" className="py-16 sm:py-24 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <p
          className="text-[11px] uppercase tracking-[0.3em] mb-2"
          style={{ color: theme.accent }}
        >
          Welcome Note
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-normal mb-5">
          {data.welcomeHeading}
        </h2>
        <p
          className="text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-12"
          style={{ color: theme.muted }}
        >
          {data.welcomeBody}
        </p>

        {/* Two-Column Family Hosts Card ("With love from Mom & Dad") */}
        <div
          className="rounded-3xl p-6 sm:p-10 border text-center"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
          }}
        >
          <p
            className="font-serif italic text-lg sm:text-xl mb-6"
            style={{ color: theme.accent }}
          >
            With love from Mom &amp; Dad
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            {data.hosts.map((host, i) => (
              <div
                key={i}
                className="rounded-2xl p-6 border"
                style={{
                  backgroundColor: theme.softSurface,
                  borderColor: theme.border,
                }}
              >
                <p
                  className="text-[10px] uppercase tracking-[0.26em] mb-1.5"
                  style={{ color: theme.accentDeep }}
                >
                  {host.label}
                </p>
                <h3 className="font-serif text-2xl mb-2">{host.name}</h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.muted }}>
                  {host.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * 4. SAVE THE DATE KEEPSAKE CARD + SECRET QUEST & DRESS CODE
 * ============================================================================
 */
function SaveTheDateKeepsake({ data, theme }) {
  const [revealed, setRevealed] = useState(false);

  const handleUnveil = () => {
    setRevealed(true);
  };

  return (
    <section className="py-14 sm:py-20 px-6">
      <div className="max-w-xl mx-auto text-center">
        <p
          className="font-serif italic text-lg sm:text-xl mb-1"
          style={{ color: theme.accent }}
        >
          A little date to keep
        </p>
        <h2 className="text-[11px] uppercase tracking-[0.3em] mb-7" style={{ color: theme.muted }}>
          Save the Date
        </h2>

        <div
          className="rounded-3xl p-8 sm:p-11 border shadow-xs transition-all duration-500"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
          }}
        >
          <p
            className="text-[10px] uppercase tracking-[0.28em] mb-2"
            style={{ color: theme.muted }}
          >
            {data.milestoneBadge}
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl mb-6">
            {data.celebrantFirstName}’s Garden Birthday
          </h3>

          {!revealed ? (
            <div className="py-3">
              <button
                type="button"
                onClick={handleUnveil}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.22em] text-white transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                style={{ backgroundColor: theme.accent }}
              >
                <span>Tap to Reveal Date &amp; Secret Quest</span>
              </button>
              <p className="mt-3 font-serif italic text-xs" style={{ color: theme.muted }}>
                Unlocks exact time, courtyard &amp; explorer dress code
              </p>
            </div>
          ) : (
            <div className="space-y-4 animate-wisteria-fade">
              <div
                className="inline-block px-6 py-2 rounded-full border font-serif text-xl sm:text-2xl"
                style={{
                  backgroundColor: theme.softSurface,
                  borderColor: theme.accent,
                }}
              >
                {data.eventDateFormatted} · {data.eventDayOfWeek}
              </div>
              <p className="text-xs uppercase tracking-[0.22em]" style={{ color: theme.muted }}>
                {data.eventTimeFormatted} · {data.venueName}
              </p>
              <div
                className="mt-4 p-4 rounded-2xl border text-xs leading-relaxed text-left"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.ink,
                }}
              >
                <span
                  className="block text-[10px] uppercase tracking-[0.24em] font-semibold mb-1"
                  style={{ color: theme.accentDeep }}
                >
                  Unlocked Dispatch
                </span>
                {data.secretQuestCode}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * 5. INTERACTIVE BIRTHDAY WISH / CANDLE RITUAL ("A little wish")
 * ============================================================================
 */
function BirthdayCandleRitual({ data, theme }) {
  const candleCount = 8;
  const [litCandles, setLitCandles] = useState([true, true, true, true, true, true, true, true]);
  const [wishMade, setWishMade] = useState(false);

  const toggleCandle = (idx) => {
    setLitCandles((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      if (next.every(Boolean)) {
        setWishMade(true);
      }
      return next;
    });
  };

  const lightAllCandles = () => {
    setLitCandles(Array(candleCount).fill(true));
    setWishMade(true);
  };

  return (
    <section
      className="py-16 sm:py-24 px-6 border-y"
      style={{
        backgroundColor: theme.softSurface,
        borderColor: theme.border,
      }}
    >
      <div className="max-w-2xl mx-auto text-center">
        <p
          className="font-serif italic text-xl mb-1"
          style={{ color: theme.accent }}
        >
          {data.wishPromptTitle}
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl font-normal mb-3">
          Make a wish &amp; light the candles
        </h2>
        <p className="text-xs sm:text-sm mb-8" style={{ color: theme.muted }}>
          {data.wishPromptSubtitle}
        </p>

        {/* 8 Interactive Candles Row */}
        <div
          className="rounded-3xl p-6 sm:p-8 border mb-6"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
          }}
        >
          <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-5 py-3">
            {litCandles.map((isLit, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleCandle(idx)}
                className="group flex flex-col items-center focus:outline-none cursor-pointer transition-transform hover:-translate-y-1"
                aria-label={`Candle ${idx + 1} (${isLit ? 'lit' : 'unlit'})`}
              >
                {/* Flame */}
                <span
                  className={`w-3.5 h-5 rounded-full mb-1 transition-all duration-300 ${
                    isLit ? 'opacity-100 scale-100 animate-wisteria-flame' : 'opacity-15 scale-50'
                  }`}
                  style={{
                    background:
                      'radial-gradient(circle at 50% 65%, #FFFBEB 0%, #FBBF24 55%, #EA580C 100%)',
                    boxShadow: isLit ? '0 0 14px rgba(251, 191, 36, 0.85)' : 'none',
                  }}
                />
                {/* Wax stick */}
                <span
                  className="w-4 sm:w-5 h-12 sm:h-14 rounded-t-md rounded-b-sm border"
                  style={{
                    backgroundColor: idx % 2 === 0 ? theme.accentSoft : '#FFF9EC',
                    borderColor: theme.accent,
                  }}
                />
                <span className="mt-1.5 text-[10px] tracking-widest" style={{ color: theme.muted }}>
                  0{idx + 1}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={lightAllCandles}
              className="px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.2em] text-white transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              style={{ backgroundColor: theme.accent }}
            >
              Light All 8 Candles
            </button>
          </div>

          {wishMade && (
            <p
              className="mt-5 font-serif italic text-base sm:text-lg animate-wisteria-fade"
              style={{ color: theme.accentDeep }}
            >
              Wish sent into the garden breeze!
            </p>
          )}
        </div>

        <blockquote className="font-serif italic text-xl sm:text-2xl leading-relaxed">
          {data.wishBlessing}
        </blockquote>
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * 6. LIVE COUNTDOWN ("Until we celebrate together" + .ICS CALENDAR EXPORT)
 * ============================================================================
 */
function LiveCountdown({ data, theme }) {
  const [nowMs, setNowMs] = useState(null);
  const [savedIcs, setSavedIcs] = useState(false);

  useEffect(() => {
    const updateCountdown = () => setNowMs(Date.now());
    updateCountdown();
    const id = setInterval(updateCountdown, 1000);
    return () => clearInterval(id);
  }, []);

  const diff = nowMs === null
    ? 0
    : Math.max(0, new Date(data.eventDateISO).getTime() - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  const handleAddToCalendar = () => {
    const start = new Date(data.eventDateISO);
    const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wisteria Garden Boy Birthday//EN',
      'BEGIN:VEVENT',
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${data.celebrantFirstName}'s ${data.milestoneNumber}th Birthday Celebration`,
      `DESCRIPTION:${data.welcomeBody}`,
      `LOCATION:${data.venueName}, ${data.venueAddress}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.celebrantFirstName.toLowerCase()}-8th-birthday.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSavedIcs(true);
    setTimeout(() => setSavedIcs(false), 3000);
  };

  const blocks = [
    { label: 'Days', val: days },
    { label: 'Hours', val: hours },
    { label: 'Minutes', val: minutes },
    { label: 'Seconds', val: seconds },
  ];

  return (
    <section id="countdown" className="py-16 sm:py-24 px-6 text-center">
      <div className="max-w-2xl mx-auto">
        <p
          className="font-serif italic text-xl mb-1"
          style={{ color: theme.accent }}
        >
          Until we celebrate together
        </p>
        <h2 className="text-[11px] uppercase tracking-[0.3em] mb-9" style={{ color: theme.muted }}>
          Countdown to Level 08
        </h2>

        <div className="grid grid-cols-4 gap-3 sm:gap-5 max-w-lg mx-auto mb-8">
          {blocks.map((b) => (
            <div
              key={b.label}
              className="rounded-2xl py-4 sm:py-6 px-2 border"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div className="font-serif text-3xl sm:text-5xl tabular-nums">
                {String(b.val).padStart(2, '0')}
              </div>
              <div
                className="text-[10px] uppercase tracking-[0.22em] mt-2"
                style={{ color: theme.muted }}
              >
                {b.label}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAddToCalendar}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border text-xs uppercase tracking-[0.2em] transition-colors hover:opacity-85 cursor-pointer"
          style={{
            borderColor: theme.ink,
            color: theme.ink,
          }}
        >
          <span>Add to calendar (.ics)</span>
        </button>

        {savedIcs && (
          <p className="mt-3 text-xs" style={{ color: theme.accentDeep }}>
            Calendar file downloaded!
          </p>
        )}
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * 7. MEMORY REELS ("Our story · Little moments, softly held" + LIGHTBOX)
 * ============================================================================
 */
function MemoryReelsGallery({ data, theme }) {
  const [activeReel, setActiveReel] = useState(null);

  return (
    <section id="gallery" className="py-16 sm:py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <p
            className="font-serif italic text-xl mb-1"
            style={{ color: theme.accent }}
          >
            Our story
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal">
            Little moments, softly held
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data.memoryReels.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveReel(item)}
              className="group text-left rounded-2xl p-3.5 border transition-all duration-300 hover:-translate-y-1 cursor-pointer focus:outline-none"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div className="aspect-[4/5] w-full overflow-hidden rounded-xl mb-3.5 bg-stone-100">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <span
                className="block text-[10px] uppercase tracking-[0.24em] mb-1"
                style={{ color: theme.accent }}
              >
                {item.tag}
              </span>
              <h3 className="font-serif text-lg leading-snug mb-1">{item.title}</h3>
              <p className="text-xs leading-relaxed line-clamp-2" style={{ color: theme.muted }}>
                {item.caption}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeReel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={() => setActiveReel(null)}
        >
          <div
            className="relative max-w-lg w-full rounded-3xl p-5 sm:p-6 border shadow-2xl"
            style={{
              backgroundColor: theme.bg,
              borderColor: theme.border,
              color: theme.ink,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveReel(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close photo lightbox"
            >
              ✕
            </button>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl mb-4">
              <img
                src={activeReel.image}
                alt={activeReel.title}
                className="w-full h-full object-cover"
              />
            </div>
            <span
              className="text-[10px] uppercase tracking-[0.25em]"
              style={{ color: theme.accent }}
            >
              {activeReel.tag}
            </span>
            <h3 className="font-serif text-2xl mt-1 mb-2">{activeReel.title}</h3>
            <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
              {activeReel.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * ============================================================================
 * 8. THE VENUE & 4-STAGE ADVENTURE SCHEDULE ("A sunlit garden gathering")
 * ============================================================================
 */
function VenueAndSchedule({ data, theme }) {
  const [venueModalOpen, setVenueModalOpen] = useState(false);
  const [venueImgErr, setVenueImgErr] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyAddr = () => {
    navigator.clipboard?.writeText(`${data.venueName}, ${data.venueAddress}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <section
      id="schedule"
      className="py-16 sm:py-24 px-6 border-t"
      style={{ borderColor: theme.border }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <p
            className="font-serif italic text-xl mb-1"
            style={{ color: theme.accent }}
          >
            A sunlit garden gathering
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal">
            Venue &amp; Adventure Schedule
          </h2>
        </div>

        {/* Venue Card */}
        <div
          className="rounded-3xl overflow-hidden border grid grid-cols-1 md:grid-cols-2 mb-14"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
          }}
        >
          <div className="aspect-[4/3] md:aspect-auto min-h-[220px] bg-stone-100 overflow-hidden">
            {!venueImgErr ? (
              <img
                src={data.venueImage}
                alt={data.venueName}
                onError={() => setVenueImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-serif italic">
                {data.venueName}
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-center">
            <span
              className="text-[10px] uppercase tracking-[0.26em] mb-1.5"
              style={{ color: theme.accent }}
            >
              {data.eventDateFormatted} · {data.eventTimeFormatted}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl mb-2">{data.venueName}</h3>
            <p className="text-xs sm:text-sm mb-6" style={{ color: theme.muted }}>
              {data.venueAddress}
            </p>
            <div>
              <button
                type="button"
                onClick={() => setVenueModalOpen(true)}
                className="px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: theme.accent }}
              >
                View the venue
              </button>
            </div>
          </div>
        </div>

        {/* 4-Stage Adventure Schedule */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {data.schedule.map((slot, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-6 border"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[10px] uppercase tracking-[0.24em] font-semibold"
                  style={{ color: theme.accent }}
                >
                  {slot.stage}
                </span>
                <span className="text-xs tracking-wider" style={{ color: theme.muted }}>
                  {slot.time}
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl mb-1.5">{slot.title}</h3>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.muted }}>
                {slot.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Venue Directions Modal */}
      {venueModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => setVenueModalOpen(false)}
        >
          <div
            className="relative max-w-md w-full rounded-3xl p-6 sm:p-8 border shadow-2xl"
            style={{
              backgroundColor: theme.bg,
              borderColor: theme.border,
              color: theme.ink,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setVenueModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
              aria-label="Close venue modal"
            >
              ✕
            </button>
            <p
              className="text-[10px] uppercase tracking-[0.26em] mb-1"
              style={{ color: theme.accent }}
            >
              Directions &amp; Courtyard Entry
            </p>
            <h3 className="font-serif text-2xl mb-1">{data.venueName}</h3>
            <p className="text-xs sm:text-sm mb-5" style={{ color: theme.muted }}>
              {data.venueAddress}
            </p>

            <div
              className="rounded-2xl p-4 border mb-5 text-xs"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              Garden Gate 02 opens at 3:45 PM with stroller &amp; family parking right beside the wisteria pergola.
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={data.venueMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center px-5 py-3 rounded-full text-xs uppercase tracking-[0.2em] text-white"
                style={{ backgroundColor: theme.accent }}
              >
                Open in Maps
              </a>
              <button
                type="button"
                onClick={copyAddr}
                className="px-5 py-3 rounded-full border text-xs uppercase tracking-[0.2em] cursor-pointer"
                style={{ borderColor: theme.border }}
              >
                {copied ? 'Copied!' : 'Copy Address'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * ============================================================================
 * 9. WISH LANTERNS & LIVE WISH WALL ("A light for Aarav")
 * ============================================================================
 */
function WishLanternsAndWall({ data, theme, wishes }) {
  const [litLanternIds, setLitLanternIds] = useState({ 1: true, 2: false, 3: false });
  const lanterns = [
    { id: 1, title: 'Lantern I · Courage' },
    { id: 2, title: 'Lantern II · Wonder' },
    { id: 3, title: 'Lantern III · Joy' },
  ];

  const handleToggleLantern = (id) => {
    setLitLanternIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="wishes"
      className="py-16 sm:py-24 px-6 border-t"
      style={{ borderColor: theme.border }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <p
            className="font-serif italic text-xl mb-1"
            style={{ color: theme.accent }}
          >
            A light for {data.celebrantFirstName}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal mb-2">
            Leave a birthday wish by lantern light
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: theme.muted }}>
            Tap a garden lantern to glow, or send a note in the RSVP below to pin it to the wall
          </p>
        </div>

        {/* Clickable Wish Lanterns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {lanterns.map((l) => {
            const active = !!litLanternIds[l.id];
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => handleToggleLantern(l.id)}
                className="rounded-2xl p-5 border text-center transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? theme.surface : theme.softSurface,
                  borderColor: active ? theme.gold : theme.border,
                  boxShadow: active ? '0 8px 24px rgba(197, 155, 82, 0.18)' : 'none',
                }}
              >
                <div
                  className="w-9 h-11 mx-auto rounded-lg mb-2.5 flex items-center justify-center border transition-colors"
                  style={{
                    backgroundColor: active ? '#FEF3C7' : theme.bg,
                    borderColor: active ? theme.gold : theme.border,
                  }}
                >
                  <span
                    className="w-2.5 h-3.5 rounded-full"
                    style={{
                      backgroundColor: active ? '#F59E0B' : theme.muted,
                      opacity: active ? 1 : 0.45,
                    }}
                  />
                </div>
                <p className="font-serif text-lg">{l.title}</p>
                <span className="text-[10px] uppercase tracking-[0.22em]" style={{ color: theme.accent }}>
                  {active ? 'Glowing Skyward' : 'Tap to Light'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Wish Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {wishes.map((w) => (
            <div
              key={w.id}
              className="rounded-2xl p-5 border flex flex-col justify-between"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div>
                <span
                  className="inline-block text-[10px] uppercase tracking-[0.22em] px-2.5 py-0.5 rounded-full mb-3"
                  style={{
                    backgroundColor: theme.softSurface,
                    color: theme.accentDeep,
                  }}
                >
                  {w.tag}
                </span>
                <p className="font-serif italic text-base sm:text-lg leading-relaxed mb-4">
                  “{w.message}”
                </p>
              </div>
              <p className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
                — {w.author}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * 10. RSVP SECTION ("Kindly reply · Join us in the celebration")
 * ============================================================================
 */
function RsvpKeepsakeSection({ data, theme, onAddWish }) {
  const [name, setName] = useState('');
  const [kids, setKids] = useState('1');
  const [adults, setAdults] = useState('2');
  const [status, setStatus] = useState('attending');
  const [selectedTag, setSelectedTag] = useState('Big Adventures');
  const [wishText, setWishText] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const wishTags = ['Big Adventures', 'Endless Joy', 'Rocket Fuel', 'Sweet Cake'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name or family name.');
      return;
    }
    setError('');
    setDone(true);

    if (wishText.trim() && onAddWish) {
      onAddWish({
        id: `wish-${Date.now()}`,
        author: name.trim(),
        tag: selectedTag,
        message: wishText.trim(),
      });
    }
  };

  return (
    <section
      id="rsvp"
      className="py-16 sm:py-24 px-6 border-t"
      style={{ borderColor: theme.border }}
    >
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-10">
          <p
            className="font-serif italic text-xl mb-1"
            style={{ color: theme.accent }}
          >
            Kindly reply
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal">
            Join us in the celebration
          </h2>
        </div>

        <div
          className="rounded-3xl p-6 sm:p-10 border shadow-xs"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
          }}
        >
          {!done ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="wisteria-rsvp-name"
                  className="block text-[11px] uppercase tracking-[0.22em] mb-2"
                  style={{ color: theme.muted }}
                >
                  Guest or Family Name
                </label>
                <input
                  id="wisteria-rsvp-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. The Sharma Family"
                  className="w-full rounded-xl px-4 py-3 text-sm border focus:outline-none"
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                    color: theme.ink,
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="wisteria-kids"
                    className="block text-[11px] uppercase tracking-[0.2em] mb-2"
                    style={{ color: theme.muted }}
                  >
                    Kids
                  </label>
                  <select
                    id="wisteria-kids"
                    value={kids}
                    onChange={(e) => setKids(e.target.value)}
                    className="w-full rounded-xl px-3.5 py-3 text-sm border focus:outline-none cursor-pointer"
                    style={{
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.ink,
                    }}
                  >
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Kid' : 'Kids'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="wisteria-adults"
                    className="block text-[11px] uppercase tracking-[0.2em] mb-2"
                    style={{ color: theme.muted }}
                  >
                    Adults
                  </label>
                  <select
                    id="wisteria-adults"
                    value={adults}
                    onChange={(e) => setAdults(e.target.value)}
                    className="w-full rounded-xl px-3.5 py-3 text-sm border focus:outline-none cursor-pointer"
                    style={{
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.ink,
                    }}
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Adult' : 'Adults'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Response Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus('attending')}
                  className="p-3.5 rounded-xl border text-left text-xs uppercase tracking-[0.16em] transition-all cursor-pointer"
                  style={{
                    backgroundColor: status === 'attending' ? theme.softSurface : 'transparent',
                    borderColor: status === 'attending' ? theme.accent : theme.border,
                  }}
                >
                  Joyfully Attending
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('regrets')}
                  className="p-3.5 rounded-xl border text-left text-xs uppercase tracking-[0.16em] transition-all cursor-pointer"
                  style={{
                    backgroundColor: status === 'regrets' ? theme.softSurface : 'transparent',
                    borderColor: status === 'regrets' ? theme.accent : theme.border,
                  }}
                >
                  Sending Wishes Only
                </button>
              </div>

              {/* Quick Wish Tag Pills */}
              <div>
                <span
                  className="block text-[11px] uppercase tracking-[0.2em] mb-2"
                  style={{ color: theme.muted }}
                >
                  Wish Tag (Posts to Wall)
                </span>
                <div className="flex flex-wrap gap-2">
                  {wishTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className="px-3 py-1 rounded-full text-xs border cursor-pointer transition-colors"
                      style={{
                        backgroundColor: selectedTag === tag ? theme.accentSoft : 'transparent',
                        borderColor: selectedTag === tag ? theme.accent : theme.border,
                        color: selectedTag === tag ? theme.accentDeep : theme.muted,
                      }}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="wisteria-wish"
                  className="block text-[11px] uppercase tracking-[0.2em] mb-2"
                  style={{ color: theme.muted }}
                >
                  Birthday Wish or Snack Note
                </label>
                <textarea
                  id="wisteria-wish"
                  rows={3}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder={`Write a birthday wish for ${data.celebrantFirstName}...`}
                  className="w-full rounded-xl px-4 py-3 text-sm border focus:outline-none resize-none"
                  style={{
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                    color: theme.ink,
                  }}
                />
              </div>

              {error && <p className="text-xs text-rose-700">{error}</p>}

              <button
                type="submit"
                className="w-full py-3.5 rounded-full text-xs uppercase tracking-[0.22em] text-white transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                style={{ backgroundColor: theme.accent }}
              >
                Send RSVP &amp; Wish
              </button>
            </form>
          ) : (
            <div className="py-6 text-center space-y-4 animate-wisteria-fade">
              <p
                className="font-serif italic text-xl"
                style={{ color: theme.accent }}
              >
                Thank you, {name}!
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl">
                {status === 'attending'
                  ? `See you in the garden (${kids} ${Number(kids) === 1 ? 'kid' : 'kids'}, ${adults} ${Number(adults) === 1 ? 'adult' : 'adults'})`
                  : `Your wish is glowing for ${data.celebrantFirstName}`}
              </h3>
              <p className="text-xs sm:text-sm max-w-sm mx-auto" style={{ color: theme.muted }}>
                {wishText.trim()
                  ? 'Your birthday wish has been pinned to the Wish Wall above.'
                  : `We look forward to celebrating ${data.celebrantFirstName} turning eight.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDone(false);
                  setWishText('');
                }}
                className="text-xs uppercase tracking-[0.2em] underline underline-offset-4 cursor-pointer"
                style={{ color: theme.accentDeep }}
              >
                Send another reply
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * 11. CLOSING BLESSING & FOOTER
 * ============================================================================
 */
function ClosingFooter({ data, theme }) {
  return (
    <footer
      className="py-16 sm:py-24 px-6 text-center border-t"
      style={{
        backgroundColor: theme.softSurface,
        borderColor: theme.border,
      }}
    >
      <div className="max-w-xl mx-auto">
        <WisteriaBotanicalRule color={theme.accent} secondary={theme.gold} />
        <p className="font-serif italic text-2xl sm:text-3xl leading-relaxed my-4">
          “{data.closingQuote}”
        </p>
        <p
          className="text-xs uppercase tracking-[0.25em] mt-4"
          style={{ color: theme.muted }}
        >
          {data.closingSignoff} · {data.eventDateFormatted}
        </p>
      </div>
    </footer>
  );
}

/**
 * ============================================================================
 * MAIN APP EXPORT (SINGLE-FILE NEXT.JS-READY COMPONENT)
 * ============================================================================
 */
export default function AaravBirthdayInvitation({ initialData = DEFAULT_BOY_INVITATION_DATA }) {
  const [gateDismissed, setGateDismissed] = useState(false);
  const [inviteData, setInviteData] = useState(initialData);
  const [wishes, setWishes] = useState(initialData.initialWishes);

  useEffect(() => {
    const receivePersonalization = (event) => {
      if (event.origin !== window.location.origin || event.data?.type !== 'eventnova:personalize-preview') return;
      const details = event.data.details || {};
      const fullName = String(details.celebrantFullName || details.celebrant || '').trim();
      const age = String(details.age || '').trim();
      const story = String(details.story || details.description || '').trim();
      const hostName = String(details.hostName || details.host || details.invitationFrom || '').trim();
      const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(String(details.date || '')) ? new Date(`${details.date}T12:00:00+05:00`) : null;
      setInviteData((current) => ({
        ...current,
        ...(fullName ? { celebrantFullName: fullName, celebrantFirstName: fullName.split(/\s+/)[0] } : {}),
        ...(age ? {
          milestoneNumber: age,
          milestoneBadge: `LEVEL ${age.padStart(2, '0')} · TURNING ${age}`,
          heroLead: `You are invited to the Birthday Celebration of`,
        } : {}),
        ...(parsedDate && !Number.isNaN(parsedDate.getTime()) ? {
          eventDateFormatted: parsedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Karachi' }),
          eventDayOfWeek: parsedDate.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Karachi' }),
          eventDateISO: `${details.date}T${/^\d{1,2}:\d{2}$/.test(String(details.time || '')) ? details.time : '16:00'}:00`,
        } : details.date ? { eventDateFormatted: String(details.date) } : {}),
        ...(details.time ? { eventTimeFormatted: String(details.time) } : {}),
        ...(details.venueName || details.venue ? { venueName: String(details.venueName || details.venue) } : {}),
        ...(details.venueAddress ? { venueAddress: String(details.venueAddress) } : {}),
        ...(details.venueMapUrl || details.mapUrl ? { venueMapUrl: String(details.venueMapUrl || details.mapUrl) } : {}),
        ...(story ? { welcomeBody: story } : {}),
        ...(hostName ? { hosts: [{ label: 'HOSTED BY', name: hostName, note: '' }] } : {}),
      }));
    };
    window.addEventListener('message', receivePersonalization);
    if (new URLSearchParams(window.location.search).get('customize') === '1') window.parent.postMessage({ type: 'eventnova:preview-ready' }, window.location.origin);
    return () => window.removeEventListener('message', receivePersonalization);
  }, []);

  const theme = GARDEN_THEMES.wisteria;
  const { playing, toggle, start } = useCelebrationAudio();

  useEffect(() => {
    const id = 'wisteria-boy-birthday-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  const handleOpenGate = () => {
    setGateDismissed(true);
    start();
  };

  const handleAddWish = (newWish) => {
    setWishes((prev) => [newWish, ...prev]);
  };

  return (
    <div
      style={{
        backgroundColor: theme.bg,
        color: theme.ink,
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
      className="aarav-birthday-root min-h-screen transition-colors duration-500"
    >
      <style>{`
        .font-serif { font-family: 'Cormorant Garamond', Georgia, serif; }
        @keyframes wisteriaSlowZoom {
          0% { transform: scale(1) translate(0, 0); }
          50% { transform: scale(1.06) translate(-1%, -1%); }
          100% { transform: scale(1) translate(0, 0); }
        }
        .animate-wisteria-slowzoom {
          animation: wisteriaSlowZoom 22s ease-in-out infinite;
        }
        @keyframes wisteriaAmbient {
          0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
          12% { opacity: 0.55; }
          50% { transform: translate3d(var(--bal-drift), -58vh, 0) rotate(var(--bal-rot)); }
          90% { opacity: 0.45; }
          100% { transform: translate3d(calc(var(--bal-drift) * -0.5), -140vh, 0) rotate(calc(var(--bal-rot) * -1)); opacity: 0; }
        }
        .animate-wisteria-ambient {
          animation: wisteriaAmbient var(--bal-dur, 22s) linear var(--bal-delay, 0s) infinite;
        }
        @keyframes wisteriaFloat {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-12px) rotate(2.5deg); }
        }
        .animate-wisteria-float {
          animation: wisteriaFloat 5.5s ease-in-out infinite;
        }
        .animate-wisteria-float-slow {
          animation: wisteriaFloat 6.6s ease-in-out 1.4s infinite;
        }
        @keyframes wisteriaFlame {
          0%, 100% { transform: scale(1) rotate(-2deg); }
          50% { transform: scale(1.12) rotate(3deg); }
        }
        .animate-wisteria-flame {
          animation: wisteriaFlame 1.1s ease-in-out infinite;
        }
        @keyframes wisteriaFade {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-wisteria-fade {
          animation: wisteriaFade 0.5s ease-out forwards;
        }
      `}</style>

      {/* Flying Balloons Layer */}
      <FlyingBalloonsOverlay theme={theme} />

      {/* Top-Right Sound Control */}
      <div className="fixed top-5 right-5 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          className="h-9 px-3.5 rounded-full border backdrop-blur-md text-xs tracking-wider transition-transform hover:scale-105 cursor-pointer"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.82)',
            borderColor: theme.border,
            color: theme.ink,
          }}
        >
          {playing ? '♪ On' : '♪ Muted'}
        </button>
      </div>

      {/* 1. Full-Bleed Opening Wish Gate */}
      <OpeningWishGate
        data={inviteData}
        theme={theme}
        dismissed={gateDismissed}
        onDismiss={handleOpenGate}
      />

      {/* 2–11. Main Wisteria Garden Birthday Flow */}
      <main>
        <HeroOpening data={inviteData} theme={theme} />

        <WelcomeAndHosts data={inviteData} theme={theme} />

        <SaveTheDateKeepsake data={inviteData} theme={theme} />

        <BirthdayCandleRitual data={inviteData} theme={theme} />

        <LiveCountdown data={inviteData} theme={theme} />

        <MemoryReelsGallery data={inviteData} theme={theme} />

        <VenueAndSchedule data={inviteData} theme={theme} />

        <WishLanternsAndWall
          data={inviteData}
          theme={theme}
          wishes={wishes}
        />

        <RsvpKeepsakeSection
          data={inviteData}
          theme={theme}
          onAddWish={handleAddWish}
        />

        <ClosingFooter data={inviteData} theme={theme} />
      </main>

    </div>
  );
}
