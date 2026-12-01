import { and, asc, eq } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client";
import { leagues } from "../db/schema";
import type { AppEnv } from "../types";

export const leagueRoutes = new Hono<AppEnv>();

leagueRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const category = c.req.query("category");

  const conditions = [eq(leagues.isActive, true)];
  if (category === "corporate" || category === "open") {
    conditions.push(eq(leagues.category, category));
  }

  const rows = await db
    .select()
    .from(leagues)
    .where(and(...conditions))
    .orderBy(asc(leagues.displayOrder), asc(leagues.name))
    .all();

  return c.json({ success: true, data: rows });
});

leagueRoutes.get("/:slug", async (c) => {
  const db = createDb(c.env.DB);
  const league = await db
    .select()
    .from(leagues)
    .where(and(eq(leagues.slug, c.req.param("slug")), eq(leagues.isActive, true)))
    .get();

  if (!league) {
    return c.json({ success: false, error: { message: "League not found" } }, 404);
  }

  return c.json({ success: true, data: league });
});
