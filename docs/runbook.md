# Runbook - DYFI Travel Club

## Accounts (all under the committee-owned email, at least two members with recovery access)
GitHub, Vercel, Supabase, domain registrar, Cloudflare (if Turnstile is used).

## Environments
- Production: Vercel `main` branch + the production Supabase project.
- Staging: a Vercel preview deployment + a separate Supabase project. Run tests here.

## Deploying
1. Merge to `main` after review; Vercel deploys automatically.
2. Database changes: add a new numbered file in `supabase/migrations/`, run it on staging
   first, then production. Never edit an old migration that has already run.
3. Secrets live only in Vercel and Supabase settings, never in the repo.

## First launch
1. Create the Supabase project, turn off "Allow new users to sign up".
2. Run all three migrations in order.
3. Deploy to Vercel with all environment variables.
4. Set the Supabase Auth Site URL and the redirect `https://YOUR-DOMAIN/auth/callback`.
5. Open `/admin` immediately and create the admin account (needs `SETUP_CODE`).
6. Check that `/admin` now shows only the login screen.

## Keep-alive
Free Supabase projects pause after a period of inactivity. `vercel.json` calls
`/api/health` weekly, which touches the database. If the site ever shows errors after a
quiet period, open the Supabase dashboard and restore the paused project.

## Backups
- If on a paid Supabase plan, use its daily backups.
- Otherwise `.github/workflows/backup.yml` dumps the data nightly to a private GitHub
  artifact kept for 30 days. Set the repository secret `SUPABASE_DB_URL` (use the pooler
  connection string) and make the workflow's Postgres client version match the project.
- Also download the participant list (PDF) before each departure.
- Photos are not in the database dump. They can be re-uploaded if ever lost.

## Restore from a dump
1. Create a new Supabase project and turn off sign-ups.
2. Run the three migrations.
3. `pg_restore --data-only --no-owner -d "$NEW_DB_URL" backup.dump`
   (the dump skips the `settings` table, so the default settings row stays).
4. Open `/admin` and create the admin account again, then re-enter the Settings values.
5. Update Vercel environment variables to the new project URL and keys.

## Rollback
Vercel > Deployments > pick the last good deployment > Promote to Production. Database
migrations are not rolled back automatically; write a new migration to undo a change.

## Lost admin password
Use "Forgot password?" on the login screen (email link). If the email is lost, in the
Supabase dashboard open Authentication > Users and send a recovery link or set a new
password for the admin user.

## Handover checklist
New Secretary: changes the email and password in Settings > Account, saves the `/admin`
bookmark, and reads `docs/secretary-guide.md`. Committee: confirms both recovery holders.