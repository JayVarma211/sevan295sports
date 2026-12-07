import { Hono } from "hono";

import { liveMatchesQuery, neonRealtime, smokeLiveQuery, standingsLiveQuery } from "../lib/neon-realtime.js";
import { rateLimit } from "../middleware/rate-limit.js";
import type { AppEnv } from "../types.js";

export const realtimeRoutes = new Hono<AppEnv>();

const sealRateLimit = rateLimit({ prefix: "realtime-seal", max: 180, windowMs: 60_000 });

function unavailable(c: { json: (body: unknown, status: 503) => Response }) {
  return c.json({ success: false, error: { message: "Realtime is not configured" } }, 503);
}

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
