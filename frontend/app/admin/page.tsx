import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

const dashboardLinks = [
  { title: 'Payment details', description: 'Edit the account details shown at checkout.', href: '/admin/payments', icon: '◉' },
  { title: 'Orders', description: 'Review order details and verify manual payments.', href: '/admin/orders', icon: '▤' },
  { title: 'Invitations', description: 'Manage the invitation catalog and issued invitations.', href: '/admin/invitations', icon: '◇' },
  { title: 'Plans & pricing', description: 'Update plans and pricing displayed at checkout.', href: '/admin/plans', icon: '◈' },
  { title: 'Website content', description: 'Manage published pages and sections.', href: '/admin/content', icon: '▧' },
  { title: 'User approvals', description: 'Review account access requests.', href: '/admin/users', icon: '♙' },
];

export default async function AdminOverviewPage() {
  const supabase = await createClient();
  const [orders, templates, users] = await Promise.all([
    supabase.from('eventnova_orders').select('id', { count: 'exact', head: true }),
    supabase.from('eventnova_templates').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
  ]);

  return <>
    <section id="overview" className="admin-header flex items-center justify-between rounded-2xl p-6">
      <div><p className="admin-eyebrow">EVENTNOVA CONTROL CENTER</p><h1>Welcome to your workspace</h1><p>Manage orders, invitations, pricing and account access.</p></div>
    </section>
    <section className="admin-stats" aria-label="Workspace summary">
      <article className="admin-stat-card"><span className="admin-stat-icon">▤</span><div><p>Total orders</p><strong>{orders.count ?? '—'}</strong></div><small>All submitted orders</small></article>
      <article className="admin-stat-card"><span className="admin-stat-icon">◇</span><div><p>Invitation designs</p><strong>{templates.count ?? '—'}</strong></div><small>Catalog templates</small></article>
      <article className="admin-stat-card"><span className="admin-stat-icon">♙</span><div><p>Accounts</p><strong>{users.count ?? '—'}</strong></div><small>Profiles available</small></article>
    </section>
    <section className="admin-overview-section"><div className="admin-section-title"><div><p className="admin-eyebrow">QUICK ACCESS</p><h2>Workspace sections</h2></div><span>Choose a section to continue</span></div>
      <div className="admin-shortcuts">{dashboardLinks.map((item) => <Link href={item.href} key={item.href} className="admin-shortcut"><span className="admin-shortcut-icon">{item.icon}</span><span><strong>{item.title}</strong><small>{item.description}</small></span><span className="admin-shortcut-arrow">↗</span></Link>)}</div>
    </section>
  </>;
}
