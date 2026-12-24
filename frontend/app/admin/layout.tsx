import type { ReactNode } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isAdminEmail } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { syncAdminRole } from '@/lib/supabase/admin-server';
import AdminNavigation from './admin-navigation';
import Image from 'next/image';
import './admin.css';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured()) redirect('/login?next=%2Fadmin');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=%2Fadmin');
  if (!isAdminEmail(user.email)) redirect('/dashboard');
  let commerceAdminReady = true;
  try {
    await syncAdminRole(user.id);
  } catch {
    commerceAdminReady = false;
  }

  return (
    <main id="eventnova" className="eventnova-admin min-h-screen font-sans">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <Link className="admin-brand" href="/admin"><Image src="/eventnova-header-logo.png" alt="EventNova" width={205} height={48} priority/><small>ADMIN WORKSPACE</small></Link>
        <p className="admin-nav-caption">WORKSPACE</p>
        <AdminNavigation />
        <div className="admin-sidebar-bottom"><span className="admin-status-dot" /> Secure workspace <small>EventNova admin</small></div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar"><div><span className="admin-topbar-kicker">WORKSPACE</span><strong>Administration</strong></div><div className="admin-topbar-actions"><span className="admin-topbar-user">{user.email}</span><Link href="/">View website ↗</Link></div></header>
        <div className="admin-shell space-y-6">
          {!commerceAdminReady && <section className="admin-warning" role="status"><strong>Commerce admin setup is incomplete.</strong> Add the server-only <code>SUPABASE_SERVICE_ROLE_KEY</code> and apply the commerce migration to enable order, invitation, plan and content management. User approval still depends on the existing <code>profiles</code> table.</section>}
          {children}
        </div>
      </div>
    </main>
  );
}
