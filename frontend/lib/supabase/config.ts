export function isSupabaseConfigured() {
  const apiKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && apiKey
  );
}
