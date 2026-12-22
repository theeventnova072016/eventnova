import Link from 'next/link';

export default function RequestInvitationLink({ className = '', children }) {
  return <Link className={className} href="/order">{children}</Link>;
}
