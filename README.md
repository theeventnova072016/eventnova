# EventNova with invitation templates

The home page is the EventNova events experience. Its invitation catalog is embedded in the same category section, with filters for Wedding, Birthday, and Events. Selecting a card opens that design’s full preview. The backend’s admin dashboard, login, and token invitation flows remain available.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. The invitation designs are in the home page under “Find your invitation.” The preview routes are under `/invitations/…`.

## Build for production

```bash
npm run build
npm run start
```

The development and build scripts use Next.js Webpack so local audio and video assets in the templates are emitted as static files.

## Supabase setup

The public EventNova page and local invitation previews work without Supabase configuration. Login, the dashboard, admin actions, guest-specific `/invite/[token]` pages, and RSVP persistence require the backend’s Supabase project and schema.

Create `.env.local` with values from your Supabase project:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_CONTACT_EMAIL=hello@example.com
NEXT_PUBLIC_WHATSAPP_NUMBER=
NEXT_PUBLIC_BLOOM_OPENER_VIDEO_URL=
NEXT_PUBLIC_RSVP_ENDPOINT=
```

Keep `SUPABASE_SERVICE_ROLE_KEY` server-only. The database must have the tables and fields used by the app (`profiles`, `weddings`, `guests`, `family_members`, and `wedding_images`) plus the storage buckets used for uploads. The supplied backend archive does not include schema migrations, so create those in Supabase before using the account, guest, upload, and RSVP features.

### Create an administrator login

1. In Supabase, open **Authentication → Users → Add user → Create new user**. Enter the admin email and a strong password you choose, then confirm the account (or send an invitation and set its password from the email).
2. Add that exact email to `.env.local` as `ADMIN_EMAILS`. Multiple administrator emails can be comma-separated.
3. Restart the app and sign in at `http://localhost:3000/login` with that email and the password you set in Supabase. The user management page is at `http://localhost:3000/admin`; wedding, guest, family, and RSVP management is at `http://localhost:3000/dashboard`.

Example:

```dotenv
ADMIN_EMAILS=admin@example.com
```

The existing administrator email remains allowed when `ADMIN_EMAILS` is unset, but it must still be created as a Supabase Auth user. This repository does not contain a default username/password. Do not put passwords or the Supabase service role key in source code. Never commit `.env.local`.

### What the admin can manage

The dashboard reads and writes wedding details, event venues and times, family members, guests, and RSVP statuses through Supabase. `/admin` currently manages user approval. The marketing pages and invitation catalog are stored in code under `app/eventnova` and `app/invitations`; they do not currently have a content management editor. The database schema and Row Level Security policies are not included in this repository, so the app cannot verify or create those in your Supabase project. Configure policies so signed-in users can only read and change their own wedding and its related records.

Set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the business number with country code and digits only (for example, `923001234567`) to direct the floating WhatsApp button to EventNova.

## Backend framework

The supplied `backend.zip` is a Next.js 16 + Supabase application. It does not contain Laravel source or migrations; this integration preserves that backend and adds the Next.js EventNova frontend and all available invitation designs to it.
