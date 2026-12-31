'use client';
import { usePauseOnPageHidden } from '@/lib/use-auto-pause-audio';
import { useGeneratedInvitation, invitationTarget, invitationDate } from '../use-generated-invitation';

import React, { useState, useEffect, useRef, useMemo, useId } from 'react';
import './birthday.css';

const zoyaBirthdayPortrait =
  'https://img.magnific.com/free-photo/young-beautiful-woman-with-curly-hair-holiday-cap-holding-air-balloons-birthday-gift-smiling-with-happy-face-standing-light-wall_141793-56903.jpg?ga=GA1.1.2021805393.1796076272&semt=ais_hybrid&w=740&q=80';

const iconPaths = {
  MapPin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  Calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  Music: <><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></>,
  VolumeX: <><path d="M11 5 6 9H3v6h3l5 4zM22 9l-6 6m0-6 6 6"/></>,
  Sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Zm7 12 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></>,
  Check: <path d="m5 12 4 4L19 6"/>, X: <path d="m18 6-12 12M6 6l12 12"/>,
  ExternalLink: <><path d="M15 3h6v6m-11 5L21 3"/><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"/></>,
  Clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  Sliders: <><path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4"/></>,
  ChevronDown: <path d="m6 9 6 6 6-6"/>, Heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>,
  Copy: <><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
  CheckCircle2: <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></>,
};
function makeIcon(name) {
  return function Icon({ className = '', style, ...props }) {
    return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} style={style} {...props}>{iconPaths[name]}</svg>;
  };
}
const { MapPin, Calendar, Music, VolumeX, Sparkles, Check, X, ExternalLink, Clock, Sliders, ChevronDown, Heart, Copy, CheckCircle2 } = Object.fromEntries(Object.keys(iconPaths).map((name) => [name, makeIcon(name)]));

/**
 * ============================================================================
 * DESIGN TOKENS & DEFAULT TEMPLATE DATA
 * Structured cleanly so this data object can be extracted into a Next.js
 * config/CMS file (`data/invitation.ts`) when porting to Next.js App Router.
 * ============================================================================
 */
const DEFAULT_INVITATION_DATA = {
  celebrantFirstName: 'Zoya',
  celebrantFullName: 'Zoya Khan',
  milestoneLabel: 'Turning Twenty-Five',
  milestoneNumber: '25',
  monogram: 'Z · 25',
  eyebrowTop: 'Together with family & friends',
  heroEyebrow: 'THE BIRTHDAY CELEBRATION OF',
  eventDateISO: '2026-12-21T18:30:00',
  eventDateFormatted: 'December 21, 2026',
  eventDayOfWeek: 'Monday',
  eventTimeFormatted: '6:30 PM',
  dateStamp: '12 · 21 · 2026',
  venueName: 'The Courtyard Conservatory',
  venueAddress: '48 Botanical Terrace, Gulberg III, Lahore',
  venueMapUrl: 'https://maps.google.com/?q=Botanical+Conservatory',
  openingBackdropImage:
    'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1400&q=85',
  heroImage:
    zoyaBirthdayPortrait,
  secondaryImage:
    zoyaBirthdayPortrait,
  welcomeHeading: 'With love, we invite you to celebrate',
  welcomeBody:
    "Grateful for another year of laughter, growth, and the people who make life bright. It would mean the world to have you beside me as I blow out the candles — for the stories, the music, and the memories we'll make together.",
  quoteText:
    '“Count your life by smiles, not tears. Count your age by friends, not years.”',
  quoteAuthor: 'John Lennon',
  quoteSubtext:
    'Here’s to twenty-five years of grace, gratitude, and golden horizons.',
  programme: [
    {
      time: '6:30 PM',
      title: 'Welcome Cocktails & Canapés',
      subtitle: 'Artisanal mocktails & acoustic lounge at The Courtyard Conservatory',
    },
    {
      time: '7:30 PM',
      title: 'Grand Entrance & Toasts',
      subtitle: 'Words from family & closest friends',
    },
    {
      time: '8:30 PM',
      title: 'Candlelight Dinner',
      subtitle: 'Curated seasonal banquet under warm conservatory lights',
    },
    {
      time: '9:30 PM',
      title: 'Cake Cutting & Midnight Sparklers',
      subtitle: 'Birthday wishes, golden sparklers & dancing under the stars',
    },
  ],
  moments: [
    {
      number: '01',
      title: 'The Early Years',
      subtitle: 'Childhood & golden memories',
      year: '2001 — 2012',
      image:
        'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=900&q=80',
      caption: 'Where curiosity began — sunlit birthdays, handwritten wishes, and family warmth.',
    },
    {
      number: '02',
      title: 'Adventures & Milestones',
      subtitle: 'Candlelit dinners & lifelong friends',
      year: '2013 — 2023',
      image:
        'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=900&q=80',
      caption: 'Late-night laughter, shared toasts, and friendships that turned into chosen family.',
    },
    {
      number: '03',
      title: 'Twenty-Five & Thriving',
      subtitle: 'Candles, cake & golden sparklers',
      year: '2026',
      image:
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
      caption: 'Stepping into a quarter-century surrounded by gratitude, sweet celebrations, and golden light.',
    },
  ],
  hosts: [
    {
      role: 'The Celebrant',
      title: 'Zoya Khan',
      description: 'Celebrating twenty-five years of joy, art, and cherished company',
      image:
        'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=800&q=80',
    },
    {
      role: 'The Hosts',
      title: 'Mr. & Mrs. Tariq Khan',
      description: 'Warmly welcoming family & friends to an unforgettable birthday evening',
      image:
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
    },
  ],
  footerClosing:
    'With all my love and gratitude, I await you at my birthday celebration.',
};

const PALETTES = {
  champagne: {
    name: 'Champagne Parchment',
    bg: '#FAF6F0',
    surface: '#EFE8DD',
    ink: '#1F1C19',
    muted: '#6E655C',
    accent: '#B8925A',
    accentLight: '#D8C3A0',
    border: 'rgba(184, 146, 90, 0.28)',
  },
  sage: {
    name: 'Botanical Ivory',
    bg: '#F7F8F4',
    surface: '#E7ECE3',
    ink: '#1C221E',
    muted: '#5D6860',
    accent: '#7D8F74',
    accentLight: '#B6C4AE',
    border: 'rgba(125, 143, 116, 0.28)',
  },
  rose: {
    name: 'Blush Silk',
    bg: '#FBF7F5',
    surface: '#F1E5E1',
    ink: '#241B1A',
    muted: '#74605D',
    accent: '#B57B72',
    accentLight: '#DDB5AE',
    border: 'rgba(181, 123, 114, 0.28)',
  },
};

/**
 * ============================================================================
 * AMBIENT WEB AUDIO SYNTHESIZER HOOK
 * Generates a gentle, warm music-box / Rhodes-inspired harmonic progression
 * without relying on external MP3 URLs that can fail or trigger CORS errors.
 * ============================================================================
 */
