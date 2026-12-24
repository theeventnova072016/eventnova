'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSiteSettings } from './use-site-settings';

export default function HomePageHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useSiteSettings();

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header home-site-header">
      <button className={`menu-toggle${menuOpen ? ' is-open' : ''}`} type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
      </button>
      <Link href="/" className="brand" aria-label="EventNova home" onClick={closeMenu}>
        <img className="brand-logo" src={settings.headerLogoUrl} alt={settings.siteName} />
      </Link>
      <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
        <Link className="active" href="/" onClick={closeMenu}>Home</Link>
        <Link href="/invitations" onClick={closeMenu}>Invitation</Link>
        <Link href="/pricing" onClick={closeMenu}>Pricing</Link>
        <Link href="/about" onClick={closeMenu}>About Us</Link>
        <Link href="/contact" onClick={closeMenu}>Contact Us</Link>
      </nav>
      <div className="header-actions">
        <Link className="button button-small" href="/personalize" onClick={closeMenu}>Personalize <span>↗</span></Link>
        <Link className="button button-small" href="/order">Request your invitation <span>↗</span></Link>
      </div>
    </header>
  );
}
