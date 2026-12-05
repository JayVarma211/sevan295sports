import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { Hono } from "hono";
import { z } from "zod";

import { createDb } from "../db/client.js";
import { matchEvents, matchPeriods, matches, scorecards, teams, venues } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { broadcastMatchUpdate } from "../lib/realtime.js";
import { matchCreateSchema, matchUpdateSchema } from "../lib/schemas.js";
import { nowIso } from "../lib/slug.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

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
    .execute();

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
    .limit(1).then((rows) => rows[0]);

  if (!match) {
    return c.json({ success: false, error: { message: "Match not found" } }, 404);
  }

  const periods = await db.select().from(matchPeriods).where(eq(matchPeriods.matchId, id)).execute();
  const events = await db
    .select()
    .from(matchEvents)
    .where(eq(matchEvents.matchId, id))
    .orderBy(desc(matchEvents.createdAt))
    .limit(100)
    .execute();
  const cards = await db.select().from(scorecards).where(eq(scorecards.matchId, id)).execute();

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

    const created = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [match] = await t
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

      await logAudit(t, c.get("user").id, "create", "match", id, {
        title: payload.title,
        homeTeamId: payload.homeTeamId,
        awayTeamId: payload.awayTeamId,
      });
      return match;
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

    const result = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [updated] = await t
        .update(matches)
        .set(payload)
        .where(eq(matches.id, id))
        .returning({ ...getTableColumns(matches), txid: sql<string>`pg_current_xact_id()::text` });
      if (!updated) return null;
      const { txid, ...match } = updated;
      await logAudit(t, c.get("user").id, "update", "match", id, payload);
      return { ...match, txid };
    });

    if (!result) {
      return c.json({ success: false, error: { message: "Match not found" } }, 404);
    }

    await broadcastMatchUpdate(c.env, id);
    return c.json({ success: true, data: result });
  },
);

matchRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const deleted = await db.transaction(async (tx) => {
    const t = tx as unknown as typeof db;
    const [row] = await t.delete(matches).where(eq(matches.id, id)).returning({ id: matches.id });
    if (!row) return null;
    await logAudit(t, c.get("user").id, "delete", "match", id);
    return row;
  });

  if (!deleted) {
    return c.json({ success: false, error: { message: "Match not found" } }, 404);
  }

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

    const match = await db.select({ id: matches.id }).from(matches).where(eq(matches.id, id)).limit(1).then((rows) => rows[0]);
    if (!match) {
      return c.json({ success: false, error: { message: "Match not found" } }, 404);
    }

    const eventId = crypto.randomUUID();
    const result = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [created] = await t
        .insert(matchEvents)
        .values({
          id: eventId,
          matchId: id,
          periodId: payload.periodId ?? null,
          eventType: payload.eventType,
          payload: payload.payload === undefined ? null : JSON.stringify(payload.payload),
          createdBy: user.id,
        })
        .returning({ ...getTableColumns(matchEvents), txid: sql<string>`pg_current_xact_id()::text` });

      await t.update(matches).set({ status: "live", startedAt: nowIso() }).where(eq(matches.id, id));
      await logAudit(t, user.id, "score_event", "match", id, { eventType: payload.eventType });
      const { txid, ...event } = created;
      return { ...event, txid };
    });
    await broadcastMatchUpdate(c.env, id);

    return c.json({ success: true, data: result }, 201);
  },
);