function useAmbientChime() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef(null);
  const intervalRef = useRef(null);
  const masterGainRef = useRef(null);

  const playChord = (ctx, masterGain, freqs) => {
    const now = ctx.currentTime;
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.14 + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 3.4);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 3.6);
    });
  };

  const startAudio = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
        masterGainRef.current = audioCtxRef.current.createGain();
        masterGainRef.current.gain.setValueAtTime(0.55, audioCtxRef.current.currentTime);
        masterGainRef.current.connect(audioCtxRef.current.destination);
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      // Warm Fmaj7 -> Cmaj9 -> Dm7 -> Bbmaj7 progression
      const chords = [
        [349.23, 440.0, 523.25, 659.25],
        [261.63, 392.0, 493.88, 587.33],
        [293.66, 349.23, 440.0, 523.25],
        [233.08, 349.23, 440.0, 523.25],
      ];
      let step = 0;

      playChord(audioCtxRef.current, masterGainRef.current, chords[0]);
      if (intervalRef.current) clearInterval(intervalRef.current);

      intervalRef.current = setInterval(() => {
        step = (step + 1) % chords.length;
        if (audioCtxRef.current && masterGainRef.current) {
          playChord(audioCtxRef.current, masterGainRef.current, chords[step]);
        }
      }, 3800);

      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const stopAudio = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
  };

  usePauseOnPageHidden(stopAudio);
  const toggleAudio = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startAudio();
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return { isPlaying, toggleAudio, startAudio };
}

/**
 * ============================================================================
 * REALISTIC FLYING SVG BALLOONS & CELEBRATION OVERLAY
 * Renders high-craft glossy SVG balloons with knotted necks, specular highlights,
 * and gently swaying ribbons rising smoothly across the viewport.
 * ============================================================================
 */
function RealisticBalloon({ color, highlight, stringColor, size = 64 }) {
  const gradientId = `birthday-balloon-${useId().replace(/:/g, '')}`;
  const height = Math.round(size * 1.85);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 80 148"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-sm"
    >
      <defs>
        <radialGradient id={gradientId} cx="32%" cy="28%" r="70%">
          <stop offset="0%" stopColor={highlight} stopOpacity="0.95" />
          <stop offset="45%" stopColor={color} stopOpacity="0.92" />
          <stop offset="100%" stopColor={color} stopOpacity="0.82" />
        </radialGradient>
      </defs>

      {/* Swaying silk ribbon */}
      <path
        d="M40 82 C34 98, 47 112, 39 128 C34 137, 42 143, 40 147"
        stroke={stringColor}
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />

      {/* Balloon knot */}
      <path d="M36 80 L44 80 L41.5 84 L38.5 84 Z" fill={color} />

      {/* Main balloon body */}
      <path
        d="M40 6 C59 6, 73 21, 73 41 C73 61, 56 76, 40 80 C24 76, 7 61, 7 41 C7 21, 21 6, 40 6 Z"
        fill={`url(#${gradientId})`}
      />

      {/* Glossy curved highlight */}
      <path
        d="M23 20 C18 27, 16 35, 18 44"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="26" cy="14" r="2" fill="#FFFFFF" opacity="0.65" />
    </svg>
  );
}

