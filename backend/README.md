# EventNova Laravel backend

Laravel owns the admin panel, order creation, plan and payment settings, and published invitation records. The Next.js app handles the public website, customer dashboard, invitation preview, guest and RSVP flows.

## Local setup

From `backend/`:

```bash
cp .env.example .env
php8.4 /usr/local/bin/composer install
php8.4 artisan key:generate
touch database/database.sqlite
php8.4 artisan migrate --seed
npm install --ignore-scripts
npm run build
php8.4 artisan serve --host=127.0.0.1 --port=8000
```

Set a unique `ADMIN_PASSWORD` in `.env` before `migrate --seed`. The seeder creates or updates the configured `ADMIN_EMAIL` admin and adds plans, invitation catalogue entries, and demo payment details. Change the demo payment details in the admin panel before accepting real payments.

In `frontend/.env.local`, set `LARAVEL_API_URL=http://127.0.0.1:8000/api` and `LARAVEL_APP_URL=http://127.0.0.1:8000`.

## Render deployment

Create three Render services from this repository, all in the same region:

1. **Frontend web service:** Root Directory `frontend`, Build Command `npm ci && npm run build`, Start Command `npm start`.
2. **Laravel web service:** Root Directory `backend`, Runtime `Docker`. Render builds the included `Dockerfile` and starts FrankenPHP using `Caddyfile`.
3. **PostgreSQL:** Create a persistent Render Postgres database. Connect Laravel to its internal URL using `DB_CONNECTION=pgsql` and `DB_URL`.

Configure these backend environment variables:

- `APP_KEY`: generate once with `php artisan key:generate --show`; keep it stable across deploys.
- `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` set to the Laravel service’s HTTPS URL.
- `DB_CONNECTION=pgsql`, `DB_URL` set to the Render database’s internal URL.
- `SESSION_DRIVER=database`, `CACHE_STORE=database`, `QUEUE_CONNECTION=database`, and `SESSION_SECURE_COOKIE=true`.
- `FRONTEND_URL` set to the frontend service’s HTTPS URL (used for customer password-reset links, `{FRONTEND_URL}/reset-password`).
- `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` for the first admin seed.
- `RECAPTCHA_SECRET_KEY` for server-side Google reCAPTCHA verification.
- SMTP settings for order emails: `MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_ENCRYPTION`, `MAIL_FROM_ADDRESS`, and `MAIL_FROM_NAME`.

Run migrations and seed the first admin against the Render database as a release step:

```bash
php artisan migrate --force
php artisan db:seed --force
```

Configure these frontend environment variables:

- `LARAVEL_API_URL=https://<laravel-service>.onrender.com/api`
- `LARAVEL_APP_URL=https://<laravel-service>.onrender.com`
- Supabase URL and publishable key for customer sign-in/dashboard and RSVP features; server-only `SUPABASE_SERVICE_ROLE_KEY` for published invitation lookup.
- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` and `RECAPTCHA_SECRET_KEY` for reCAPTCHA. Set the same secret on the Laravel service. The integration stays off until keys are supplied.
- `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_EMAIL` for contact form delivery.

After deploy, use the frontend service URL as the client test link. Orders submitted there are sent to Laravel and stored in Postgres. The admin panel is at the Laravel service URL plus `/admin/login`.

## Admin pages

- `/admin` dashboard
- `/admin/orders` order list and detail
- `/admin/invitations` invitation catalogue and published links
- `/admin/plans` plans and pricing
- `/admin/settings` site and payment settings
- `/admin/profile` administrator profile
- `/admin/administrators` administrator account management
- `/admin/customers` registered customer accounts (read-only)
- `/admin/login` administrator sign-in
