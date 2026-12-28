# PU-Connect web app

This is the parallel Next.js + TypeScript app being built for Vercel. The
existing Django application remains unchanged and continues to own production
traffic until the replacement is migrated and verified.

## Local setup

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`, then set the Turso URL and auth token.
   In PowerShell, run `Copy-Item .env.example .env.local`.
3. Install dependencies and start the app:

   ```powershell
   npm install
   npm run dev
   ```

The site runs at `http://localhost:3000`. `GET /api/health` runs a read-only
`SELECT 1` against Turso. It returns HTTP 503 until valid Turso connection
values are configured.

## Vercel

Create a Vercel project from this repository and set its **Root Directory** to
`web`. Add `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` as server-side environment
variables in the Vercel project settings. Do not prefix the token with
`NEXT_PUBLIC_` or commit it to the repository.

The existing SQLite data has not been imported into Turso yet. R2 remains the
media store and can continue holding private database backups during the
migration.
