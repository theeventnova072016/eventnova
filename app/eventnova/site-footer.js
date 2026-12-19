import Link from 'next/link';

export default function SiteFooter() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'ahmaddeveloper0370@gmail.com';

  return (
    <footer className="footer nova-info-footer digital-footer">
      <div className="digital-footer-main">
        <div className="digital-footer-brand">
          <Link href="/" className="brand brand-footer" aria-label="EventNova home"><img className="footer-logo" src="/eventnova-footer-logo.png" alt="EventNova" /></Link>
          <p>Thoughtful digital invitations for weddings, birthdays, and the moments worth gathering for.</p>
        </div>
        <div className="digital-footer-column"><span>EXPLORE</span><Link href="/">Home</Link><Link href="/invitations">Invitation</Link><Link href="/pricing">Pricing</Link><Link href="/about">About Us</Link><Link href="/faq">FAQ</Link><Link href="/contact">Contact Us</Link></div>
        <div className="digital-footer-column"><span>OCCASIONS</span><Link href="/invitations">Weddings</Link><Link href="/invitations">Birthdays</Link><Link href="/invitations">Events</Link></div>
        <div className="digital-footer-column digital-footer-connect"><span>CONNECT</span><a href={`mailto:${contactEmail}`}>{contactEmail}</a><Link href="/contact">Contact EventNova <span aria-hidden="true">↗</span></Link><Link href="/about">About us</Link></div>
      </div>
      <div className="digital-footer-bottom"><span>✦</span><p>© 2026 EventNova. All rights reserved.</p><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></div>
    </footer>
  );
}
