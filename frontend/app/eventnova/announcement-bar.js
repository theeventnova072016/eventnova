import Link from 'next/link';

export default function AnnouncementBar() {
  return (
    <div className="announcement">
      <span className="sparkle" aria-hidden="true">•</span>
      Your next favourite memory is one click away
      <Link href="/#invitation-templates">Explore invites <span aria-hidden="true">↗</span></Link>
    </div>
  );
}
