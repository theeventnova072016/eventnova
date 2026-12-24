# EventNova frontend

This directory contains a standalone Next.js application. Its pages, invitation
designs, components, assets, styles, configuration, and package lockfile live
inside this directory; it does not import source files from the repository root.

## Run it

1. Copy `.env.example` to `.env.local` and fill in the required values.
2. Run `npm ci` from this directory.
3. Run `npm run dev` from this directory.

## Laravel integration status

This is an isolated copy of the current working Next.js app. It still contains
the existing Next.js API routes, server actions, and Supabase integrations so
that its current flows remain intact. Those backend calls have not yet been
replaced by Laravel REST APIs. Before Laravel can own checkout, administration,
invitations, authentication, settings, and email, those calls need to be moved
behind Laravel endpoints and configured with `NEXT_PUBLIC_API_BASE_URL`.

Do not copy `.env.local` into another project. In particular,
`SUPABASE_SERVICE_ROLE_KEY` is a server-only secret and must never use a
`NEXT_PUBLIC_` prefix.
