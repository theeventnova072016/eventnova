import AuthPage from '../eventnova/auth-page';
import { ForgotPasswordForm } from '../eventnova/auth-form';
import { safeNextPath } from '@/lib/safe-next';

export const metadata = {
  title: 'Forgot password | EventNova',
  description: 'Request a password reset link for your EventNova account.',
};

export default async function ForgotPasswordPage({ searchParams }) {
  const params = await searchParams;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;

  return (
    <AuthPage>
      <ForgotPasswordForm nextPath={safeNextPath(next)} />
    </AuthPage>
  );
}
