import 'server-only';

import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error('Supabase server credentials are not configured.');
  return createSupabaseClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function syncAdminRole(userId: string) {
  const service = createServiceClient();
  const { error } = await service.from('eventnova_user_roles').upsert({
    user_id: userId,
    role: 'admin',
  }, { onConflict: 'user_id,role', ignoreDuplicates: true });
  if (error) throw new Error('Administrator permissions need the commerce migration.');
}
