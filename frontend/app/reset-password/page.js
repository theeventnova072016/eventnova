import AuthPage from '../eventnova/auth-page';
import { ResetPasswordForm } from '../eventnova/auth-form';
import { safeNextPath } from '@/lib/safe-next';

export const metadata = {
  title: 'Reset password | EventNova',
  description: 'Set a new password for your EventNova account.',
};

function firstValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ResetPasswordPage({ searchParams }) {
  const params = await searchParams;

  return (
    <AuthPage>
      <ResetPasswordForm
        email={typeof firstValue(params.email) === 'string' ? firstValue(params.email) : ''}
        token={typeof firstValue(params.token) === 'string' ? firstValue(params.token) : ''}
        nextPath={safeNextPath(firstValue(params.next))}
      />
    </AuthPage>
  );
}
