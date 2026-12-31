import AuthPage from '../eventnova/auth-page';
import { AuthForm } from '../eventnova/auth-form';
import { safeNextPath } from '@/lib/safe-next';

export const metadata = {
  title: 'Login or register | EventNova',
  description: 'Log in or create an EventNova account for unlimited invitation personalization.',
};

// Customer login/register. (Admin sign-in remains at the Laravel
// backend's /admin/login directly; /login no longer redirects there.)
export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const register = Array.isArray(params.register) ? params.register[0] : params.register;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;

  return (
    <AuthPage>
      <AuthForm
        initialMode={register === '1' || register === 'true' ? 'register' : 'login'}
        nextPath={safeNextPath(next)}
      />
    </AuthPage>
  );
}
