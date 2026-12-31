'use client';

import SiteHeader from './site-header';

// Thin wrapper: header markup/logic lives in site-header.js (shared with
// info pages). Extra props from callers (e.g. onRequest) are ignored, as
// they were before this extraction.
export default function HomePageHeader() {
  return <SiteHeader variant="home" />;
}
