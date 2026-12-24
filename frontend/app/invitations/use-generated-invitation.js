'use client';

import { useEffect, useState } from 'react';

export function useGeneratedInvitation() {
  const [personal, setPersonal] = useState(null);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('generated') !== '1') return;
    const receive = (event) => {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'eventnova:personalize-preview') return;
      setPersonal(event.data.details || {});
    };
    window.addEventListener('message', receive);
    window.parent.postMessage({ type: 'eventnova:preview-ready' }, window.location.origin);
    return () => window.removeEventListener('message', receive);
  }, []);
  useEffect(() => {
    if (personal?.music !== 'No music') return;
    const stop = (event) => { if (event.target instanceof HTMLMediaElement && !event.target.muted) event.target.pause(); };
    document.addEventListener('play', stop, true);
    document.querySelectorAll('audio').forEach((audio) => audio.pause());
    return () => document.removeEventListener('play', stop, true);
  }, [personal]);
  return personal;
}

export function invitationTarget(personal, fallback) {
  if (!personal?.date) return fallback;
  const date = String(personal.date).match(/^(\d{4}-\d{2}-\d{2})/);
  if (!date) return fallback;
  const time = String(personal.time || '00:00').match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  let hour = Number(time?.[1] || 0);
  if (time?.[3]?.toUpperCase() === 'PM' && hour < 12) hour += 12;
  if (time?.[3]?.toUpperCase() === 'AM' && hour === 12) hour = 0;
  return new Date(`${date[1]}T${String(hour).padStart(2, '0')}:${time?.[2] || '00'}:00+05:00`).getTime() || fallback;
}

export function invitationDate(value, fallback = '') {
  if (!value) return fallback;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T12:00:00+05:00' : value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Karachi' });
}
