import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { matches } from "../db/schema.js";
import {
  liveMatchesQuery,
  matchEventsLiveQuery,
  neonRealtime,
  smokeLiveQuery,
  standingsLiveQuery,
} from "../lib/neon-realtime.js";
import { rateLimit } from "../middleware/rate-limit.js";
import type { AppEnv } from "../types.js";

export const realtimeRoutes = new Hono<AppEnv>();

const sealRateLimit = rateLimit({ prefix: "realtime-seal", max: 180, windowMs: 60_000 });

function unavailable(c: { json: (body: unknown, status: 503) => Response }) {
  return c.json({ success: false, error: { message: "Realtime is not configured" } }, 503);
}

realtimeRoutes.post("/matches/:id", sealRateLimit, async (c) => {
  if (!neonRealtime) return unavailable(c);

  const id = c.req.param("id");
  const db = createDb(c.env.DB);
  const match = await db.select({ id: matches.id }).from(matches).where(eq(matches.id, id)).limit(1).then((rows) => rows[0]);
  if (!match) {
    return c.json({ success: false, error: { message: "Match not found" } }, 404);
  }

  const sealed = await neonRealtime.seal({ query: matchEventsLiveQuery(id) });
  return c.json({ success: true, data: sealed });
});

realtimeRoutes.post("/live", sealRateLimit, async (c) => {
  if (!neonRealtime) return unavailable(c);
  const sealed = await neonRealtime.seal({ query: liveMatchesQuery() });
  return c.json({ success: true, data: sealed });
});

realtimeRoutes.post("/tournaments/:id/standings", sealRateLimit, async (c) => {
  if (!neonRealtime) return unavailable(c);
  const sealed = await neonRealtime.seal({ query: standingsLiveQuery(c.req.param("id")) });
  return c.json({ success: true, data: sealed });
});

realtimeRoutes.post("/smoke", sealRateLimit, async (c) => {
  if (!neonRealtime) return unavailable(c);
  const sealed = await neonRealtime.seal({ query: smokeLiveQuery() });
  return c.json({ success: true, data: sealed });
});
