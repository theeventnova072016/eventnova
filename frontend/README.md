# EventNova frontend

Standalone Next.js 16 application for the public website, invitation templates, customer dashboard, guest management and RSVP experience. Commerce orders, plan/payment/site settings and admin operations are handled by the Laravel app in `../backend`.

## Local

```bash
cp .env.example .env.local
npm ci
npm run dev
```

Run Laravel separately from `../backend` and set these values in `.env.local`:

```env
LARAVEL_API_URL=http://127.0.0.1:8000/api
LARAVEL_APP_URL=http://127.0.0.1:8000
```

## Render deployment

Deploy `frontend/` as a Render **Web Service** with Root Directory `frontend`, Build Command `npm ci && npm run build`, and Start Command `npm start`. This must be a web service because the app uses server rendering and API routes.

Set `LARAVEL_API_URL` and `LARAVEL_APP_URL` to the Laravel web service URL. Configure the Supabase URL and publishable key for customer authentication, dashboard, and guest flows. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only; published invitation lookup still uses it.

Contact form enquiries are stored by Laravel via `LARAVEL_API_URL` (`POST /enquiries`); the frontend needs no email provider keys. reCAPTCHA needs the public `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` here, and the secret key only on the Laravel service, which verifies tokens for orders and enquiries. See `../backend/README.md` for the full Render setup.
