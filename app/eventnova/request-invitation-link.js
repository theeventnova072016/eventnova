'use client';

import { useState } from 'react';
import { InvitationRequestDialog } from './invitation-request-dialog';

export default function RequestInvitationLink({ className = '', children, contactEmail }) {
  const [open, setOpen] = useState(false);
  const email = contactEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'ahmaddeveloper0370@gmail.com';

  return (
    <>
      <button className={className} type="button" onClick={() => setOpen(true)}>
        {children}
      </button>
      <InvitationRequestDialog
        open={open}
        onClose={() => setOpen(false)}
        contactEmail={email}
        variant="digital"
      />
    </>
  );
}
