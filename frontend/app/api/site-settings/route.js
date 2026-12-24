import { getWebsiteSettings } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = await getWebsiteSettings();
  return Response.json({
    siteName: settings.siteName,
    headerLogoUrl: settings.headerLogoUrl,
    footerLogoUrl: settings.footerLogoUrl,
    contactEmail: settings.contactEmail,
    whatsappNumber: settings.whatsappNumber,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
