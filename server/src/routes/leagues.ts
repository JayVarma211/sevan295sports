import { and, asc, eq } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { leagues } from "../db/schema.js";
import type { AppEnv } from "../types.js";

export const leagueRoutes = new Hono<AppEnv>();

leagueRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const category = c.req.query("category");

  const conditions = [eq(leagues.isActive, true)];
  if (category && category.trim()) {
    conditions.push(eq(leagues.category, category.trim()));
  }

  const rows = await db
    .select()
    .from(leagues)
    .where(and(...conditions))
    .orderBy(asc(leagues.displayOrder), asc(leagues.name))
    .execute();

  return c.json({ success: true, data: rows });
});

leagueRoutes.get("/:slug", async (c) => {
  const db = createDb(c.env.DB);
  const league = await db
    .select()
    .from(leagues)
    .where(and(eq(leagues.slug, c.req.param("slug")), eq(leagues.isActive, true)))
    .limit(1).then((rows) => rows[0]);

  if (!league) {
    return c.json({ success: false, error: { message: "League not found" } }, 404);
  }

  return c.json({ success: true, data: league });
});