function FlyingBalloonsLayer({ palette, waveId }) {
  const [burstBalloons, setBurstBalloons] = useState([]);
  const cleanupTimersRef = useRef(new Set());

  useEffect(() => () => {
    cleanupTimersRef.current.forEach((timer) => clearTimeout(timer));
    cleanupTimersRef.current.clear();
  }, []);

  const balloonColors = useMemo(
    () => [
      { color: palette.accent, highlight: '#F6E7CE' },
      { color: '#D8B78E', highlight: '#FFF8EE' },
      { color: '#E8D5C4', highlight: '#FFFFFF' },
      { color: '#C59B6D', highlight: '#F5E4CF' },
      { color: '#DFC5A2', highlight: '#FFFDF9' },
    ],
    [palette.accent]
  );

  // Trigger a celebratory wave of flying balloons whenever waveId increments
  useEffect(() => {
    if (!waveId) return;

    const count = 16;
    const newItems = Array.from({ length: count }).map((_, i) => {
      const tone = balloonColors[i % balloonColors.length];
      return {
        id: `${waveId}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        left: 4 + ((i * 6.1 + (Math.random() * 6 - 3)) % 92),
        size: 46 + Math.round(Math.random() * 28),
        duration: 6.5 + Math.random() * 4.2,
        delay: Math.random() * 1.4,
        drift: Math.round((Math.random() - 0.5) * 90),
        rotate: Math.round((Math.random() - 0.5) * 22),
        color: tone.color,
        highlight: tone.highlight,
      };
    });

    setBurstBalloons((prev) => [...prev, ...newItems]);

    const cleanup = setTimeout(() => {
      const ids = new Set(newItems.map((b) => b.id));
      setBurstBalloons((prev) => prev.filter((b) => !ids.has(b.id)));
      cleanupTimersRef.current.delete(cleanup);
    }, 13000);
    cleanupTimersRef.current.add(cleanup);
  }, [waveId, balloonColors]);

  // Subtle ambient background balloons gently drifting upwards continuously
  const ambientBalloons = useMemo(
    () => [
      { id: 'amb-1', left: 7, size: 44, duration: 22, delay: 0, drift: 28, rotate: 8, idx: 0 },
      { id: 'amb-2', left: 22, size: 36, duration: 26, delay: 6, drift: -24, rotate: -7, idx: 2 },
      { id: 'amb-3', left: 76, size: 42, duration: 24, delay: 3, drift: -30, rotate: 9, idx: 1 },
      { id: 'amb-4', left: 90, size: 38, duration: 28, delay: 10, drift: 22, rotate: -8, idx: 3 },
      { id: 'amb-5', left: 50, size: 34, duration: 30, delay: 14, drift: 18, rotate: 6, idx: 4 },
    ],
    []
  );

  return (
    <div
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle ambient rising balloons */}
      {ambientBalloons.map((b) => {
          const tone = balloonColors[b.idx % balloonColors.length];
          return (
            <div
              key={b.id}
              className="absolute birthday-balloon-ambient"
              style={{
                left: `${b.left}%`,
                bottom: '-150px',
                opacity: 0.5,
                '--balloon-duration': `${b.duration}s`,
                '--balloon-delay': `${b.delay}s`,
                '--balloon-drift': `${b.drift}px`,
                '--balloon-rotate': `${b.rotate}deg`,
              }}
            >
              <RealisticBalloon
                color={tone.color}
                highlight={tone.highlight}
                stringColor={palette.muted}
                size={b.size}
              />
            </div>
          );
      })}

      {/* Celebratory burst flying balloons */}
      {burstBalloons.map((b) => (
        <div
          key={b.id}
          className="absolute birthday-balloon-burst"
          style={{
            left: `${b.left}%`,
            bottom: '-170px',
            '--balloon-duration': `${b.duration}s`,
            '--balloon-delay': `${b.delay}s`,
            '--balloon-drift': `${b.drift}px`,
            '--balloon-rotate': `${b.rotate}deg`,
          }}
        >
          <RealisticBalloon
            color={b.color}
            highlight={b.highlight}
            stringColor={palette.muted}
            size={b.size}
          />
        </div>
      ))}
    </div>
  );
}

/**
 * ============================================================================
 * BOTANICAL / EDITORIAL FLOURISH SVG DIVIDER
 * ============================================================================
 */
function EditorialFlourish({ color }) {
  return (
    <div className="flex items-center justify-center gap-3 my-4 opacity-85" aria-hidden="true">
      <span className="h-[1px] w-12 sm:w-20" style={{ backgroundColor: color }} />
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ color }}>
        <path
          d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
      <span className="h-[1px] w-12 sm:w-20" style={{ backgroundColor: color }} />
    </div>
  );
}

/**
 * ============================================================================
 * SECTION 0: OPENING ENVELOPE / WAX SEAL GATE ("Tap to open")
 * Enhanced with a celebratory birthday visual backdrop, warm candlelit glow,
 * subtle animated sparkles/bokeh, and floating silk & gold balloons.
 * ============================================================================
 */
function OpeningEnvelope({ data, palette, isOpen, onOpen }) {
  const [backdropError, setBackdropError] = useState(false);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden ${
        isOpen ? 'opacity-0 -translate-y-full pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
      style={{ backgroundColor: palette.bg, color: palette.ink }}
      aria-hidden={isOpen}
    >
      {/* Atmospheric Birthday Visual Backdrop with Ken Burns slow motion */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {!backdropError && (
          <img
            src={data.openingBackdropImage}
            alt=""
            onError={() => setBackdropError(true)}
            className="w-full h-full object-cover object-center opacity-22 animate-ken-burns scale-105"
          />
        )}
        {/* Warm champagne silk radial vignette overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 42%, rgba(250, 246, 240, 0.72) 0%, ${palette.bg} 82%)`,
          }}
        />
      </div>

      {/* Gentle Floating Balloons Rising Behind the Wax Seal Gate */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-[10%] birthday-balloon-ambient"
          style={{
            bottom: '-128px',
            opacity: 0.65,
            '--balloon-duration': '14s',
            '--balloon-delay': '0s',
            '--balloon-drift': '26px',
            '--balloon-rotate': '8deg',
          }}
        >
          <RealisticBalloon
            color={palette.accent}
            highlight="#FFF6E5"
            stringColor={palette.muted}
            size={56}
          />
        </div>
        <div
          className="absolute right-[12%] birthday-balloon-ambient"
          style={{
            bottom: '-128px',
            opacity: 0.6,
            '--balloon-duration': '16s',
            '--balloon-delay': '2s',
            '--balloon-drift': '-28px',
            '--balloon-rotate': '-9deg',
          }}
        >
          <RealisticBalloon
            color="#D9B98E"
            highlight="#FFFFFF"
            stringColor={palette.muted}
            size={52}
          />
        </div>
        <div
          className="absolute left-[24%] birthday-balloon-ambient hidden sm:block"
          style={{
            bottom: '-128px',
            opacity: 0.45,
            '--balloon-duration': '18s',
            '--balloon-delay': '5s',
            '--balloon-drift': '18px',
            '--balloon-rotate': '6deg',
          }}
        >
          <RealisticBalloon
            color="#E8D3B9"
            highlight="#FFFFFF"
            stringColor={palette.muted}
            size={42}
          />
        </div>
        <div
          className="absolute right-[25%] birthday-balloon-ambient hidden sm:block"
          style={{
            bottom: '-128px',
            opacity: 0.5,
            '--balloon-duration': '15s',
            '--balloon-delay': '3.5s',
            '--balloon-drift': '-20px',
            '--balloon-rotate': '-6deg',
          }}
        >
          <RealisticBalloon
            color={palette.accentLight}
            highlight="#FFFFFF"
            stringColor={palette.muted}
            size={44}
          />
        </div>
      </div>

      {/* Subtle Animated Golden Sparkle Dust */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {[
          { top: '18%', left: '22%', delay: '0s' },
          { top: '26%', right: '20%', delay: '1.1s' },
          { top: '68%', left: '18%', delay: '0.6s' },
          { top: '72%', right: '22%', delay: '1.8s' },
          { top: '45%', left: '12%', delay: '2.2s' },
          { top: '42%', right: '14%', delay: '0.9s' },
        ].map((dot, idx) => (
          <span
            key={idx}
            className="absolute w-1.5 h-1.5 rounded-full animate-twinkle"
            style={{
              ...dot,
              backgroundColor: palette.accent,
              animationDelay: dot.delay,
            }}
          />
        ))}
      </div>

      {/* Subtle double-line editorial border frame */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-8 border"
        style={{ borderColor: palette.border }}
      />
      <div
        className="pointer-events-none absolute inset-5 sm:inset-10 border"
        style={{ borderColor: palette.border }}
      />

      <div className="relative z-10 max-w-md w-full flex flex-col items-center">
        <p
          className="font-sans text-[11px] sm:text-xs uppercase tracking-[0.28em] mb-5"
          style={{ color: palette.muted }}
        >
          {data.eyebrowTop}
        </p>

        <h1 className="font-serif text-5xl sm:text-6xl font-normal tracking-tight mb-2">
          {data.celebrantFirstName}
        </h1>
        <p
          className="font-serif italic text-lg sm:text-xl mb-8"
          style={{ color: palette.accent }}
        >
          {data.milestoneLabel}
        </p>

        {/* Interactive Gold-Rimmed Monogram Wax Seal */}
        <button
          type="button"
          onClick={onOpen}
          className="group relative flex flex-col items-center focus:outline-none cursor-pointer"
          aria-label="Tap to open invitation"
        >
          <div
            className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105 group-active:scale-95 shadow-md"
            style={{
              backgroundColor: palette.surface,
              border: `1.5px solid ${palette.accent}`,
            }}
          >
            {/* Inner concentric hairline ring */}
            <div
              className="absolute inset-2 rounded-full border border-dashed opacity-60 transition-transform duration-700 group-hover:rotate-45"
              style={{ borderColor: palette.accent }}
            />
            <span
              className="font-serif text-2xl sm:text-3xl tracking-widest"
              style={{ color: palette.ink }}
            >
              {data.monogram}
            </span>
          </div>

          <p
            className="mt-8 font-sans text-xs uppercase tracking-[0.25em]"
            style={{ color: palette.muted }}
          >
            {data.eventDateFormatted}
          </p>

          <span
            className="mt-6 inline-flex items-center gap-2 px-7 py-3 rounded-full font-sans text-xs uppercase tracking-[0.22em] transition-all duration-300 group-hover:shadow-md"
            style={{
              backgroundColor: palette.ink,
              color: palette.bg,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: palette.accentLight }} />
            <span>Tap to open</span>
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * SECTION 1: HERO SECTION
 * Features a rich birthday hero visual card with subtle Ken Burns slow-zoom
 * motion, warm candlelit aura, and floating decorative birthday balloons.
 * ============================================================================
 */
function HeroSection({ data, palette, isRevealed }) {
  const [imgError, setImgError] = useState(false);

  return (
    <header className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 px-6 text-center overflow-hidden">
      <div
        className={`max-w-2xl mx-auto transition-all duration-1000 delay-150 ${
          isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        <p
          className="font-sans text-[11px] sm:text-xs uppercase tracking-[0.3em] mb-4"
          style={{ color: palette.muted }}
        >
          {data.heroEyebrow}
        </p>

        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight leading-[1.1]">
          {data.celebrantFullName}
        </h1>

        <p
          className="font-serif italic text-xl sm:text-2xl mt-2"
          style={{ color: palette.accent }}
        >
          {data.milestoneLabel}
        </p>

        <EditorialFlourish color={palette.accent} />

        <p
          className="font-sans text-xs sm:text-sm uppercase tracking-[0.26em] mt-2 mb-10"
          style={{ color: palette.muted }}
        >
          {data.eventDateFormatted}
        </p>

        {/* Arched Editorial Birthday Visual Frame with Ken Burns Motion & Floating Balloons */}
        <div className="relative mx-auto max-w-sm sm:max-w-md">
          {/* Decorative Left & Right Floating Balloons flanking the Birthday Frame */}
          <div
            className="pointer-events-none hidden sm:block absolute -left-14 top-16 z-20 animate-float-gentle"
            aria-hidden="true"
          >
            <RealisticBalloon
              color={palette.accent}
              highlight="#FFF7E8"
              stringColor={palette.muted}
              size={54}
            />
          </div>
          <div
            className="pointer-events-none hidden sm:block absolute -right-12 bottom-14 z-20 animate-float-gentle-delayed"
            aria-hidden="true"
          >
            <RealisticBalloon
              color="#D9B78C"
              highlight="#FFFFFF"
              stringColor={palette.muted}
              size={48}
            />
          </div>

          <div
            className="p-3 sm:p-4 rounded-t-full border shadow-sm relative"
            style={{
              borderColor: palette.border,
              backgroundColor: palette.surface,
            }}
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full bg-stone-200">
              {!imgError ? (
                <img
                  src={data.heroImage}
                  alt="Birthday celebrant wearing a party hat, holding a gift beside pink balloons"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center animate-ken-burns"
                />
              ) : (
                <div
                  className="w-full h-full flex flex-col items-center justify-center p-8 text-center"
                  style={{ backgroundColor: palette.surface, color: palette.accent }}
                >
                  <Sparkles className="w-10 h-10 mb-3 opacity-80" />
                  <span className="font-serif italic text-2xl">{data.monogram}</span>
                </div>
              )}

              {/* Warm candlelit gradient vignette at the bottom of the hero image */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                style={{
                  background:
                    'linear-gradient(to top, rgba(31, 28, 25, 0.45) 0%, rgba(31, 28, 25, 0) 100%)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * ============================================================================
 * SECTION 2: WELCOME NOTE ("Dear guests")
 * ============================================================================
 */
function WelcomeNote({ data, palette }) {
  return (
    <section className="py-16 sm:py-20 px-6 text-center">
      <div className="max-w-xl mx-auto">
        <p
          className="font-serif italic text-lg sm:text-xl mb-3"
          style={{ color: palette.accent }}
        >
          Dear guests
        </p>

        <h2 className="font-serif text-3xl sm:text-4xl font-normal leading-snug mb-6">
          {data.welcomeHeading}
        </h2>

        <p
          className="font-sans text-sm sm:text-base leading-relaxed font-light"
          style={{ color: palette.muted }}
        >
          {data.welcomeBody}
        </p>
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * SECTION 3: INTERACTIVE SAVE THE DATE CARD
 * ============================================================================
 */
function SaveTheDateCard({ data, palette }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="py-12 sm:py-16 px-6">
      <div className="max-w-lg mx-auto text-center">
        <p
          className="font-sans text-[11px] uppercase tracking-[0.28em] mb-6"
          style={{ color: palette.muted }}
        >
          Save the Date
        </p>

        <div
          className="relative rounded-2xl p-8 sm:p-12 border transition-all duration-500 shadow-sm"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          <p
            className="font-sans text-[10px] uppercase tracking-[0.3em] mb-2"
            style={{ color: palette.muted }}
          >
            THE CELEBRATION OF
          </p>

          <h3 className="font-serif text-3xl sm:text-4xl mb-6">
            {data.celebrantFirstName}’s {data.milestoneNumber}th
          </h3>

          {/* Interactive Gilded Reveal Pill */}
          {!revealed ? (
            <div className="py-4">
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-sans text-xs uppercase tracking-[0.22em] transition-all duration-300 hover:scale-[1.03] active:scale-95 shadow-sm cursor-pointer overflow-hidden"
                style={{
                  backgroundColor: palette.accent,
                  color: '#FFFFFF',
                }}
              >
                <Sparkles className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-12" />
                <span>Tap to reveal date</span>
              </button>
              <p
                className="mt-3 font-serif italic text-xs"
                style={{ color: palette.muted }}
              >
                Unveil the evening details
              </p>
            </div>
          ) : (
            <div className="animate-fadeIn pt-2">
              <div
                className="inline-block px-6 py-2 rounded-full border mb-4"
                style={{
                  borderColor: palette.accent,
                  backgroundColor: palette.bg,
                }}
              >
                <span className="font-serif text-xl sm:text-2xl tracking-wide">
                  {data.eventDateFormatted}
                </span>
              </div>

              <p
                className="font-sans text-xs uppercase tracking-[0.22em] mb-3"
                style={{ color: palette.muted }}
              >
                {data.eventDayOfWeek} · {data.eventTimeFormatted}
              </p>

              <div
                className="inline-flex items-center justify-center gap-1.5 font-serif italic text-base sm:text-lg"
                style={{ color: palette.accent }}
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{data.venueName}</span>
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
 * SECTION 4: EDITORIAL QUOTE / BLESSING BANNER
 * ============================================================================
 */
function QuoteBanner({ data, palette }) {
  return (
    <section className="py-16 sm:py-24 px-6 text-center">
      <div className="max-w-2xl mx-auto">
        <EditorialFlourish color={palette.accent} />

        <blockquote className="font-serif italic text-2xl sm:text-3xl leading-relaxed my-6 px-2">
          {data.quoteText}
        </blockquote>

        <p
          className="font-sans text-[11px] uppercase tracking-[0.26em] mb-4"
          style={{ color: palette.accent }}
        >
          — {data.quoteAuthor}
        </p>

        <p
          className="font-sans text-xs sm:text-sm max-w-md mx-auto leading-relaxed"
          style={{ color: palette.muted }}
        >
          {data.quoteSubtext}
        </p>

        <EditorialFlourish color={palette.accent} />
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * SECTION 5: LIVE COUNTDOWN & ADD TO CALENDAR (.ICS DOWNLOAD)
 * ============================================================================
 */
function CountdownSection({ data, palette }) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [calendarToast, setCalendarToast] = useState(false);
  const [secondaryImgError, setSecondaryImgError] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const target = new Date(data.eventDateISO).getTime();
      const now = Date.now();
      const diff = Math.max(0, target - now);

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [data.eventDateISO]);

  const handleDownloadICS = () => {
    const startDate = new Date(data.eventDateISO);
    const endDate = new Date(startDate.getTime() + 4 * 60 * 60 * 1000);

    const formatICSDate = (d) =>
      d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Editorial Birthday Invitation//EN',
      'BEGIN:VEVENT',
      `DTSTART:${formatICSDate(startDate)}`,
      `DTEND:${formatICSDate(endDate)}`,
      `SUMMARY:${data.celebrantFullName}'s ${data.milestoneNumber}th Birthday Celebration`,
      `DESCRIPTION:${data.welcomeBody}`,
      `LOCATION:${data.venueName}, ${data.venueAddress}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `${data.celebrantFirstName.toLowerCase()}-birthday-invitation.ics`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCalendarToast(true);
    setTimeout(() => setCalendarToast(false), 3500);
  };

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <section className="py-16 sm:py-20 px-6 text-center">
      <div className="max-w-2xl mx-auto">
        <p
          className="font-sans text-[11px] uppercase tracking-[0.28em] mb-2"
          style={{ color: palette.muted }}
        >
          Countdown
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl font-normal mb-10">
          Until we light the candles
        </h2>

        {/* 4-Column Editorial Counter */}
        <div className="grid grid-cols-4 gap-3 sm:gap-6 max-w-md sm:max-w-lg mx-auto mb-10">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-xl py-4 sm:py-6 px-2 border"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <div className="font-serif text-3xl sm:text-5xl tabular-nums">
                {String(unit.value).padStart(2, '0')}
              </div>
              <div
                className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.2em] mt-2"
                style={{ color: palette.muted }}
              >
                {unit.label}
              </div>
            </div>
          ))}
        </div>

        {/* Add to Calendar Action */}
        <div className="mb-14">
          <button
            type="button"
            onClick={handleDownloadICS}
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full border font-sans text-xs uppercase tracking-[0.2em] transition-all duration-300 hover:opacity-85 cursor-pointer"
            style={{
              borderColor: palette.ink,
              color: palette.ink,
            }}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Add to calendar</span>
          </button>

          {calendarToast && (
            <p
              className="mt-3 font-sans text-xs flex items-center justify-center gap-1.5"
              style={{ color: palette.accent }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Calendar invite (.ics) downloaded!</span>
            </p>
          )}
        </div>

        {/* Secondary Framed Editorial Photo */}
        <figure className="max-w-sm mx-auto">
          <div
            className="p-3 rounded-2xl border shadow-sm"
            style={{
              borderColor: palette.border,
              backgroundColor: palette.surface,
            }}
          >
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-stone-200">
              {!secondaryImgError ? (
                <img
                  src={data.secondaryImage}
                  alt="Birthday celebrant with pink balloons and a gift"
                  onError={() => setSecondaryImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-serif italic">
                  {data.milestoneLabel}
                </div>
              )}
            </div>
          </div>
          <figcaption
            className="mt-3 font-serif italic text-sm"
            style={{ color: palette.muted }}
          >
            Twenty-five, and thriving
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/**
 * ============================================================================
 * SECTION 6: THE PROGRAMME ("The Evening") + INTERACTIVE MAP MODAL
 * ============================================================================
 */
function ProgrammeTimeline({ data, palette }) {
  const [mapOpen, setMapOpen] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(`${data.venueName}, ${data.venueAddress}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section className="py-16 sm:py-24 px-6">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-12">
          <p
            className="font-sans text-[11px] uppercase tracking-[0.28em] mb-2"
            style={{ color: palette.muted }}
          >
            The Programme
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal">
            The Evening
          </h2>
        </div>

        {/* Clean Vertical Gold Timeline */}
        <div className="relative pl-8 sm:pl-10 space-y-10 before:content-[''] before:absolute before:left-[11px] sm:before:left-[15px] before:top-2 before:bottom-2 before:w-[1px]"
          style={{ '--tw-before-bg': palette.accent }}
        >
          {/* Vertical hairline rendered explicitly for Tailwind compatibility */}
          <span
            aria-hidden="true"
            className="absolute left-[11px] sm:left-[15px] top-2 bottom-2 w-[1px]"
            style={{ backgroundColor: palette.border }}
          />

          {data.programme.map((item, idx) => (
            <div key={idx} className="relative">
              {/* Gold Node */}
              <span
                className="absolute -left-[25px] sm:-left-[29px] top-1.5 w-3 h-3 rounded-full border-2"
                style={{
                  backgroundColor: palette.bg,
                  borderColor: palette.accent,
                }}
              />

              <p
                className="font-sans text-xs uppercase tracking-[0.22em] mb-1"
                style={{ color: palette.accent }}
              >
                {item.time}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl mb-1">
                {item.title}
              </h3>
              <p
                className="font-sans text-sm font-light leading-relaxed"
                style={{ color: palette.muted }}
              >
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>

        {/* Venue Card Footer */}
        <div
          className="mt-14 rounded-2xl p-6 sm:p-8 border flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          <div>
            <p
              className="font-sans text-[10px] uppercase tracking-[0.26em] mb-1"
              style={{ color: palette.muted }}
            >
              Venue
            </p>
            <h4 className="font-serif text-xl">{data.venueName}</h4>
            <p
              className="font-sans text-xs mt-0.5"
              style={{ color: palette.muted }}
            >
              {data.venueAddress}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-xs uppercase tracking-[0.2em] transition-all hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: palette.ink,
              color: palette.bg,
            }}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>View map</span>
          </button>
        </div>
      </div>

      {/* Venue & Directions Modal */}
      {mapOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setMapOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl p-6 sm:p-8 shadow-xl border"
            style={{
              backgroundColor: palette.bg,
              borderColor: palette.border,
              color: palette.ink,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMapOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-black/5 cursor-pointer"
              aria-label="Close venue details"
            >
              <X className="w-4 h-4" />
            </button>

            <p
              className="font-sans text-[10px] uppercase tracking-[0.26em] mb-1"
              style={{ color: palette.accent }}
            >
              Location & Directions
            </p>
            <h3 className="font-serif text-2xl mb-2">{data.venueName}</h3>
            <p
              className="font-sans text-sm mb-5"
              style={{ color: palette.muted }}
            >
              {data.venueAddress}
            </p>

            {/* Stylized Editorial Venue Map Preview Card */}
            <div
              className="relative h-44 rounded-xl mb-5 overflow-hidden border flex flex-col items-center justify-center p-4 text-center"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center mb-2 shadow-xs"
                style={{ backgroundColor: palette.accent, color: '#fff' }}
              >
                <MapPin className="w-5 h-5" />
              </div>
              <p className="font-serif text-base">{data.venueName}</p>
              <p
                className="font-sans text-xs mt-1 flex items-center gap-1"
                style={{ color: palette.muted }}
              >
                <Clock className="w-3 h-3" /> Valet parking available from 7:15 PM
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={data.venueMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full font-sans text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: palette.ink,
                  color: palette.bg,
                }}
              >
                <span>Open Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border font-sans text-xs uppercase tracking-[0.2em] cursor-pointer"
                style={{
                  borderColor: palette.border,
                  color: palette.ink,
                }}
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Address</span>
                  </>
                )}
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
 * SECTION 7: MOMENTS GALLERY ("Through the Years" — 01 / 02 / 03)
 * ============================================================================
 */
function MomentsGallery({ data, palette }) {
  const [selectedMoment, setSelectedMoment] = useState(null);

  return (
    <section className="py-16 sm:py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <p
            className="font-sans text-[11px] uppercase tracking-[0.28em] mb-2"
            style={{ color: palette.muted }}
          >
            Moments
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal">
            Through the Years
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {data.moments.map((moment) => (
            <button
              key={moment.number}
              type="button"
              onClick={() => setSelectedMoment(moment)}
              className="group text-left rounded-2xl p-4 border transition-all duration-500 hover:-translate-y-1 hover:shadow-md cursor-pointer focus:outline-none"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <div className="flex items-baseline justify-between mb-3">
                <span
                  className="font-serif italic text-2xl"
                  style={{ color: palette.accent }}
                >
                  {moment.number}
                </span>
                <span
                  className="font-sans text-[10px] uppercase tracking-[0.22em]"
                  style={{ color: palette.muted }}
                >
                  {moment.year}
                </span>
              </div>

              <div className="aspect-[4/5] w-full overflow-hidden rounded-xl mb-4 bg-stone-200">
                <img
                  src={moment.image}
                  alt={moment.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              <h3 className="font-serif text-xl mb-1">{moment.title}</h3>
              <p
                className="font-sans text-xs tracking-wide"
                style={{ color: palette.muted }}
              >
                {moment.subtitle}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedMoment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={() => setSelectedMoment(null)}
        >
          <div
            className="relative max-w-lg w-full rounded-2xl p-5 sm:p-6 border shadow-2xl"
            style={{
              backgroundColor: palette.bg,
              borderColor: palette.border,
              color: palette.ink,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedMoment(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl mb-4">
              <img
                src={selectedMoment.image}
                alt={selectedMoment.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between mb-1">
              <span
                className="font-serif italic text-lg"
                style={{ color: palette.accent }}
              >
                Chapter {selectedMoment.number}
              </span>
              <span
                className="font-sans text-xs uppercase tracking-widest"
                style={{ color: palette.muted }}
              >
                {selectedMoment.year}
              </span>
            </div>

            <h3 className="font-serif text-2xl mb-2">{selectedMoment.title}</h3>
            <p
              className="font-sans text-sm leading-relaxed"
              style={{ color: palette.muted }}
            >
              {selectedMoment.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * ============================================================================
 * SECTION 8: HOSTED WITH LOVE ("Hosted With Love By")
 * ============================================================================
 */
function HostsSection({ data, palette }) {
  return (
    <section className="py-16 sm:py-20 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <p
          className="font-sans text-[11px] uppercase tracking-[0.28em] mb-2"
          style={{ color: palette.muted }}
        >
          WITH THE LOVE OF
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl font-normal mb-10">
          Hosted With Love By
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {data.hosts.map((host, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-6 sm:p-8 border text-center flex flex-col items-center"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              {host.image && (
                <div
                  className="w-20 h-20 rounded-full overflow-hidden mb-4 border-2 p-0.5"
                  style={{ borderColor: palette.accent }}
                >
                  <img
                    src={host.image}
                    alt={host.title}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              )}
              <p
                className="font-sans text-[10px] uppercase tracking-[0.26em] mb-2"
                style={{ color: palette.accent }}
              >
                {host.role}
              </p>
              <h3 className="font-serif text-2xl mb-3">{host.title}</h3>
              <p
                className="font-sans text-sm font-light leading-relaxed"
                style={{ color: palette.muted }}
              >
                {host.description}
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
 * SECTION 9: INTERACTIVE RSVP FORM ("Please confirm your presence")
 * ============================================================================
 */
function RsvpSection({ data, palette }) {
  const [fullName, setFullName] = useState('');
  const [guestCount, setGuestCount] = useState('1');
  const [note, setNote] = useState('');
  const [attending, setAttending] = useState('yes');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name so we can reserve your place.');
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
  };

  return (
    <section id="rsvp" className="py-16 sm:py-24 px-6">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-10">
          <p
            className="font-sans text-[11px] uppercase tracking-[0.28em] mb-2"
            style={{ color: palette.muted }}
          >
            RSVP
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal">
            Please confirm your presence
          </h2>
        </div>

        <div
          className="rounded-2xl p-6 sm:p-10 border shadow-sm"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block font-sans text-[11px] uppercase tracking-[0.22em] mb-2"
                  style={{ color: palette.muted }}
                >
                  Full Name
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="First Name, Last Name"
                  className="w-full rounded-xl px-4 py-3 font-sans text-sm border focus:outline-none transition-colors"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.ink,
                  }}
                />
              </div>

              {/* Number of Guests */}
              <div>
                <label
                  htmlFor="rsvp-guests"
                  className="block font-sans text-[11px] uppercase tracking-[0.22em] mb-2"
                  style={{ color: palette.muted }}
                >
                  Number of Guests
                </label>
                <div className="relative">
                  <select
                    id="rsvp-guests"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full appearance-none rounded-xl px-4 py-3 font-sans text-sm border focus:outline-none cursor-pointer"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      color: palette.ink,
                    }}
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: palette.muted }}
                  />
                </div>
              </div>

              {/* Attendance Radio Cards */}
              <div className="space-y-3">
                <span
                  className="block font-sans text-[11px] uppercase tracking-[0.22em]"
                  style={{ color: palette.muted }}
                >
                  Your Response
                </span>

                <button
                  type="button"
                  onClick={() => setAttending('yes')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer"
                  style={{
                    backgroundColor: attending === 'yes' ? palette.bg : 'transparent',
                    borderColor: attending === 'yes' ? palette.accent : palette.border,
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                    style={{ borderColor: palette.accent }}
                  >
                    {attending === 'yes' && (
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: palette.accent }}
                      />
                    )}
                  </span>
                  <span className="font-serif text-base">
                    With joy, I'll be there to celebrate!
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAttending('no')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer"
                  style={{
                    backgroundColor: attending === 'no' ? palette.bg : 'transparent',
                    borderColor: attending === 'no' ? palette.accent : palette.border,
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                    style={{ borderColor: palette.accent }}
                  >
                    {attending === 'no' && (
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: palette.accent }}
                      />
                    )}
                  </span>
                  <span className="font-serif text-base">
                    Unfortunately, I won't be able to make it.
                  </span>
                </button>
              </div>

              {/* Optional Birthday Wish / Song Request */}
              <div>
                <label
                  htmlFor="rsvp-note"
                  className="block font-sans text-[11px] uppercase tracking-[0.22em] mb-2"
                  style={{ color: palette.muted }}
                >
                  Birthday Wish or Song Request (Optional)
                </label>
                <textarea
                  id="rsvp-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Leave a warm note for Zoya or a song that gets you on the dance floor..."
                  className="w-full rounded-xl px-4 py-3 font-sans text-sm border focus:outline-none resize-none"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.ink,
                  }}
                />
              </div>

              {errorMsg && (
                <p className="font-sans text-xs text-red-700">{errorMsg}</p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-full font-sans text-xs uppercase tracking-[0.24em] transition-all duration-300 hover:opacity-90 active:scale-[0.99] cursor-pointer"
                style={{
                  backgroundColor: palette.ink,
                  color: palette.bg,
                }}
              >
                Confirm
              </button>
            </form>
          ) : (
            <div className="py-6 text-center space-y-4">
              <div
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
                style={{ backgroundColor: palette.accent, color: '#fff' }}
              >
                <Heart className="w-5 h-5" />
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl">
                {attending === 'yes'
                  ? `Thank you, ${fullName}!`
                  : `We’ll miss you, ${fullName}`}
              </h3>

              <p
                className="font-sans text-sm leading-relaxed max-w-sm mx-auto"
                style={{ color: palette.muted }}
              >
                {attending === 'yes'
                  ? `Your RSVP for ${guestCount} ${
                      Number(guestCount) === 1 ? 'guest' : 'guests'
                    } has been recorded. We can’t wait to celebrate ${
                      data.celebrantFirstName
                    }’s birthday with you!`
                  : `Thank you for letting us know. Your warm wishes mean the world to ${data.celebrantFirstName}.`}
              </p>

              {note.trim() && (
                <div
                  className="p-4 rounded-xl border italic font-serif text-sm max-w-sm mx-auto"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                  }}
                >
                  “{note}”
                </div>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="font-sans text-xs uppercase tracking-[0.2em] underline underline-offset-4 cursor-pointer"
                  style={{ color: palette.accent }}
                >
                  Edit response
                </button>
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
 * SECTION 10: EDITORIAL FOOTER
 * ============================================================================
 */
function FooterSection({ data, palette }) {
  return (
    <footer
      className="py-16 sm:py-24 px-6 text-center border-t"
      style={{ borderColor: palette.border }}
    >
      <div className="max-w-md mx-auto flex flex-col items-center">
        {/* Circular Monogram Emblem */}
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center border mb-6"
          style={{
            borderColor: palette.accent,
            backgroundColor: palette.surface,
          }}
        >
          <span className="font-serif text-lg tracking-widest">
            {data.monogram}
          </span>
        </div>

        <p
          className="font-sans text-sm leading-relaxed mb-6 font-light"
          style={{ color: palette.muted }}
        >
          {data.footerClosing}
        </p>

        <p className="font-serif italic text-2xl sm:text-3xl mb-3">
          {data.celebrantFullName}
        </p>

        <p
          className="font-sans text-xs uppercase tracking-[0.3em]"
          style={{ color: palette.accent }}
        >
          {data.dateStamp}
        </p>
      </div>
    </footer>
  );
}

/**
 * ============================================================================
 * MAIN APP COMPONENT
 * ============================================================================
 */
export default function BirthdayInvitation() {
  const personal = useGeneratedInvitation();

  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [paletteKey, setPaletteKey] = useState('champagne');
  const [inviteData, setInviteData] = useState(DEFAULT_INVITATION_DATA);
  useEffect(() => {
    if (!personal) return;
    const name = personal.celebrantFullName || personal.celebrant || personal.bride || personal.groom || '';
    const target = invitationTarget(personal, Date.now());
    const story = personal.story || personal.description || '';
    const hostName = personal.hostName || personal.host || personal.invitationFrom || '';
    setInviteData(current => ({
      ...current, celebrantFullName: name, celebrantFirstName: name.split(/\s+/)[0],
      ...(personal.age ? {
        milestoneNumber: personal.age,
        milestoneLabel: `Turning ${personal.age}`,
        monogram: `${(name.split(/\s+/)[0] || 'Z').charAt(0).toUpperCase()} · ${personal.age}`,
      } : {}),
      eventDateISO: new Date(target).toISOString(), eventDateFormatted: invitationDate(personal.date),
      ...(personal.date ? {
        eventDayOfWeek: new Date(`${personal.date}T12:00:00+05:00`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Karachi' }),
        dateStamp: String(personal.date).split('-').reverse().join(' · ').replace(/^(\d{2}) · (\d{2}) ·/, '$2 · $1 ·'),
      } : {}),
      ...(personal.time ? { eventTimeFormatted: personal.time } : {}),
      ...(personal.venueName || personal.venue ? { venueName: personal.venueName || personal.venue } : {}),
      ...(personal.venueAddress ? { venueAddress: personal.venueAddress } : {}),
      ...(personal.venueMapUrl || personal.mapUrl ? { venueMapUrl: personal.venueMapUrl || personal.mapUrl } : {}),
      ...(story ? { welcomeBody: story } : {}),
      hosts: [
        { role: 'The Celebrant', title: name, description: story || current.hosts?.[0]?.description || '', image: current.hosts?.[0]?.image },
        ...(hostName ? [{ role: 'The Hosts', title: hostName, description: '', image: current.hosts?.[1]?.image }] : []),
      ],
    }));
  }, [personal]);

  const [balloonWaveId, setBalloonWaveId] = useState(0);

  const palette = PALETTES[paletteKey] || PALETTES.champagne;
  const { isPlaying, toggleAudio, startAudio } = useAmbientChime();

  // Inject Google Fonts cleanly on mount
  useEffect(() => {
    const id = 'editorial-birthday-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  const triggerBalloonCelebration = () => {
    setBalloonWaveId((prev) => prev + 1);
  };

  const handleOpenEnvelope = () => {
    setIsEnvelopeOpen(true);
    // Trigger a celebratory wave of flying balloons & soft ambient music on open
    triggerBalloonCelebration();
    startAudio();
  };

  const handleFieldUpdate = (field, value) => {
    setInviteData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'celebrantFullName') {
        const first = value.trim().split(' ')[0] || 'Zoya';
        updated.celebrantFirstName = first;
        updated.monogram = `${first.charAt(0).toUpperCase()} · ${prev.milestoneNumber}`;
      }
      if (field === 'milestoneNumber') {
        updated.monogram = `${prev.celebrantFirstName.charAt(0).toUpperCase()} · ${value}`;
      }
      return updated;
    });
  };

  const fontStyles = useMemo(
    () => ({
      '--font-serif': "'Cormorant Garamond', Georgia, serif",
      '--font-sans': "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    }),
    []
  );

  return (
    <div
      style={{
        ...fontStyles,
        backgroundColor: palette.bg,
        color: palette.ink,
        fontFamily: 'var(--font-sans)',
      }}
      className="birthday-root min-h-screen selection:bg-amber-900/15 transition-colors duration-500"
    >
      {/* Editorial typography, Ken Burns motion & realistic flying balloon keyframes */}
      <style>{`
        .font-serif { font-family: 'Cormorant Garamond', Georgia, serif; }
        .font-sans { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes kenBurns {
          0% { transform: scale(1) translate(0, 0); }
          50% { transform: scale(1.08) translate(-1%, -1.5%); }
          100% { transform: scale(1) translate(0, 0); }
        }
        .animate-ken-burns {
          animation: kenBurns 22s ease-in-out infinite;
        }
        .birthday-balloon-burst {
          animation: birthdayBalloonFly var(--balloon-duration, 8s) cubic-bezier(0.22, 0.61, 0.36, 1) var(--balloon-delay, 0s) both;
          will-change: transform, opacity;
        }
        @keyframes birthdayBalloonFly {
          0% { transform: translate3d(0, 0, 0) rotate(0deg) scale(.9); opacity: 0; }
          8% { opacity: .92; }
          100% { transform: translate3d(var(--balloon-drift), -135vh, 0) rotate(var(--balloon-rotate)) scale(1.02); opacity: 0; }
        }
        .birthday-balloon-ambient {
          animation: birthdayBalloonAmbient var(--balloon-duration, 24s) linear var(--balloon-delay, 0s) infinite;
          will-change: transform, opacity;
        }
        @keyframes birthdayBalloonAmbient {
          0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
          10% { opacity: .5; }
          100% { transform: translate3d(var(--balloon-drift), -135vh, 0) rotate(var(--balloon-rotate)); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .birthday-balloon-ambient, .birthday-balloon-burst { animation-duration: 1ms !important; animation-iteration-count: 1 !important; }
        }
        @keyframes floatGentle {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-14px) rotate(3deg); }
        }
        .animate-float-gentle {
          animation: floatGentle 5.5s ease-in-out infinite;
        }
        .animate-float-gentle-delayed {
          animation: floatGentle 6.4s ease-in-out 1.8s infinite;
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.15; transform: scale(0.8); }
          50% { opacity: 0.85; transform: scale(1.35); }
        }
        .animate-twinkle {
          animation: twinkle 3.6s ease-in-out infinite;
        }
      `}</style>

      {/* Global Flying Balloons Overlay */}
      <FlyingBalloonsLayer
        palette={palette}
        waveId={balloonWaveId}
      />

      {/* Top-Right Ambient Music Control */}
      <div className="fixed top-5 right-5 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleAudio}
          className="h-10 px-3.5 rounded-full border backdrop-blur-md flex items-center gap-2 text-xs tracking-wider transition-all hover:scale-105 cursor-pointer shadow-xs"
          style={{
            backgroundColor: 'rgba(250, 246, 240, 0.85)',
            borderColor: palette.border,
            color: palette.ink,
          }}
          aria-label={isPlaying ? 'Mute ambient music' : 'Play ambient music'}
        >
          {isPlaying ? (
            <>
              <Music className="w-3.5 h-3.5 animate-pulse" style={{ color: palette.accent }} />
              <span className="hidden sm:inline">♪ Playing</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5" style={{ color: palette.muted }} />
              <span className="hidden sm:inline">♪ Muted</span>
            </>
          )}
        </button>
      </div>

      {/* Section 0: Initial Wax Seal Gate */}
      <OpeningEnvelope
        data={inviteData}
        palette={palette}
        isOpen={isEnvelopeOpen}
        onOpen={handleOpenEnvelope}
      />

      {/* Main Editorial Scroll Flow */}
      <main className="relative max-w-6xl mx-auto">
        <HeroSection
          data={inviteData}
          palette={palette}
          isRevealed={isEnvelopeOpen}
        />

        <WelcomeNote data={inviteData} palette={palette} />

        <SaveTheDateCard data={inviteData} palette={palette} />

        <QuoteBanner data={inviteData} palette={palette} />

        <CountdownSection data={inviteData} palette={palette} />

        <ProgrammeTimeline data={inviteData} palette={palette} />

        <MomentsGallery data={inviteData} palette={palette} />

        <HostsSection data={inviteData} palette={palette} />

        <RsvpSection data={inviteData} palette={palette} />

        <FooterSection data={inviteData} palette={palette} />
      </main>

      {/* Discreet Bottom-Left Template Customizer Trigger (Helpful for Next.js blueprint previewing) */}
      <div className="fixed bottom-5 left-5 z-40">
        <button
          type="button"
          onClick={() => setCustomizerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border backdrop-blur-md text-xs font-sans tracking-wider shadow-sm transition-transform hover:scale-105 cursor-pointer"
          style={{
            backgroundColor: 'rgba(250, 246, 240, 0.9)',
            borderColor: palette.border,
            color: palette.ink,
          }}
        >
          <Sliders className="w-3.5 h-3.5" style={{ color: palette.accent }} />
          <span>Customize Template</span>
        </button>
      </div>

      {/* Template Customizer Drawer */}
      {customizerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-start bg-black/40 backdrop-blur-xs"
          onClick={() => setCustomizerOpen(false)}
        >
          <div
            className="w-full max-w-sm h-full overflow-y-auto p-6 sm:p-7 shadow-2xl border-r flex flex-col justify-between"
            style={{
              backgroundColor: palette.bg,
              borderColor: palette.border,
              color: palette.ink,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p
                    className="font-sans text-[10px] uppercase tracking-[0.26em]"
                    style={{ color: palette.accent }}
                  >
                    Next.js Template Props
                  </p>
                  <h3 className="font-serif text-2xl">Customize Invitation</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomizerOpen(false)}
                  className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
                  aria-label="Close customizer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Color Palette Selector */}
                <div>
                  <label
                    className="block font-sans text-[10px] uppercase tracking-[0.22em] mb-2"
                    style={{ color: palette.muted }}
                  >
                    Editorial Theme
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(PALETTES).map(([key, item]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPaletteKey(key)}
                        className="p-2.5 rounded-xl border text-left transition-all cursor-pointer"
                        style={{
                          backgroundColor: item.surface,
                          borderColor:
                            paletteKey === key ? item.accent : item.border,
                        }}
                      >
                        <span
                          className="block w-4 h-4 rounded-full mb-1.5"
                          style={{ backgroundColor: item.accent }}
                        />
                        <span className="block font-sans text-[11px] font-medium leading-tight">
                          {item.name.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Celebrant Full Name */}
                <div>
                  <label
                    className="block font-sans text-[10px] uppercase tracking-[0.22em] mb-1.5"
                    style={{ color: palette.muted }}
                  >
                    Celebrant Full Name
                  </label>
                  <input
                    type="text"
                    value={inviteData.celebrantFullName}
                    onChange={(e) =>
                      handleFieldUpdate('celebrantFullName', e.target.value)
                    }
                    className="w-full rounded-lg px-3 py-2 text-sm border"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    }}
                  />
                </div>

                {/* Milestone Age & Label */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label
                      className="block font-sans text-[10px] uppercase tracking-[0.22em] mb-1.5"
                      style={{ color: palette.muted }}
                    >
                      Age
                    </label>
                    <input
                      type="text"
                      value={inviteData.milestoneNumber}
                      onChange={(e) =>
                        handleFieldUpdate('milestoneNumber', e.target.value)
                      }
                      className="w-full rounded-lg px-3 py-2 text-sm border"
                      style={{
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      }}
                    />
                  </div>
                  <div className="col-span-2">
                    <label
                      className="block font-sans text-[10px] uppercase tracking-[0.22em] mb-1.5"
                      style={{ color: palette.muted }}
                    >
                      Milestone Subtitle
                    </label>
                    <input
                      type="text"
                      value={inviteData.milestoneLabel}
                      onChange={(e) =>
                        handleFieldUpdate('milestoneLabel', e.target.value)
                      }
                      className="w-full rounded-lg px-3 py-2 text-sm border"
                      style={{
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      }}
                    />
                  </div>
                </div>

                {/* Event Date Display */}
                <div>
                  <label
                    className="block font-sans text-[10px] uppercase tracking-[0.22em] mb-1.5"
                    style={{ color: palette.muted }}
                  >
                    Event Date Label
                  </label>
                  <input
                    type="text"
                    value={inviteData.eventDateFormatted}
                    onChange={(e) =>
                      handleFieldUpdate('eventDateFormatted', e.target.value)
                    }
                    className="w-full rounded-lg px-3 py-2 text-sm border"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    }}
                  />
                </div>

                {/* Venue Name */}
                <div>
                  <label
                    className="block font-sans text-[10px] uppercase tracking-[0.22em] mb-1.5"
                    style={{ color: palette.muted }}
                  >
                    Venue Name
                  </label>
                  <input
                    type="text"
                    value={inviteData.venueName}
                    onChange={(e) =>
                      handleFieldUpdate('venueName', e.target.value)
                    }
                    className="w-full rounded-lg px-3 py-2 text-sm border"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    }}
                  />
                </div>

              </div>
            </div>

            <div className="pt-6 mt-6 border-t space-y-2" style={{ borderColor: palette.border }}>
              <button
                type="button"
                onClick={() => {
                  setIsEnvelopeOpen(false);
                  setCustomizerOpen(false);
                }}
                className="w-full py-2.5 rounded-full border font-sans text-xs uppercase tracking-[0.2em] cursor-pointer"
                style={{ borderColor: palette.border }}
              >
                Replay Opening Gate
              </button>
              <button
                type="button"
                onClick={() => {
                  setInviteData(DEFAULT_INVITATION_DATA);
                  setPaletteKey('champagne');
                }}
                className="w-full py-2 font-sans text-[11px] uppercase tracking-[0.18em] opacity-70 hover:opacity-100 cursor-pointer"
              >
                Reset to Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
