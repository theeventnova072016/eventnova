import { redirect } from 'next/navigation';

type AdminPageProps = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getAdminBaseUrl() {
  const configured = process.env.LARAVEL_APP_URL;
  if (!configured && process.env.NODE_ENV === 'production') return null;
  return (configured || 'http://127.0.0.1:8000').replace(/\/+$/, '');
}

export default async function LaravelAdminRedirect({ params, searchParams }: AdminPageProps) {
  const [{ path = [] }, query] = await Promise.all([params, searchParams]);
  const suffix = path.length ? `/${path.map((segment) => encodeURIComponent(segment)).join('/')}` : '';
  const queryString = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) value.forEach((item) => queryString.append(key, item));
    else if (typeof value === 'string') queryString.set(key, value);
  }
  const querySuffix = queryString.size ? `?${queryString.toString()}` : '';

  const adminBaseUrl = getAdminBaseUrl();
  if (!adminBaseUrl) return <main style={{ padding: 32, fontFamily: 'system-ui' }}><h1>Admin panel is not connected</h1><p>Set <code>LARAVEL_APP_URL</code> in the frontend deployment to your Laravel backend URL.</p></main>;
  redirect(`${adminBaseUrl}/admin${suffix}${querySuffix}`);
}
