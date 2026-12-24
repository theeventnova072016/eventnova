'use client';

import { useEffect, useState } from 'react';

const defaults = { siteName: 'EventNova', headerLogoUrl: '/eventnova-header-logo.png', footerLogoUrl: '/eventnova-footer-logo.png', contactEmail: '', whatsappNumber: '' };

export function useSiteSettings() {
  const [settings, setSettings] = useState(defaults);
  useEffect(() => {
    let active = true;
    fetch('/api/site-settings').then((response) => response.ok ? response.json() : null).then((value) => { if (active && value) setSettings({ ...defaults, ...value }); }).catch(() => {});
    return () => { active = false; };
  }, []);
  return settings;
}
