import { redirect } from 'next/navigation';
import { safeNextPath } from '@/lib/safe-next';

// /register is a friendly alias for the register tab on /login,
// preserving a safe internal ?next= target.
export default async function RegisterPage({ searchParams }) {
  const params = await searchParams;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;
  const safeNext = safeNextPath(next);
  redirect(safeNext === '/personalize' && !next ? '/login?register=1' : `/login?register=1&next=${encodeURIComponent(safeNext)}`);
}
