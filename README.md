# DYFI Travel Club

Private trip-booking web app and installable PWA for the Nayattupara Mekhala Committee. developed by FasLax Digital Solutions.
Members book seats from a short form; the Secretary manages trips,
payments and cancellations from a hidden English dashboard at `/admin`.

Stack: Next.js 15 (App Router), Tailwind 3, Supabase (Postgres, Auth, Storage), Vercel.

## Local setup
1. `npm install`
2. Create a Supabase project. In Auth settings, turn OFF "Allow new users to sign up".
3. In the SQL Editor run, in order:
   `supabase/migrations/0001_init.sql`, `0002_booking.sql`, `0003_admin_tools.sql`
   (optional: `supabase/seed/sample_trip.sql`).
4. Copy `.env.example` to `.env.local` and fill it in.
5. `npm run dev`, open `http://localhost:3000/admin` and create the admin account
   (needs the `SETUP_CODE` from your env file). This can only be done once.

## Scripts
- `npm run dev` / `build` / `start`
- `npm test` - rule unit tests and database integration tests (uses `.env.test`)
- `npm run test:e2e` - Playwright browser tests

## Environment variables
| Name | Where | Purpose |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | public | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | public | Anon key |
| SUPABASE_SERVICE_ROLE_KEY | server only | First-time admin creation |
| SETUP_CODE | server only | Protects the one-time Create Admin screen |
| NEXT_PUBLIC_SITE_URL | public | Site address |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY / TURNSTILE_SECRET_KEY | optional | Bot check on booking form |

## Deploy
See `docs/runbook.md`. Short version: import the repo into Vercel, add the
variables above, set the Supabase Auth Site URL and redirect
(`https://YOUR-DOMAIN/auth/callback`) and deploy.

## Docs
- `docs/secretary-guide.md` - how the Secretary uses the dashboard
- `docs/runbook.md` - deploy, backup, restore, recovery, handover