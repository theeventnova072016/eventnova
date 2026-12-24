'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function PageBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav className="site-breadcrumb" aria-label="Breadcrumb">
      <ol className="site-breadcrumb-list">
        {items.map((item, index) => (
          <li className="site-breadcrumb-item" key={`${item.label}-${index}`}>
            {index > 0 && <span className="site-breadcrumb-separator" aria-hidden="true">✳</span>}
            {item.href ? (
              <Link className="site-breadcrumb-link" href={item.href}>
                {index === 0 && (
                  <span className="site-breadcrumb-home-icon" aria-hidden="true">
                    <svg viewBox="0 0 20 20" focusable="false">
                      <path d="m3 9 7-6 7 6v7a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1V9Z" />
                    </svg>
                  </span>
                )}
                {item.label}
              </Link>
            ) : (
              <span className="site-breadcrumb-current" aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function InvitationPageBreadcrumb() {
  const pathname = usePathname() || '/invitations';
  if (pathname === '/invitations') return null;

  const segments = pathname.split('/').filter(Boolean);
  const items: BreadcrumbItem[] = [{ label: 'Home', href: '/' }];

  if (segments[0] === 'invitations') {
    items.push({ label: 'Invitation', href: segments.length > 1 ? '/invitations' : undefined });
    const detailSegments = segments.slice(1);
    if (detailSegments[0] === 'events') {
      items.push({ label: 'Events', href: '/invitations' });
      detailSegments.shift();
    }

    detailSegments.forEach((segment, index) => {
      const label = segment
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      items.push({
        label,
        href: index < detailSegments.length - 1
          ? `/invitations/${detailSegments.slice(0, index + 1).join('/')}`
          : undefined,
      });
    });
  }

  return <PageBreadcrumb items={items} />;
}
