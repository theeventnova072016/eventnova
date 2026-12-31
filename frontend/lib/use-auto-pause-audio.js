'use client';

import { useEffect, useRef } from 'react';

/**
 * Pause template music when the page is hidden or left (tab switch, app
 * switch, screen lock, navigation). Music is never resumed automatically:
 * the guest presses play again if they want it back.
 *
 * `pause` may be any callback, so Web Audio (oscillator) players can pass
 * their own stop function.
 */
export function usePauseOnPageHidden(pause) {
  const pauseRef = useRef(pause);
  useEffect(() => { pauseRef.current = pause; }, [pause]);

  useEffect(() => {
    const pauseIfHidden = () => {
      if (document.visibilityState === 'hidden') pauseRef.current?.();
    };
    const pauseOnLeave = () => pauseRef.current?.();
    document.addEventListener('visibilitychange', pauseIfHidden);
    window.addEventListener('pagehide', pauseOnLeave);
    return () => {
      document.removeEventListener('visibilitychange', pauseIfHidden);
      window.removeEventListener('pagehide', pauseOnLeave);
    };
  }, []);
}

/**
 * Auto-pause an <audio> element held in a ref. `onPause` (optional) lets the
 * template sync its own playing state when it has no onPause handler on the
 * element itself.
 */
export function useAutoPauseAudio(audioRef, onPause) {
  usePauseOnPageHidden(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
      onPause?.();
    }
  });
}
