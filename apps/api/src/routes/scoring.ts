import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, getTableColumns, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { Hono } from "hono";
import { z } from "zod";

import { createDb } from "../db/client";
import {
  matchEvents,
  matchPeriods,
  matches,
  players,
  pointsTable,
  scorecards,
  teamPlayers,
  teams,
  venues,
} from "../db/schema";
import { logAudit } from "../lib/audit";
import { broadcastMatchUpdate } from "../lib/realtime";
import { canScoreMatch, canUserScoreMatch, primaryScorerMap, scorerAssignmentsFor } from "../lib/scorer-access";
import { nowIso } from "../lib/slug";
import { OPERATIONS_ROLES, requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

export const scoringRoutes = new Hono<AppEnv>();

const homeTeams = alias(teams, "scoring_home_teams");
const awayTeams = alias(teams, "scoring_away_teams");

const startSchema = z.object({
  tossWinnerTeamId: z.string().min(1),
  tossDecision: z.enum(["bat", "bowl"]),
});

const ballSchema = z.object({
  batterId: z.string().min(1),
  bowlerId: z.string().min(1),
  runs: z.number().int().min(0).max(12),
  batRuns: z.number().int().min(0).max(6).optional(),
  extraType: z.enum(["wide", "no_ball", "bye", "leg_bye"]).optional(),
  extraRuns: z.number().int().min(0).max(10).optional(),
  wicket: z.boolean().optional(),
  wicketType: z.string().max(40).optional(),
  fielderId: z.string().max(80).optional(),
  commentary: z.string().max(500).optional(),
});

const completeSchema = z.object({
  winnerTeamId: z.string().nullable().optional(),
  resultText: z.string().max(300).optional(),
});

function oversToBalls(overs: string): number {
  const [completed, balls] = overs.split(".");
  return Number(completed) * 6 + Number(balls || 0);
}

function ballsToOvers(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

async function getMatch(db: ReturnType<typeof createDb>, id: string) {
  return db
    .select({
      ...getTableColumns(matches),
      homeTeamName: homeTeams.name,
      awayTeamName: awayTeams.name,
      venueName: venues.name,
    })
    .from(matches)
    .leftJoin(homeTeams, eq(matches.homeTeamId, homeTeams.id))
    .leftJoin(awayTeams, eq(matches.awayTeamId, awayTeams.id))
    .leftJoin(venues, eq(matches.venueId, venues.id))
    .where(eq(matches.id, id))
    .get();
}

async function getRoster(db: ReturnType<typeof createDb>, homeTeamId: string | null, awayTeamId: string | null) {
  const ids = [homeTeamId, awayTeamId].filter(Boolean) as string[];
  if (ids.length === 0) return [];
  return db
    .select({
      id: players.id,
      name: players.name,
      role: players.role,
      photoUrl: players.photoUrl,
      teamId: teamPlayers.teamId,
    })
    .from(teamPlayers)
    .innerJoin(players, eq(teamPlayers.playerId, players.id))
    .where(and(eq(teamPlayers.isActive, true), inArray(teamPlayers.teamId, ids)))
    .all();
}

async function ensureScorecards(
  db: ReturnType<typeof createDb>,
  matchId: string,
  roster: Array<{ id: string; teamId: string }>,
) {
  const existing = await db.select({ playerId: scorecards.playerId }).from(scorecards).where(eq(scorecards.matchId, matchId)).all();
  const existingIds = new Set(existing.map((row) => row.playerId));
  const missing = roster.filter((player) => !existingIds.has(player.id));
  if (missing.length > 0) {
    await db
      .insert(scorecards)
      .values(missing.map((player) => ({ id: crypto.randomUUID(), matchId, teamId: player.teamId, playerId: player.id })));
  }
}

async function getState(db: ReturnType<typeof createDb>, id: string) {
  const match = await getMatch(db, id);
  if (!match) return null;
  const periods = await db.select().from(matchPeriods).where(eq(matchPeriods.matchId, id)).orderBy(matchPeriods.periodNumber).all();
  const events = await db.select().from(matchEvents).where(eq(matchEvents.matchId, id)).orderBy(desc(matchEvents.createdAt)).all();
  const cards = await db.select().from(scorecards).where(eq(scorecards.matchId, id)).all();
  const roster = await getRoster(db, match.homeTeamId, match.awayTeamId);
  return { match, periods, events, scorecards: cards, players: roster };
}

async function getScorecard(
  db: ReturnType<typeof createDb>,
  matchId: string,
  playerId: string,
  teamId: string,
) {
  const row = await db
    .select()
    .from(scorecards)
    .where(and(eq(scorecards.matchId, matchId), eq(scorecards.playerId, playerId)))
    .get();
  if (row) return row;
  const [created] = await db
    .insert(scorecards)
    .values({ id: crypto.randomUUID(), matchId, teamId, playerId })
    .returning();
  return created;
}

scoringRoutes.get("/matches", requireAuth, requireRoles(...OPERATIONS_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const user = c.get("user");
  const rows = await db
    .select({
      ...getTableColumns(matches),
      homeTeamName: homeTeams.name,
      awayTeamName: awayTeams.name,
      venueName: venues.name,
    })
    .from(matches)
    .leftJoin(homeTeams, eq(matches.homeTeamId, homeTeams.id))
    .leftJoin(awayTeams, eq(matches.awayTeamId, awayTeams.id))
    .leftJoin(venues, eq(matches.venueId, venues.id))
    .orderBy(desc(matches.scheduledAt))
    .all();

  const isAdmin = user.roles.includes("super_admin") || user.roles.includes("tournament_admin");
  if (isAdmin) return c.json({ success: true, data: rows });

  const assignments = await scorerAssignmentsFor(db, user.id);
  const primaryScorers = await primaryScorerMap(db);
  return c.json({
    success: true,
    data: rows.filter((match) => canScoreMatch(user, assignments, match, primaryScorers.get(match.id))),
  });
});

scoringRoutes.get("/matches/:id", requireAuth, requireRoles(...OPERATIONS_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const state = await getState(db, c.req.param("id"));
  if (!state) return c.json({ success: false, error: { message: "Match not found" } }, 404);
  if (!(await canUserScoreMatch(db, c.get("user"), state.match))) {
    return c.json({ success: false, error: { message: "You are not assigned to this match" } }, 403);
  }
  return c.json({ success: true, data: state });
});

scoringRoutes.post(
  "/matches/:id/start",
  requireAuth,
  requireRoles(...OPERATIONS_ROLES),
  zValidator("json", startSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const match = await getMatch(db, id);
    if (!match) return c.json({ success: false, error: { message: "Match not found" } }, 404);
    if (!(await canUserScoreMatch(db, c.get("user"), match))) {
      return c.json({ success: false, error: { message: "You are not assigned to this match" } }, 403);
    }
    if (!match.homeTeamId || !match.awayTeamId) {
      return c.json({ success: false, error: { message: "Both teams are required before scoring" } }, 400);
    }
    if (![match.homeTeamId, match.awayTeamId].includes(payload.tossWinnerTeamId)) {
      return c.json({ success: false, error: { message: "Toss winner must be one of the match teams" } }, 400);
    }

    const battingTeamId =
      payload.tossDecision === "bat"
        ? payload.tossWinnerTeamId
        : payload.tossWinnerTeamId === match.homeTeamId
          ? match.awayTeamId
          : match.homeTeamId;
    const bowlingTeamId = battingTeamId === match.homeTeamId ? match.awayTeamId : match.homeTeamId;

    const existingPeriods = await db.select({ id: matchPeriods.id }).from(matchPeriods).where(eq(matchPeriods.matchId, id)).all();
    if (existingPeriods.length === 0) {
      await db.insert(matchPeriods).values({
        id: crypto.randomUUID(),
        matchId: id,
        periodNumber: 1,
        battingTeamId,
        bowlingTeamId,
        status: "live",
      });
    }
    await db
      .update(matches)
      .set({
        status: "live",
        startedAt: match.startedAt ?? nowIso(),
        tossWinnerTeamId: payload.tossWinnerTeamId,
        tossDecision: payload.tossDecision,
      })
      .where(eq(matches.id, id));

    const roster = await getRoster(db, match.homeTeamId, match.awayTeamId);
    await ensureScorecards(db, id, roster);
    await logAudit(db, c.get("user").id, "start_scoring", "match", id, payload);
    const nextState = await getState(db, id);
    await broadcastMatchUpdate(c.env, id);
    return c.json({ success: true, data: nextState });
  },
);

scoringRoutes.post("/matches/:id/end-innings", requireAuth, requireRoles(...OPERATIONS_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);
  const match = await getMatch(db, id);
  if (!match) return c.json({ success: false, error: { message: "Match not found" } }, 404);
  if (!(await canUserScoreMatch(db, c.get("user"), match))) {
    return c.json({ success: false, error: { message: "You are not assigned to this match" } }, 403);
  }
  const current = await db
    .select()
    .from(matchPeriods)
    .where(and(eq(matchPeriods.matchId, id), eq(matchPeriods.status, "live")))
    .orderBy(desc(matchPeriods.periodNumber))
    .get();
  if (!current) return c.json({ success: false, error: { message: "No live innings found" } }, 400);

  await db.update(matchPeriods).set({ status: "completed" }).where(eq(matchPeriods.id, current.id));
  if (current.periodNumber < 2) {
    await db.insert(matchPeriods).values({
      id: crypto.randomUUID(),
      matchId: id,
      periodNumber: current.periodNumber + 1,
      battingTeamId: current.bowlingTeamId,
      bowlingTeamId: current.battingTeamId,
      status: "live",
    });
  }
  await logAudit(db, c.get("user").id, "end_innings", "match", id, { periodId: current.id });
  const nextState = await getState(db, id);
  await broadcastMatchUpdate(c.env, id);
  return c.json({ success: true, data: nextState });
});

scoringRoutes.post(
  "/matches/:id/balls",
  requireAuth,
  requireRoles(...OPERATIONS_ROLES),
  zValidator("json", ballSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const match = await getMatch(db, id);
    if (!match) return c.json({ success: false, error: { message: "Match not found" } }, 404);
    if (!(await canUserScoreMatch(db, c.get("user"), match))) {
      return c.json({ success: false, error: { message: "You are not assigned to this match" } }, 403);
    }

    const period = await db
      .select()
      .from(matchPeriods)
      .where(and(eq(matchPeriods.matchId, id), eq(matchPeriods.status, "live")))
      .orderBy(desc(matchPeriods.periodNumber))
      .get();
    if (!period) return c.json({ success: false, error: { message: "Start the match and innings before scoring" } }, 400);

    const legal = payload.extraType !== "wide" && payload.extraType !== "no_ball";
    const extraRuns = payload.extraRuns ?? (payload.extraType ? 1 : 0);
    const batRuns = payload.batRuns ?? (payload.extraType ? 0 : payload.runs);
    const totalRuns = payload.runs;
    const wicket = Boolean(payload.wicket);
    const nextBalls = oversToBalls(period.overs) + (legal ? 1 : 0);

    const batter = await db.select({ id: players.id, name: players.name }).from(players).where(eq(players.id, payload.batterId)).get();
    const bowler = await db.select({ id: players.id, name: players.name }).from(players).where(eq(players.id, payload.bowlerId)).get();
    if (!batter || !bowler) {
      return c.json({ success: false, error: { message: "Select a valid batter and bowler" } }, 400);
    }

    const batterCard = await getScorecard(db, id, payload.batterId, period.battingTeamId ?? match.homeTeamId ?? "");
    const bowlerCard = await getScorecard(db, id, payload.bowlerId, period.bowlingTeamId ?? match.awayTeamId ?? "");
    const conceded = payload.extraType === "bye" || payload.extraType === "leg_bye" ? Math.max(0, totalRuns - extraRuns) : totalRuns;

    await db
      .update(matchPeriods)
      .set({
        runs: period.runs + totalRuns,
        wickets: period.wickets + (wicket ? 1 : 0),
        overs: ballsToOvers(nextBalls),
      })
      .where(eq(matchPeriods.id, period.id));

    await db
      .update(scorecards)
      .set({
        battingRuns: batterCard.battingRuns + batRuns,
        ballsFaced: batterCard.ballsFaced + (legal ? 1 : 0),
        fours: batterCard.fours + (batRuns === 4 ? 1 : 0),
        sixes: batterCard.sixes + (batRuns === 6 ? 1 : 0),
      })
      .where(eq(scorecards.id, batterCard.id));

    await db
      .update(scorecards)
      .set({
        runsConceded: bowlerCard.runsConceded + conceded,
        wickets: bowlerCard.wickets + (wicket && payload.wicketType !== "run_out" ? 1 : 0),
        bowlingOvers: ballsToOvers(oversToBalls(bowlerCard.bowlingOvers ?? "0.0") + (legal ? 1 : 0)),
      })
      .where(eq(scorecards.id, bowlerCard.id));

    const overLabel = `${Math.floor(oversToBalls(period.overs) / 6)}.${(oversToBalls(period.overs) % 6) + 1}`;
    const commentary =
      payload.commentary?.trim() ||
      `${bowler.name} to ${batter.name}, ${
        wicket ? "WICKET" : extraRuns ? `${extraRuns} extra` : `${batRuns} run${batRuns === 1 ? "" : "s"}`
      }`;

    await db.insert(matchEvents).values({
      id: crypto.randomUUID(),
      matchId: id,
      periodId: period.id,
      eventType: "ball",
      payload: JSON.stringify({
        runs: totalRuns,
        batRuns,
        extraRuns,
        extraType: payload.extraType ?? null,
        legal,
        wicket,
        wicketType: payload.wicketType ?? null,
        batterId: payload.batterId,
        bowlerId: payload.bowlerId,
        fielderId: payload.fielderId ?? null,
        commentary,
        over: overLabel,
      }),
      createdBy: c.get("user").id,
      createdAt: nowIso(),
    });

    await db.update(matches).set({ status: "live", startedAt: match.startedAt ?? nowIso() }).where(eq(matches.id, id));
    await logAudit(db, c.get("user").id, "score_ball", "match", id, { runs: totalRuns, wicket });
    const nextState = await getState(db, id);
    await broadcastMatchUpdate(c.env, id);
    return c.json({ success: true, data: nextState });
  },
);

scoringRoutes.post("/matches/:id/balls/undo", requireAuth, requireRoles(...OPERATIONS_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);
  const match = await getMatch(db, id);
  if (!match) return c.json({ success: false, error: { message: "Match not found" } }, 404);
  if (!(await canUserScoreMatch(db, c.get("user"), match))) {
    return c.json({ success: false, error: { message: "You are not assigned to this match" } }, 403);
  }

  const last = await db
    .select()
    .from(matchEvents)
    .where(and(eq(matchEvents.matchId, id), eq(matchEvents.eventType, "ball")))
    .orderBy(desc(matchEvents.createdAt))
    .get();
  if (!last) return c.json({ success: false, error: { message: "No ball to undo" } }, 400);

  let payload: {
    runs?: number;
    batRuns?: number;
    extraRuns?: number;
    legal?: boolean;
    wicket?: boolean;
    batterId?: string;
    bowlerId?: string;
  } = {};
  try {
    payload = last.payload ? JSON.parse(last.payload) : {};
  } catch {
    payload = {};
  }

  if (last.periodId) {
    const period = await db.select().from(matchPeriods).where(eq(matchPeriods.id, last.periodId)).get();
    if (period) {
      const legal = payload.legal !== false;
      await db
        .update(matchPeriods)
        .set({
          runs: Math.max(0, period.runs - (payload.runs ?? 0)),
          wickets: Math.max(0, period.wickets - (payload.wicket ? 1 : 0)),
          overs: ballsToOvers(Math.max(0, oversToBalls(period.overs) - (legal ? 1 : 0))),
        })
        .where(eq(matchPeriods.id, period.id));
    }
  }

  if (payload.batterId) {
    const card = await db
      .select()
      .from(scorecards)
      .where(and(eq(scorecards.matchId, id), eq(scorecards.playerId, payload.batterId)))
      .get();
    if (card) {
      await db
        .update(scorecards)
        .set({
          battingRuns: Math.max(0, card.battingRuns - (payload.batRuns ?? 0)),
          ballsFaced: Math.max(0, card.ballsFaced - (payload.legal !== false ? 1 : 0)),
          fours: Math.max(0, card.fours - (payload.batRuns === 4 ? 1 : 0)),
          sixes: Math.max(0, card.sixes - (payload.batRuns === 6 ? 1 : 0)),
        })
        .where(eq(scorecards.id, card.id));
    }
  }

  if (payload.bowlerId) {
    const card = await db
      .select()
      .from(scorecards)
      .where(and(eq(scorecards.matchId, id), eq(scorecards.playerId, payload.bowlerId)))
      .get();
    if (card) {
      await db
        .update(scorecards)
        .set({
          runsConceded: Math.max(0, card.runsConceded - (payload.runs ?? 0)),
          wickets: Math.max(0, card.wickets - (payload.wicket ? 1 : 0)),
          bowlingOvers: ballsToOvers(Math.max(0, oversToBalls(card.bowlingOvers ?? "0.0") - (payload.legal !== false ? 1 : 0))),
        })
        .where(eq(scorecards.id, card.id));
    }
  }

  await db.delete(matchEvents).where(eq(matchEvents.id, last.id));
  await logAudit(db, c.get("user").id, "undo_ball", "match", id, { eventId: last.id });
  const nextState = await getState(db, id);
  await broadcastMatchUpdate(c.env, id);
  return c.json({ success: true, data: nextState });
});

