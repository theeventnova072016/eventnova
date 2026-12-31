'use client';

import SiteHeader from './site-header';

// Thin wrapper: header markup/logic lives in site-header.js (shared with
// the home page). actionLabel/actionHref/includePersonalizeInMenu are
// preserved and forwarded.
export default function InfoPageHeader({ actionLabel, actionHref, includePersonalizeInMenu = false }) {
  return (
    <SiteHeader
      variant="info"
      actionLabel={actionLabel}
      actionHref={actionHref}
      includePersonalizeInMenu={includePersonalizeInMenu}
    />
  );
}
