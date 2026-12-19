'use client';

import { useState } from 'react';
import Link from 'next/link';
import RequestInvitationLink from './request-invitation-link';

export default function InfoPageHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header info-site-header">
      <button className={`menu-toggle${menuOpen ? ' is-open' : ''}`} type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
      </button>
      <Link href="/" className="brand" aria-label="EventNova home" onClick={closeMenu}><img className="brand-logo" src="/eventnova-header-logo.png" alt="EventNova" /></Link>
      <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
        <Link href="/" onClick={closeMenu}>Home</Link><Link href="/invitations" onClick={closeMenu}>Invitation</Link><Link href="/pricing" onClick={closeMenu}>Pricing</Link><Link href="/about" onClick={closeMenu}>About Us</Link><Link href="/faq" onClick={closeMenu}>FAQ</Link><Link href="/contact" onClick={closeMenu}>Contact Us</Link>
      </nav>
      <div className="header-actions"><RequestInvitationLink className="button button-small">Request your invitation <span>↗</span></RequestInvitationLink></div>
    </header>
  );
}
