'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

// Back-to-top for individual invitation template pages only.
// The catalog at exactly /invitations already has the marketing
// chrome (and its own back-to-top), so this hides there.
export default function TemplateBackToTop() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const isCatalog = !pathname || pathname === '/invitations' || pathname === '/invitations/';
  const visible = scrolled && !isCatalog;

  useEffect(() => {
    if (isCatalog) return undefined;
    let ticking = false;
    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > 600);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isCatalog, pathname]);

  if (isCatalog) return null;

  function scrollToTop() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  return (
    <button
      type="button"
      className={`template-back-to-top${visible ? ' is-visible' : ''}`}
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
      <style jsx>{`
        .template-back-to-top {
          position: fixed;
          z-index: 40;
          right: max(20px, env(safe-area-inset-right));
          bottom: calc(24px + env(safe-area-inset-bottom));
          display: grid;
          width: 48px;
          height: 48px;
          place-items: center;
          padding: 0;
          border: 1px solid #e5eaf3;
          border-radius: 50%;
          color: #142139;
          background: #fff;
          box-shadow: 0 12px 28px rgba(16, 32, 64, 0.18);
          cursor: pointer;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateY(8px);
          transition:
            opacity 0.25s ease,
            transform 0.25s ease,
            visibility 0s linear 0.25s;
        }
        .template-back-to-top.is-visible {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateY(0);
          transition:
            opacity 0.25s ease,
            transform 0.25s ease;
        }
        .template-back-to-top svg {
          width: 22px;
          height: 22px;
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .template-back-to-top:focus-visible {
          outline: 3px solid #82aaff;
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .template-back-to-top {
            transition: none;
          }
        }
      `}</style>
    </button>
  );
}
