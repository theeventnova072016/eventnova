# EventNova

EventNova is split into a standalone Next.js frontend in `frontend/` and a Laravel 13 application in `backend/`. The storefront keeps its existing invitation pages. Checkout order creation, plan prices, payment instructions, brand contact settings, and the new admin workspace use Laravel with a local SQLite database.

## Run locally

Run Laravel from the backend folder:

```bash
cd backend
php8.4 artisan serve --host=127.0.0.1 --port=8000
```

Run the frontend from another terminal:

```bash
cd frontend
npm install
npm run dev -- --hostname 127.0.0.1 --port 3000
```

The frontend reads `LARAVEL_API_URL` from `frontend/.env.local` (already set for local development) and defaults to `http://127.0.0.1:8000/api`.

- Storefront: `http://127.0.0.1:3000`
- Checkout: `http://127.0.0.1:3000/order`
- Checkout confirmation: `http://127.0.0.1:3000/order/success`
- Laravel admin: `http://127.0.0.1:8000/admin`
- Laravel health check: `http://127.0.0.1:8000/up`

If port 3000 is occupied by another Next.js process, Next.js may start on port 3001; use the URL printed in its terminal.

## Admin workspace

The Laravel admin sign-in is at `/admin/login`. It provides a commerce dashboard, order creation and review, payment and fulfilment status updates, invitation catalogue records, plan pricing, editable public contact/logo/payment settings, and new-order notifications. An order detail page can create or edit a form-prefilled invitation; saving snapshots the selected template and invitation data, then creates a customer URL under `/i/{token}` on the frontend. A seeded local administrator is configured in the ignored `backend/.env` file. Change its password before exposing this development application to the internet.

Order submissions from the frontend are validated and stored by Laravel in `backend/database/database.sqlite`. The checkout redirects to an order confirmation page and Laravel attempts a confirmation email to the customer and a new-order email to `ADMIN_EMAIL`. Email delivery requires a configured Laravel transport. The starter `.env` uses `MAIL_MAILER=log` for local development, which writes messages to the Laravel log instead of delivering them. Configure `MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_ENCRYPTION`, and `MAIL_FROM_ADDRESS` in `backend/.env` for real delivery. The demo payment account details can be replaced under **Site settings**.

## Backend boundary

Laravel owns the commerce features listed above. Some existing account, guest dashboard, RSVP, and invitation-token flows in the frontend still use their previous Supabase integration; they have not yet been migrated to Laravel. Those flows require their existing Supabase configuration until their Laravel endpoints and data migration are completed.
