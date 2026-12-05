import { desc, eq, getTableColumns, sql } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { matches, players, pointsTable, scorecards, teams } from "../db/schema.js";
import type { AppEnv } from "../types.js";

export const standingsRoutes = new Hono<AppEnv>();

standingsRoutes.get("/leaders", async (c) => {
  const tournamentId = c.req.query("tournamentId");
  const db = createDb(c.env.DB);

  const runs = await db
    .select({
      playerId: scorecards.playerId,
      playerName: players.name,
      teamName: teams.name,
      value: sql<number>`coalesce(sum(${scorecards.battingRuns}), 0)`,
    })
    .from(scorecards)
    .innerJoin(matches, eq(scorecards.matchId, matches.id))
    .innerJoin(players, eq(scorecards.playerId, players.id))
    .innerJoin(teams, eq(scorecards.teamId, teams.id))
    .where(tournamentId ? eq(matches.tournamentId, tournamentId) : undefined)
    .groupBy(scorecards.playerId, players.name, teams.name)
    .orderBy(desc(sql`sum(${scorecards.battingRuns})`))
    .limit(10)
    .execute();

  const wickets = await db
    .select({
      playerId: scorecards.playerId,
      playerName: players.name,
      teamName: teams.name,
      value: sql<number>`coalesce(sum(${scorecards.wickets}), 0)`,
    })
    .from(scorecards)
    .innerJoin(matches, eq(scorecards.matchId, matches.id))
    .innerJoin(players, eq(scorecards.playerId, players.id))
    .innerJoin(teams, eq(scorecards.teamId, teams.id))
    .where(tournamentId ? eq(matches.tournamentId, tournamentId) : undefined)
    .groupBy(scorecards.playerId, players.name, teams.name)
    .orderBy(desc(sql`sum(${scorecards.wickets})`))
    .limit(10)
    .execute();

  return c.json({ success: true, data: { runs, wickets } });
});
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
