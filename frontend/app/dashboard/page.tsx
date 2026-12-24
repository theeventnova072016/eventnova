// app/dashboard/page.tsx

import { createClient } from '@/lib/supabase/server';
import GuestManagement from '@/components/dashboard/GuestManagement';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { templates } from '../template-data';

const invitationTemplates = templates.map(({ name, style, href, image, category }) => ({
  name,
  style,
  href,
  category,
  image: typeof image === 'string' ? image : image.src,
}));

export default async function DashboardPage() {
  if (
    !isSupabaseConfigured()
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ef] px-5 py-16 text-[#182522]">
        <section className="w-full max-w-xl rounded-3xl border border-[#ded8ce] bg-white p-8 shadow-xl shadow-[#302b2110] sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8b7355]">
            EventNova dashboard
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Connect your Supabase project
          </h1>
          <p className="mt-4 leading-7 text-[#626962]">
            The dashboard needs your project URL and public publishable key before it
            can load accounts, invitations, or guest lists.
          </p>
          <div className="mt-6 rounded-2xl bg-[#f7f4ef] p-5 font-mono text-sm leading-7 text-[#39443e]">
            <p>NEXT_PUBLIC_SUPABASE_URL=...</p>
            <p>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...</p>
          </div>
          <p className="mt-5 text-sm leading-6 text-[#626962]">
            Add both values to <code className="font-semibold">.env.local</code>{' '}
            using the API settings for your Supabase project, then restart the
            development server.
          </p>
          <Link
            href="/login"
            className="mt-7 inline-flex rounded-full bg-[#183c34] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#24584c]"
          >
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Fetch wedding details
  const { data: weddingData } = await supabase
    .from('weddings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  // Fetch guests
  const { data: guestsData } = await supabase
    .from('guests')
    .select('*')
    .eq('wedding_id', weddingData?.id || '')
    .order('created_at', { ascending: false });

  // Fetch family members - THIS IS THE IMPORTANT PART
  const { data: familyMembersData } = await supabase
    .from('family_members')
    .select('*')
    .eq('wedding_id', weddingData?.id || '')
    .order('created_at', { ascending: true });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  return (
    <GuestManagement
      key={JSON.stringify([weddingData, guestsData, familyMembersData])}
      initialWedding={weddingData || null}
      initialGuests={guestsData || []}
      initialFamilyMembers={familyMembersData || []}
      invitationTemplates={invitationTemplates}
      baseUrl={baseUrl}
    />
  );
}
