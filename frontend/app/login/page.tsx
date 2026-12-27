import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function LoginRedirect() {
  const configured = process.env.LARAVEL_APP_URL;
  if (!configured && process.env.NODE_ENV === 'production') return <main style={{ padding: 32, fontFamily: 'system-ui' }}><h1>Admin sign-in is not connected</h1><p>Set <code>LARAVEL_APP_URL</code> in the frontend deployment to your Laravel backend URL.</p></main>;
  const baseUrl = (configured || 'http://127.0.0.1:8000').replace(/\/+$/, '');
  redirect(`${baseUrl}/admin/login`);
}