scoringRoutes.post(
  "/matches/:id/complete",
  requireAuth,
  requireRoles(...OPERATIONS_ROLES),
  zValidator("json", completeSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const match = await getMatch(db, id);
    if (!match) return c.json({ success: false, error: { message: "Match not found" } }, 404);
    if (!(await canUserScoreMatch(db, c.get("user"), match))) {
      return c.json({ success: false, error: { message: "You are not assigned to this match" } }, 403);
    }

    await db
      .update(matches)
      .set({
        status: "completed",
        completedAt: nowIso(),
        resultText: payload.resultText ?? match.resultText,
      })
      .where(eq(matches.id, id));

    if (match.tournamentId && match.homeTeamId && match.awayTeamId) {
      const teamIds = [match.homeTeamId, match.awayTeamId];
      const rows = await db
        .select()
        .from(pointsTable)
        .where(and(eq(pointsTable.tournamentId, match.tournamentId), inArray(pointsTable.teamId, teamIds)))
        .all();
      for (const teamId of teamIds) {
        const existing = rows.find((row) => row.teamId === teamId);
        const isWinner = payload.winnerTeamId === teamId;
        if (existing) {
          await db
            .update(pointsTable)
            .set({
              played: existing.played + 1,
              won: existing.won + (isWinner ? 1 : 0),
              lost: existing.lost + (payload.winnerTeamId && !isWinner ? 1 : 0),
              points: existing.points + (isWinner ? 2 : 0),
            })
            .where(eq(pointsTable.id, existing.id));
        } else {
          await db.insert(pointsTable).values({
            id: crypto.randomUUID(),
            tournamentId: match.tournamentId,
            teamId,
            played: 1,
            won: isWinner ? 1 : 0,
            lost: payload.winnerTeamId && !isWinner ? 1 : 0,
            points: isWinner ? 2 : 0,
          });
        }
      }
    }

    await logAudit(db, c.get("user").id, "complete_match", "match", id, payload);
    const nextState = await getState(db, id);
    await broadcastMatchUpdate(c.env, id);
    return c.json({ success: true, data: nextState });
  },
);
