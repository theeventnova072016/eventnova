import Link from 'next/link';
import { REQUEST_INVITATION_HREF } from './nav-constants';

export default function RequestInvitationLink({ className = '', children, onClick }) {
  return (
    <Link className={className} href={REQUEST_INVITATION_HREF} onClick={onClick}>
      {children}
    </Link>
  );
}
