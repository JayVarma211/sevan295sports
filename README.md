# ACTICOS Sports and Events

Cricket tournament management, live scoring and player/team registration platform.

## Stack

- **Client:** React, Vite, TypeScript, Tailwind CSS, GSAP
- **Server:** Node.js, Express, TypeScript
- **Database:** Neon Postgres, accessed with Drizzle ORM and `node-postgres`
- **Auth:** JWT with role-based access
- **Realtime:** Neon Realtime live queries, with native WebSocket (`ws`) and polling fallback

## Features

- Tournament, team, player and match management
- Public tournament directory, team directory and player profiles
- Team join requests with admin approval
- Tournament registration requests with admin approval
- Scorer role with tournament/match access assigned by superadmin
- Ball-by-ball live scoring, full scorecards and points tables
- Live score updates over Neon Realtime, with WebSocket and polling fallback
- Dynamic standings, leaderboards and match centre
- News and events management
- Player profiles, ID cards and profile edit requests
- Admin dashboard, users/roles, fees, inquiries and audit logs

## Project Structure

`client` and `server` are independent projects with their own dependencies. The root `package.json` is a convenience launcher only: it runs both projects and has no root `node_modules`.

```text
client/   React/Vite public site and admin console
server/   Express API, Neon Postgres schema and realtime server
```

## Scoring Access

1. Superadmin assigns the **Scorer** role from **Users & Roles**.
2. Superadmin assigns the scorer to a tournament or a single match from **Scorer Access** (`/admin/scorers`).
3. The scorer logs in at `/admin/login` and uses **Scoring** (`/admin/scoring`).
4. Public viewers receive live score updates over Neon Realtime, with native WebSocket and polling fallback.

## Run Everything

From the project root:

```bash
npm start
```

This starts the API and the client together:

- Client: `http://localhost:5173`
- API: `http://localhost:8790`
- Health check: `http://localhost:8790/api/health`

The launcher installs dependencies for `server/` and `client/` the first time it runs. It requires a valid database URL in `server/.env` or the workspace `.env.local` (see below).

## Run The Server

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

- API: `http://localhost:8790`
- Health check: `http://localhost:8790/api/health`

Add the Neon pooled and direct connection strings to `server/.env`, or let the Neon CLI write them to the workspace `.env.local`:

```text
DATABASE_URL=postgresql://...-pooler...
DATABASE_URL_UNPOOLED=postgresql://...
```

The API loads the workspace `.env.local` first and then applies `server/.env` overrides.

Apply versioned migrations and seed base data:

```bash
npm run db:migrate
npm run db:seed
```

Optionally import the existing leagues, tournaments, venues and news from the legacy API:

```bash
npm run db:import-legacy
```

The server seeds base roles, accounts, venues and news automatically when the database is empty.

Seeded login accounts:

- **Admin:** `admin@seven295sports.com` / `Admin@123`
- **Player/fan:** `user@seven295sports.com` / `demo1234`

Change the seeded admin password before using the application in production.

### Database commands

Run these inside `server/`:

```bash
npm run db:generate   # generate a reviewed SQL migration from schema changes
npm run db:migrate    # apply pending migrations
npm run db:seed       # seed base data
```

Use the pooled `DATABASE_URL` for the application and the direct `DATABASE_URL_UNPOOLED` for migrations. `npm run db:push` remains available for disposable local databases only.

## Neon Realtime

Realtime is enabled on the linked branch through `neon.ts`. To provision it and pull the server-only variables:

```bash
neon deploy --no-env-pull
neon env pull --service postgres --service realtime
npm run neon:sync
```

`npm run neon:sync` keeps `DATABASE_URL`/`DATABASE_URL_UNPOOLED` pointed at the app database (`Sevan295`) and writes the public Realtime URL to `client/.env`. Never place the secret in a `VITE_` variable.

```text
VITE_NEON_REALTIME_URL=wss://...
```

The server seals queries under `/api/realtime/*`; the client subscribes with `@neon/realtime/client`. Native WebSocket and polling remain active as fallbacks.

A repeatable end-to-end proof is available:

```bash
cd client
node scripts/realtime-proof.mjs
```

It subscribes to the `realtime_smoke` live query, inserts one row, and exits successfully when the subscriber receives it. The script never prints secrets, sealed capabilities or connection strings.

## Run The Client

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

- Client: `http://localhost:5173`

The client points to `http://localhost:8790` by default in development. Set `VITE_API_URL` in `client/.env` if the API runs elsewhere.

## Validation

Inside `client/`:

```bash
npm run typecheck
npm run lint
npm run build
```

Inside `server/`:

```bash
npm run typecheck
```

## Deployment

Build the client inside `client/`:

```bash
npm run build
```

Run the API from `server/` as a long-running Node process:

```bash
npm run start
```

Set `VITE_API_URL` when building the client if the API is hosted on a different origin. Set `CORS_ORIGIN` on the server to the deployed client origin.

### Vercel

The API is ready to run as a Vercel Serverless Function on the Node.js runtime.

1. Import this repository in Vercel and set the project **Root Directory** to `server`.
2. Vercel reads `server/vercel.json`; all `/api/*` requests are routed to the single function in `server/api/index.ts`, and Hono performs the nested route matching.
3. Add the following Environment Variables for Production and Preview:
   - `DATABASE_URL` — the Neon **pooled** (`-pooler`) connection string. The function uses a small per-instance pool (3 connections by default, override with `DB_POOL_MAX`).
   - `JWT_SECRET` — a random string of at least 32 characters. The function refuses to start in production without it.
   - `CORS_ORIGIN` — comma-separated origins of the deployed client(s).
   - `NEON_REALTIME_URL`, `NEON_REALTIME_SECRET`, `NEON_REALTIME_DATABASE` — for live-query sealing.
   - `RESEND_API_KEY` / `BREVO_API_KEY` / `EMAIL_WEBHOOK_URL`, `MAIL_FROM`, `CONTACT_NOTIFY_EMAIL` — for outgoing email.
4. Apply the schema before the first deploy (from your machine, using the direct URL):

   ```bash
   cd server
   npm run db:migrate
   npm run db:seed   # optional base data
   ```

5. Deploy and verify `https://<project>.vercel.app/api/health`.

Notes:

- `server/public/` contains a minimal landing page so Vercel's static build has an output directory (`outputDirectory: "public"` in `vercel.json`). The API itself is served from `/api/*`.
- Use the pooled connection string on Vercel. `DATABASE_URL_UNPOOLED` is only needed for local migrations.
- Vercel does not support the native WebSocket upgrade handled by `server/src/server.ts`. Live scores continue to work through Neon Realtime plus the client polling fallback; the `/api/realtime/*` seal endpoints are deployed.
- Keep the explicit `.js` extensions on relative imports in `server/src` and `server/api`. Vercel runs the compiled function as Node ESM, which requires them; omitting them produces `FUNCTION_INVOCATION_FAILED` / `ERR_MODULE_NOT_FOUND`.
- Vercel limits request bodies to 4.5 MB.
- Do not rely on `AUTO_SEED` on Vercel; the function never seeds automatically.
- Set `VITE_API_URL` to the Vercel API URL when building a separately hosted client. Leave it unset when the client and API share an origin.

## Security

Environment files (`.env`, `.dev.vars`), Neon context files, local build output and dependencies are ignored by Git. Never commit JWT secrets or production credentials.
