'use client';

import Link from 'next/link';

export default function RequestInvitationLink({ className = '', children }) {
  return (
    <Link
      className={className}
      href="/?request=1"
      onClick={(event) => {
        if (window.location.pathname !== '/') return;
        event.preventDefault();
        window.dispatchEvent(new Event('eventnova:open-invitation-request'));
      }}
    >
      {children}
    </Link>
  );
}
