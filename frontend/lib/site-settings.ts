import 'server-only';

export type WebsiteSettings = {
  siteName: string;
  headerLogoUrl: string;
  footerLogoUrl: string;
  contactEmail: string;
  contactRecipientEmail: string;
  whatsappNumber: string;
};

export const defaultWebsiteSettings: WebsiteSettings = {
  siteName: 'EventNova',
  headerLogoUrl: '/eventnova-header-logo.png',
  footerLogoUrl: '/eventnova-footer-logo.png',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@eventnova.pk',
  contactRecipientEmail: process.env.CONTACT_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@eventnova.pk',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '',
};

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  try {
    const apiBase = process.env.LARAVEL_API_URL || 'http://127.0.0.1:8000/api';
    const response = await fetch(`${apiBase.replace(/\/$/, '')}/site-settings`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    const payload = await response.json();
    const saved = response.ok && payload?.website && typeof payload.website === 'object' ? payload.website as Partial<WebsiteSettings> : {};
    return Object.fromEntries(Object.entries(defaultWebsiteSettings).map(([key, fallback]) => [key, typeof saved[key as keyof WebsiteSettings] === 'string' ? saved[key as keyof WebsiteSettings] : fallback])) as WebsiteSettings;
  } catch {
    return defaultWebsiteSettings;
  }
}
