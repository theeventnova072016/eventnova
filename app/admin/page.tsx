
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { savePaymentMethodsAction, toggleUserApprovalAction } from './actions';
import { getPaymentMethodSettings } from '@/lib/payment-methods';
import { isAdminEmail } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import Link from 'next/link';

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6 font-sans">
        <section className="max-w-xl rounded-2xl border-2 border-black bg-white p-8 shadow-xl">
          <h1 className="text-2xl font-black uppercase">Admin access setup</h1>
          <p className="mt-4 leading-7 text-neutral-700">
            Add your Supabase project URL and publishable key to{' '}
            <code>.env.local</code>, then restart the app. Admin accounts are created in Supabase
            Authentication; add their email addresses to <code>ADMIN_EMAILS</code>
            to grant admin access.
          </p>
          <Link className="mt-6 inline-block font-bold underline" href="/login">
            Open login
          </Link>
        </section>
      </main>
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    redirect('/dashboard');
  }

  const { data: users, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error loading users:', error);
  }
  const paymentMethods = await getPaymentMethodSettings();

  return (
    <main className="min-h-screen bg-neutral-100 p-6 font-sans">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between rounded-2xl border-2 border-black bg-black p-6 text-white">
          <div>
            <h1 className="text-2xl font-black uppercase">Admin Portal</h1>
            <p className="text-xs font-bold text-red-500">
              User Approvals Management
            </p>
          </div>

          <a
            href="/dashboard"
            className="rounded-xl border border-black bg-white px-4 py-2 text-xs font-bold text-black hover:bg-neutral-200"
          >
            Back to Dashboard
          </a>
        </div>

        <section className="rounded-2xl border-2 border-black bg-white p-6 shadow">
          <h2 className="text-xl font-black uppercase">Order payment details</h2>
          <p className="mt-2 text-sm text-neutral-600">These account titles and numbers appear when a customer selects a payment method on the order page.</p>
          <form action={savePaymentMethodsAction} className="mt-5 grid gap-4">
            {(['JazzCash', 'Easypaisa', 'Bank transfer'] as const).map((method) => (
              <fieldset key={method} className="grid gap-3 rounded-xl border border-neutral-300 p-4 sm:grid-cols-[140px_1fr_1fr] sm:items-end">
                <legend className="px-1 text-sm font-bold">{method}</legend>
                <label className="grid gap-1 text-xs font-bold">Account title<input required maxLength={100} name={`${method}-title`} defaultValue={paymentMethods[method].accountTitle} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal" /></label>
                <label className="grid gap-1 text-xs font-bold">Number / IBAN<input required maxLength={50} name={`${method}-number`} defaultValue={paymentMethods[method].number} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal" /></label>
              </fieldset>
            ))}
            <button type="submit" className="w-fit rounded-lg border-2 border-black bg-black px-4 py-2 text-xs font-black uppercase text-white hover:bg-neutral-800">Save payment details</button>
          </form>
        </section>

        <div className="overflow-hidden rounded-2xl border-2 border-black bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="border-b-2 border-black bg-neutral-200 text-xs font-black uppercase text-black">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y border-black">
              {users?.map((u) => (
                <tr key={u.id} className="hover:bg-neutral-50">
                  <td className="p-4 font-bold">
                    {u.full_name || 'N/A'}
                  </td>

                  <td className="p-4">
                    {u.email || 'N/A'}
                  </td>

                  <td className="p-4">
                    {u.is_approved ? (
                      <span className="rounded-full border border-green-600 bg-green-100 px-2.5 py-1 text-xs font-black text-green-800">
                        Approved
                      </span>
                    ) : (
                      <span className="rounded-full border border-yellow-600 bg-yellow-100 px-2.5 py-1 text-xs font-black text-yellow-800">
                        Pending
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-right">
                    {u.email !== user.email && (
                      <form
                        action={async () => {
                          'use server';

                          await toggleUserApprovalAction(
                            u.id,
                            u.is_approved
                          );
                        }}
                      >
                        <button
                          type="submit"
                          className={`rounded-lg border-2 border-black px-3 py-1.5 text-xs font-black text-white transition ${
                            u.is_approved
                              ? 'bg-red-500 hover:bg-red-600'
                              : 'bg-green-500 hover:bg-green-600'
                          }`}
                        >
                          {u.is_approved
                            ? 'Revoke Approval'
                            : 'Approve User'}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {(!users || users.length === 0) && (
            <div className="p-8 text-center text-sm font-bold text-neutral-500">
              No users found.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

