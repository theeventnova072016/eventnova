import Link from 'next/link';
import { getWebsiteSettings } from '@/lib/site-settings';
import { INVITATION_MENU_LABEL } from './nav-constants';

export default async function SiteFooter() {
  const settings = await getWebsiteSettings();

  return (
    <footer className="footer nova-info-footer digital-footer">
      <div className="digital-footer-main">
        <div className="digital-footer-brand">
          <Link href="/" className="brand brand-footer" aria-label={`${settings.siteName} home`}><img className="footer-logo" src={settings.footerLogoUrl} alt={settings.siteName} /></Link>
          <p>Thoughtful digital invitations for weddings, birthdays, and the moments worth gathering for.</p>
        </div>
        <div className="digital-footer-column"><span>EXPLORE</span><Link href="/">Home</Link><Link href="/invitations">{INVITATION_MENU_LABEL}</Link><Link href="/pricing">Pricing</Link><Link href="/about">About Us</Link><Link href="/faq">FAQ</Link><Link href="/contact">Contact Us</Link></div>
        <div className="digital-footer-column"><span>OCCASIONS</span><Link href="/invitations">Weddings</Link><Link href="/invitations">Birthdays</Link><Link href="/invitations">Events</Link></div>
      </div>
      <div className="digital-footer-bottom"><p>© 2026 EventNova. All rights reserved.</p><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></div>
    </footer>
  );
}
