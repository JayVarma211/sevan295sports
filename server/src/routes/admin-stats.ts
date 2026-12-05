import { count } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { contactInquiries, matches, players, teams, tournaments } from "../db/schema.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const adminStatsRoutes = new Hono<AppEnv>();

adminStatsRoutes.get("/", requireAuth, requireRoles("super_admin", "tournament_admin", "scorer"), async (c) => {
  const db = createDb(c.env.DB);

  const [playersCount] = await db.select({ value: count() }).from(players).execute();
  const [teamsCount] = await db.select({ value: count() }).from(teams).execute();
  const [matchesCount] = await db.select({ value: count() }).from(matches).execute();
  const [tournamentsCount] = await db.select({ value: count() }).from(tournaments).execute();
  const [inquiriesCount] = await db.select({ value: count() }).from(contactInquiries).execute();

  return c.json({
    success: true,
    data: {
      players: playersCount?.value ?? 0,
      teams: teamsCount?.value ?? 0,
      matches: matchesCount?.value ?? 0,
      tournaments: tournamentsCount?.value ?? 0,
      inquiries: inquiriesCount?.value ?? 0,
    },
  });
});
