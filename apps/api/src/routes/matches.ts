import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, getTableColumns } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { Hono } from "hono";
import { z } from "zod";

import { createDb } from "../db/client";
import { matchEvents, matchPeriods, matches, scorecards, teams, venues } from "../db/schema";
import { logAudit } from "../lib/audit";
import { matchCreateSchema, matchUpdateSchema } from "../lib/schemas";
import { nowIso } from "../lib/slug";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

export const matchRoutes = new Hono<AppEnv>();

const homeTeams = alias(teams, "home_teams");
const awayTeams = alias(teams, "away_teams");

const eventSchema = z.object({
  eventType: z.string().min(1).max(60),
  periodId: z.string().optional(),
  payload: z.unknown().optional(),
});

function matchSelection() {
  return {
    ...getTableColumns(matches),
    homeTeamName: homeTeams.name,
    homeTeamShort: homeTeams.shortName,
    awayTeamName: awayTeams.name,
    awayTeamShort: awayTeams.shortName,
    venueName: venues.name,
    venueCity: venues.city,
  };
}

matchRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const status = c.req.query("status");
  const tournamentId = c.req.query("tournamentId");

  const conditions = [];
  if (status) conditions.push(eq(matches.status, status));
  if (tournamentId) conditions.push(eq(matches.tournamentId, tournamentId));

  const rows = await db
    .select(matchSelection())
    .from(matches)
    .leftJoin(homeTeams, eq(matches.homeTeamId, homeTeams.id))
    .leftJoin(awayTeams, eq(matches.awayTeamId, awayTeams.id))
    .leftJoin(venues, eq(matches.venueId, venues.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(matches.scheduledAt))
    .all();

  return c.json({ success: true, data: rows });
});

matchRoutes.get("/:id", async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const match = await db
    .select(matchSelection())
    .from(matches)
    .leftJoin(homeTeams, eq(matches.homeTeamId, homeTeams.id))
    .leftJoin(awayTeams, eq(matches.awayTeamId, awayTeams.id))
    .leftJoin(venues, eq(matches.venueId, venues.id))
    .where(eq(matches.id, id))
    .get();

  if (!match) {
    return c.json({ success: false, error: { message: "Match not found" } }, 404);
  }

  const periods = await db.select().from(matchPeriods).where(eq(matchPeriods.matchId, id)).all();
  const events = await db
    .select()
    .from(matchEvents)
    .where(eq(matchEvents.matchId, id))
    .orderBy(desc(matchEvents.createdAt))
    .limit(100)
    .all();
  const cards = await db.select().from(scorecards).where(eq(scorecards.matchId, id)).all();

  return c.json({ success: true, data: { ...match, periods, events, scorecards: cards } });
});

matchRoutes.post(
  "/",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", matchCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const id = crypto.randomUUID();

    const [created] = await db
      .insert(matches)
      .values({
        id,
        tournamentId: payload.tournamentId ?? null,
        homeTeamId: payload.homeTeamId ?? null,
        awayTeamId: payload.awayTeamId ?? null,
        venueId: payload.venueId ?? null,
        matchNumber: payload.matchNumber ?? null,
        title: payload.title?.trim() || null,
        entryType: payload.entryType,
        description: payload.description ?? null,
        location: payload.location ?? null,
        format: payload.format,
        status: payload.status,
        scheduledAt: payload.scheduledAt ?? null,
        startedAt: payload.startedAt ?? null,
        completedAt: payload.completedAt ?? null,
        tossWinnerTeamId: payload.tossWinnerTeamId ?? null,
        tossDecision: payload.tossDecision ?? null,
        resultText: payload.resultText ?? null,
        youtubeLiveUrl: payload.youtubeLiveUrl ?? null,
      })
      .returning();

    await logAudit(db, c.get("user").id, "create", "match", id, {
      title: payload.title,
      homeTeamId: payload.homeTeamId,
      awayTeamId: payload.awayTeamId,
    });
    return c.json({ success: true, data: created }, 201);
  },
);

matchRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", matchUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const [updated] = await db.update(matches).set(payload).where(eq(matches.id, id)).returning();
    if (!updated) {
      return c.json({ success: false, error: { message: "Match not found" } }, 404);
    }

    await logAudit(db, c.get("user").id, "update", "match", id, payload);
    return c.json({ success: true, data: updated });
  },
);

matchRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const [deleted] = await db.delete(matches).where(eq(matches.id, id)).returning({ id: matches.id });
  if (!deleted) {
    return c.json({ success: false, error: { message: "Match not found" } }, 404);
  }

  await logAudit(db, c.get("user").id, "delete", "match", id);
  return c.json({ success: true, data: deleted });
});

matchRoutes.post(
  "/:id/events",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", eventSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const user = c.get("user");

    const match = await db.select({ id: matches.id }).from(matches).where(eq(matches.id, id)).get();
    if (!match) {
      return c.json({ success: false, error: { message: "Match not found" } }, 404);
    }

    const eventId = crypto.randomUUID();
    const [created] = await db
      .insert(matchEvents)
      .values({
        id: eventId,
        matchId: id,
        periodId: payload.periodId ?? null,
        eventType: payload.eventType,
        payload: payload.payload === undefined ? null : JSON.stringify(payload.payload),
        createdBy: user.id,
      })
      .returning();

    await db.update(matches).set({ status: "live", startedAt: nowIso() }).where(eq(matches.id, id));
    await logAudit(db, user.id, "score_event", "match", id, { eventType: payload.eventType });

    return c.json({ success: true, data: created }, 201);
  },
);
