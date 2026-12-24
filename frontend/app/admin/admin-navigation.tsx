'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
  ['Overview', '/admin', '◫'],
  ['Payment details', '/admin/payments', '◉'],
  ['Orders', '/admin/orders', '▤'],
  ['Invitations', '/admin/invitations', '◇'],
  ['Plans & pricing', '/admin/plans', '◈'],
  ['Website content', '/admin/content', '▧'],
  ['User approvals', '/admin/users', '♙'],
];

export default function AdminNavigation() {
  const pathname = usePathname();
  return <nav className="admin-nav">{navigation.map(([label, href, icon]) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}><span aria-hidden="true">{icon}</span> {label}</Link>)}</nav>;
}
