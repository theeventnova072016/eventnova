'use client';

import { useEffect, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'eventnova-theme';
const THEME_EVENT = 'eventnova-theme-change';

// Dark mode is scoped to the #eventnova marketing wrapper only: the
// data-theme attribute is set on that element, never on <html>/<body>,
// so invitation template artwork outside marketing pages is untouched.
function applyTheme(theme) {
  document.getElementById('eventnova')?.setAttribute('data-theme', theme);
}

let memoryTheme = null; // fallback when localStorage is unavailable

function storedTheme() {
  if (memoryTheme) return memoryTheme;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function systemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function subscribeToTheme(onChange) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onChange);
  window.addEventListener(THEME_EVENT, onChange);
  return () => {
    media.removeEventListener('change', onChange);
    window.removeEventListener(THEME_EVENT, onChange);
  };
}

function themeSnapshot() {
  // An explicit stored choice wins over the system preference.
  return storedTheme() || systemTheme();
}

export default function ThemeToggle({ className = '' }) {
  const theme = useSyncExternalStore(subscribeToTheme, themeSnapshot, () => 'light');

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    memoryTheme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private browsing etc.: memoryTheme keeps it for this session.
    }
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: next }));
  }

  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      )}
      <span className="theme-toggle-label">{isDark ? 'Light mode' : 'Dark mode'}</span>
    </button>
  );
}
