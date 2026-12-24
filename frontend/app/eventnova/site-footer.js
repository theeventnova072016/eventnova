import Link from 'next/link';
import { getWebsiteSettings } from '@/lib/site-settings';

export default async function SiteFooter({ showEmailLink = true }) {
  const settings = await getWebsiteSettings();
  const contactEmail = settings.contactEmail;

  return (
    <footer className="footer nova-info-footer digital-footer">
      <div className="digital-footer-main">
        <div className="digital-footer-brand">
          <Link href="/" className="brand brand-footer" aria-label={`${settings.siteName} home`}><img className="footer-logo" src={settings.footerLogoUrl} alt={settings.siteName} /></Link>
          <p>Thoughtful digital invitations for weddings, birthdays, and the moments worth gathering for.</p>
        </div>
        <div className="digital-footer-column"><span>EXPLORE</span><Link href="/">Home</Link><Link href="/invitations">Invitation</Link><Link href="/pricing">Pricing</Link><Link href="/about">About Us</Link><Link href="/faq">FAQ</Link><Link href="/contact">Contact Us</Link></div>
        <div className="digital-footer-column"><span>OCCASIONS</span><Link href="/invitations">Weddings</Link><Link href="/invitations">Birthdays</Link><Link href="/invitations">Events</Link></div>
        <div className="digital-footer-column digital-footer-connect"><span>CONNECT</span>{showEmailLink && <a href={`mailto:${contactEmail}`}>{contactEmail}</a>}<Link href="/contact">Contact EventNova <span aria-hidden="true">↗</span></Link><Link href="/about">About us</Link></div>
      </div>
      <div className="digital-footer-bottom"><p>© 2026 EventNova. All rights reserved.</p><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></div>
    </footer>
  );
}
