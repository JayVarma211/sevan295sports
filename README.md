# ACTICOS Sports and Events

Cricket tournament management, live scoring and player/team registration platform.

## Stack

- **Web:** React, Vite, TypeScript, Tailwind CSS, GSAP
- **API:** Hono, Cloudflare Workers, Drizzle ORM
- **Database:** Cloudflare D1
- **Auth:** JWT with role-based access

## Features

- Tournament, team, player and match management
- Public tournament directory, team directory and player profiles
- Team join requests with admin approval
- Tournament registration requests with admin approval
- Scorer role with tournament/match access assigned by superadmin
- Ball-by-ball live scoring, full scorecards and points tables
- Live score updates over WebSocket using Cloudflare Durable Objects
- Dynamic standings, leaderboards and match centre
- News and events management
- Player profiles, ID cards and profile edit requests
- Admin dashboard, users/roles, fees, inquiries and audit logs

## Project Structure

```text
apps/
  api/   Cloudflare Worker API, D1 schema and migrations
  web/   React/Vite public site and admin console
```

## Scoring Access

1. Superadmin assigns the **Scorer** role from **Users & Roles**.
2. Superadmin assigns the scorer to a tournament or a single match from **Scorer Access** (`/admin/scorers`).
3. The scorer logs in at `/admin/login` and uses **Scoring** (`/admin/scoring`).
4. Public viewers see live updates through the WebSocket match room, with polling fallback.

## Local Development

```bash
npm install
```

Copy the environment examples and fill in local values:

```text
apps/api/.dev.vars.example -> apps/api/.dev.vars
apps/web/.env.example -> apps/web/.env
```

Start the web app and API:

```bash
npm run dev
```

The web app runs at `http://localhost:5173`; the API runs at `http://localhost:8790`.

### Local D1 database

```bash
npm run api:migrate
npm run api:seed
npm run dev:api:local
```

`npm run dev:api` uses the configured live D1 database through `apps/api/wrangler.live.jsonc`.

## Validation

```bash
npm run typecheck
npm run lint
npm run build
```

## Deployment

```bash
npm run api:migrate:remote
npm run deploy
```

- Web: https://seven295sports-web.digitalmrk990.workers.dev
- API: https://seven295sports-api.digitalmrk990.workers.dev

## Security

Environment files (`.env`, `.dev.vars`), local Wrangler state, build output and dependencies are ignored by Git. Never commit Cloudflare tokens, JWT secrets or production credentials.
