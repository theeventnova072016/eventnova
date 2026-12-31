'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import RequestInvitationLink from './request-invitation-link';
import { useSiteSettings } from './use-site-settings';
import {
  INVITATION_MENU_LABEL,
  LOGIN_HREF,
  PERSONALIZE_HREF,
  REGISTER_HREF,
} from './nav-constants';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/invitations', label: INVITATION_MENU_LABEL },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About Us' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact Us' },
];

const DRAWER_QUERY = '(max-width: 1180px)';

function isActive(pathname, href) {
  if (!pathname) return false;
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

function LoginIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  );
}

function RegisterIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="10" cy="8" r="4" />
      <path d="M2.5 21c0-3.9 3.4-6.5 7.5-6.5 1.6 0 3 .4 4.2 1.1" />
      <path d="M18 15v6M15 18h6" />
    </svg>
  );
}

function PersonalizeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M11 3l1.7 5.3L18 10l-5.3 1.7L11 17l-1.7-5.3L4 10l5.3-1.7L11 3z" />
      <path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" />
      <path d="M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}

// Shared header for the home page and info/marketing pages.
// Preserves the old props: actionLabel/actionHref override the secondary
// "Request your invitation" action, and includePersonalizeInMenu is still
// accepted for call-site compatibility (Phase 1 always shows Personalize
// last in the mobile menu, so it no longer gates anything).
export default function SiteHeader({
  variant = 'info',
  actionLabel,
  actionHref,
  includePersonalizeInMenu = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  // Track the drawer breakpoint so the closed drawer can be made inert
  // on mobile without ever hiding the desktop nav from assistive tech.
  const isDrawerLayout = useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(DRAWER_QUERY);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(DRAWER_QUERY).matches,
    () => false,
  );
  const settings = useSiteSettings();
  const pathname = usePathname();
  const router = useRouter();
  // Customer account state. Starts as guest (matching SSR) and updates
  // after /api/customer/me resolves, so there is no hydration mismatch.
  const [customer, setCustomer] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/customer/me', { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) return null;
        const data = await response.json().catch(() => null);
        return data?.user || null;
      })
      .then((user) => {
        if (!cancelled) setCustomer(user);
      })
      .catch(() => {
        if (!cancelled) setCustomer(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch('/api/customer/logout', { method: 'POST', cache: 'no-store' });
    } catch {
      // The proxy clears the cookie even when the backend is down; if the
      // request itself failed we still reset local state to guest.
    } finally {
      setCustomer(null);
      setLoggingOut(false);
      setAccountOpen(false);
      closeMenu();
      router.refresh();
    }
  }

  const customerFirstName = customer?.name?.trim().split(/\s+/)[0] || 'Account';
  const toggleRef = useRef(null);
  const closeRef = useRef(null);
  const wasOpenRef = useRef(false);

  const personalizeInMenu = includePersonalizeInMenu || true;
  const requestLabel = actionLabel || (actionHref ? 'Explore' : 'Request your invitation');
  const navLinks = variant === 'home' ? NAV_LINKS.filter((link) => link.href !== '/faq') : NAV_LINKS;

  function closeMenu() {
    setMenuOpen(false);
  }

  // Close on route change (link clicks also close explicitly).
  const [previousPathname, setPreviousPathname] = useState(pathname);
  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    setMenuOpen(false);
    setAccountOpen(false);
  }

  // Body scroll lock, Escape to close, and focus management for the drawer.
  useEffect(() => {
    if (!menuOpen) {
      if (wasOpenRef.current) toggleRef.current?.focus();
      wasOpenRef.current = false;
      return undefined;
    }
    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  // Account dropdown: click-outside and Escape close it.
  useEffect(() => {
    if (!accountOpen) return undefined;
    const onPointerDown = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [accountOpen]);

  const requestAction = (className) =>
    actionHref ? (
      <Link className={className} href={actionHref} onClick={closeMenu}>
        {requestLabel} <span aria-hidden="true">↗</span>
      </Link>
    ) : (
      <RequestInvitationLink className={className} onClick={closeMenu}>
        {requestLabel} <span aria-hidden="true">↗</span>
      </RequestInvitationLink>
    );

  return (
    <header className={`site-header ${variant === 'home' ? 'home-site-header' : 'info-site-header'}`}>
      <Link href="/" className="brand" aria-label={`${settings.siteName} home`} onClick={closeMenu}>
        <img className="brand-logo" src={settings.headerLogoUrl} alt={settings.siteName} />
      </Link>

      <button
        type="button"
        className={`menu-backdrop${menuOpen ? ' is-open' : ''}`}
        aria-label="Close menu"
        aria-hidden={!menuOpen}
        tabIndex={-1}
        onClick={closeMenu}
      />

      <nav
        id="eventnova-main-nav"
        className={`main-nav${menuOpen ? ' open' : ''}`}
        aria-label="Main navigation"
        inert={isDrawerLayout && !menuOpen ? true : undefined}
      >
        <div className="drawer-head">
          <span className="drawer-title">Menu</span>
          <button
            ref={closeRef}
            type="button"
            className="drawer-close"
            aria-label="Close menu"
            onClick={closeMenu}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        {navLinks.map((link, index) => (
          <Link
            key={link.href}
            href={link.href}
            className={`main-nav-link${isActive(pathname, link.href) ? ' active' : ''}`}
            aria-current={isActive(pathname, link.href) ? 'page' : undefined}
            style={{ '--drawer-index': index }}
            onClick={closeMenu}
          >
            {link.label}
          </Link>
        ))}

        <div className="drawer-auth" style={{ '--drawer-index': navLinks.length }}>
          {customer ? (
            <>
              <div className="drawer-account">
                <span className="drawer-account-name">{customer.name || 'Your account'}</span>
                {customer.email && <span className="drawer-account-email">{customer.email}</span>}
              </div>
              <button type="button" className="drawer-auth-link drawer-logout" onClick={handleLogout} disabled={loggingOut}>
                <LogoutIcon /> {loggingOut ? 'Logging out…' : 'Logout'}
              </button>
            </>
          ) : (
            <>
              <Link className="drawer-auth-link" href={LOGIN_HREF} onClick={closeMenu}>
                <LoginIcon /> Login
              </Link>
              <Link className="drawer-auth-link" href={REGISTER_HREF} onClick={closeMenu}>
                <RegisterIcon /> Register
              </Link>
            </>
          )}
        </div>

        <div className="drawer-actions" style={{ '--drawer-index': navLinks.length + 1 }}>
          {requestAction('button button-secondary drawer-request')}
          {personalizeInMenu && (
            <Link className="button button-primary drawer-personalize" href={PERSONALIZE_HREF} onClick={closeMenu}>
              <PersonalizeIcon /> Personalize
            </Link>
          )}
        </div>
      </nav>

      <div className="header-actions">
        <div
          className="header-account-menu"
          ref={accountRef}
          onMouseEnter={() => setAccountOpen(true)}
          onMouseLeave={() => setAccountOpen(false)}
        >
          <button
            type="button"
            className={`header-icon-link header-account-toggle${customer ? ' is-account' : ''}`}
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            aria-label={customer ? `Account menu for ${customer.name || customerFirstName}` : 'Account menu — login or register'}
            title={customer ? (customer.name || customer.email || customerFirstName) : 'Login / Register'}
            onClick={() => setAccountOpen((open) => !open)}
          >
            <LoginIcon />
          </button>
          {accountOpen && (
            <div className="header-account-dropdown" role="menu" aria-label="Account">
              {customer ? (
                <>
                  <div className="header-account-summary">
                    <span className="header-account-name">{customer.name || 'Your account'}</span>
                    {customer.email && <span className="header-account-email">{customer.email}</span>}
                  </div>
                  <Link className="header-account-item" role="menuitem" href={PERSONALIZE_HREF} onClick={() => { setAccountOpen(false); closeMenu(); }}>
                    <PersonalizeIcon /> Personalize
                  </Link>
                  <button
                    type="button"
                    className="header-account-item header-account-logout"
                    role="menuitem"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    <LogoutIcon /> {loggingOut ? 'Logging out…' : 'Logout'}
                  </button>
                </>
              ) : (
                <>
                  <Link className="header-account-item" role="menuitem" href={LOGIN_HREF} onClick={() => setAccountOpen(false)}>
                    <LoginIcon /> Login
                  </Link>
                  <Link className="header-account-item" role="menuitem" href={REGISTER_HREF} onClick={() => setAccountOpen(false)}>
                    <RegisterIcon /> Register
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
        {requestAction('button button-small button-secondary header-request')}
        <Link
          className="button button-small button-secondary header-personalize"
          href={PERSONALIZE_HREF}
          onClick={closeMenu}
        >
          Personalize <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <div className="mobile-header-actions">
        <button
          ref={toggleRef}
          className={`menu-toggle${menuOpen ? ' is-open' : ''}`}
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="eventnova-main-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
