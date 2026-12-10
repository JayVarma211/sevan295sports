import { desc, eq, getTableColumns } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { pointsTable, teams } from "../db/schema.js";
import type { AppEnv } from "../types.js";

export const standingsRoutes = new Hono<AppEnv>();

standingsRoutes.get("/", async (c) => {
  const tournamentId = c.req.query("tournamentId");
  if (!tournamentId) {
    return c.json({ success: false, error: { message: "tournamentId query is required" } }, 400);
  }

  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      ...getTableColumns(pointsTable),
      teamName: teams.name,
      teamShort: teams.shortName,
    })
    .from(pointsTable)
    .innerJoin(teams, eq(pointsTable.teamId, teams.id))
    .where(eq(pointsTable.tournamentId, tournamentId))
    .orderBy(desc(pointsTable.points), desc(pointsTable.nrr))
    .execute();

  return c.json({ success: true, data: rows });
});
