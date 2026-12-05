import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, getTableColumns, inArray, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { Hono } from "hono";
import { z } from "zod";

import { createDb } from "../db/client.js";
import {
  matchEvents,
  matchPeriods,
  matches,
  players,
  pointsTable,
  scorecards,
  teamPlayers,
  teams,
  tournaments,
  venues,
} from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { broadcastMatchUpdate } from "../lib/realtime.js";
import { canScoreMatch, canUserScoreMatch, primaryScorerMap, scorerAssignmentsFor } from "../lib/scorer-access.js";
import { scoringPlayersSchema } from "../lib/schemas.js";
import { nowIso } from "../lib/slug.js";
import { OPERATIONS_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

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
  runs: z.number().int().min(0).max(24),
  batRuns: z.number().int().min(0).max(12).optional(),
  extraType: z.enum(["wide", "no_ball", "bye", "leg_bye"]).optional(),
  extraRuns: z.number().int().min(0).max(12).optional(),
  wicket: z.boolean().optional(),
  wicketType: z.string().max(40).optional(),
  fielderId: z.string().max(80).optional(),
  dismissedBatterId: z.string().max(80).optional(),
  commentary: z.string().max(500).optional(),
});

const completeSchema = z.object({
  winnerTeamId: z.string().nullable().optional(),
  resultText: z.string().max(300).optional(),
});

type ScoringMatch = {
  id: string;
  tournamentId: string | null;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homeTeamName: string | null;
  awayTeamName: string | null;
};

type ScoringPeriodRow = {
  id: string;
  matchId: string;
  periodNumber: number;
  battingTeamId: string | null;
  bowlingTeamId: string | null;
  runs: number;
  wickets: number;
  overs: string;
  status: string;
  strikerId: string | null;
  nonStrikerId: string | null;
  currentBowlerId: string | null;
};

type RosterPlayer = { id: string; name: string; role: string; photoUrl: string | null; teamId: string };

function oversToBalls(overs: string): number {
  const [completed, balls] = overs.split(".");
  return Number(completed || 0) * 6 + Number(balls || 0);
}

function ballsToOvers(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

function scoringSelection() {
  return {
    ...getTableColumns(matches),
    homeTeamName: homeTeams.name,
    awayTeamName: awayTeams.name,
    venueName: venues.name,
    currentRuns: sql<number>`COALESCE((SELECT runs FROM match_periods WHERE match_id = ${matches.id} ORDER BY period_number DESC LIMIT 1), 0)`.as("current_runs"),
    currentWickets: sql<number>`COALESCE((SELECT wickets FROM match_periods WHERE match_id = ${matches.id} ORDER BY period_number DESC LIMIT 1), 0)`.as("current_wickets"),
    currentOvers: sql<string | null>`(SELECT overs FROM match_periods WHERE match_id = ${matches.id} ORDER BY period_number DESC LIMIT 1)`.as("current_overs"),
    primaryScorerName: sql<string | null>`(SELECT u.name FROM scorer_assignments sa INNER JOIN users u ON u.id = sa.user_id WHERE sa.match_id = ${matches.id} LIMIT 1)`.as("primary_scorer_name"),
  };
}

async function getMatch(db: ReturnType<typeof createDb>, id: string) {
  return db
    .select(scoringSelection())
    .from(matches)
    .leftJoin(homeTeams, eq(matches.homeTeamId, homeTeams.id))
    .leftJoin(awayTeams, eq(matches.awayTeamId, awayTeams.id))
    .leftJoin(venues, eq(matches.venueId, venues.id))
    .where(eq(matches.id, id))
    .limit(1).then((rows) => rows[0]);
}

async function getRoster(
  db: ReturnType<typeof createDb>,
  homeTeamId: string | null,
  awayTeamId: string | null,
): Promise<RosterPlayer[]> {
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
    .execute();
}

async function ensureScorecards(
  db: ReturnType<typeof createDb>,
  matchId: string,
  period: Pick<ScoringPeriodRow, "id" | "battingTeamId" | "bowlingTeamId">,
  roster: RosterPlayer[],
) {
  const teamIds = [period.battingTeamId, period.bowlingTeamId].filter(Boolean) as string[];
  if (teamIds.length === 0) return;
  const rows = roster
    .filter((player) => teamIds.includes(player.teamId))
    .map((player) => ({
      id: `${period.id}-${player.id}`,
      matchId,
      periodId: period.id,
      teamId: player.teamId,
      playerId: player.id,
    }));
  if (rows.length > 0) {
    await db.insert(scorecards).values(rows).onConflictDoNothing();
  }
}

async function getScorecard(
  db: ReturnType<typeof createDb>,
  matchId: string,
  periodId: string,
  playerId: string,
  teamId: string,
) {
  const row = await db
    .select()
    .from(scorecards)
    .where(
      and(
        eq(scorecards.matchId, matchId),
        eq(scorecards.periodId, periodId),
        eq(scorecards.playerId, playerId),
      ),
    )
    .limit(1).then((rows) => rows[0]);
  if (row) return row;
  const [created] = await db
    .insert(scorecards)
    .values({
      id: `${periodId}-${playerId}`,
      matchId,
      periodId,
      teamId,
      playerId,
    })
    .onConflictDoNothing()
    .returning();
  if (created) return created;
  const existing = await db
    .select()
    .from(scorecards)
    .where(
      and(
        eq(scorecards.matchId, matchId),
        eq(scorecards.periodId, periodId),
        eq(scorecards.playerId, playerId),
      ),
    )
    .limit(1).then((rows) => rows[0]);
  if (!existing) throw new Error("Unable to prepare the scorecard");
  return existing;
}

async function livePeriod(db: ReturnType<typeof createDb>, matchId: string) {
  return db
    .select()
    .from(matchPeriods)
    .where(and(eq(matchPeriods.matchId, matchId), eq(matchPeriods.status, "live")))
    .orderBy(desc(matchPeriods.periodNumber))
    .limit(1).then((rows) => rows[0]);
}

async function getOversLimit(db: ReturnType<typeof createDb>, match: ScoringMatch) {
  if (!match.tournamentId) return 20;
  const tournament = await db
    .select({ oversPerMatch: tournaments.oversPerMatch })
    .from(tournaments)
    .where(eq(tournaments.id, match.tournamentId))
    .limit(1).then((rows) => rows[0]);
  return tournament?.oversPerMatch ?? 20;
}

async function getState(db: ReturnType<typeof createDb>, id: string) {
  const match = await getMatch(db, id);
  if (!match) return null;
  const periods = await db.select().from(matchPeriods).where(eq(matchPeriods.matchId, id)).orderBy(matchPeriods.periodNumber).execute();
  const events = await db.select().from(matchEvents).where(eq(matchEvents.matchId, id)).orderBy(desc(matchEvents.createdAt)).execute();
  const cards = await db.select().from(scorecards).where(eq(scorecards.matchId, id)).execute();
  const roster = await getRoster(db, match.homeTeamId, match.awayTeamId);
  return {
    match,
    periods,
    events,
    scorecards: cards,
    players: roster,
    oversPerMatch: await getOversLimit(db, match),
  };
}

function buildResultText(match: ScoringMatch, periods: ScoringPeriodRow[], winnerTeamId: string | null) {
  if (!winnerTeamId) return "Match tied / no result";
  const winnerName =
    winnerTeamId === match.homeTeamId ? match.homeTeamName : winnerTeamId === match.awayTeamId ? match.awayTeamName : "Winner";
  const first = periods.find((period) => period.periodNumber === 1);
  const second = periods.find((period) => period.periodNumber === 2);
  if (!first || !second) return `${winnerName ?? "Team"} won`;
  if (first.battingTeamId === winnerTeamId) {
    const margin = Math.max(0, first.runs - second.runs);
    return `${winnerName ?? "Team"} won by ${margin} run${margin === 1 ? "" : "s"}`;
  }
  const wickets = Math.max(0, 10 - second.wickets);
  return `${winnerName ?? "Team"} won by ${wickets} wicket${wickets === 1 ? "" : "s"}`;
}

scoringRoutes.get("/matches", requireAuth, requireRoles(...OPERATIONS_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const user = c.get("user");
  const rows = await db
    .select(scoringSelection())
    .from(matches)
    .leftJoin(homeTeams, eq(matches.homeTeamId, homeTeams.id))
    .leftJoin(awayTeams, eq(matches.awayTeamId, awayTeams.id))
    .leftJoin(venues, eq(matches.venueId, venues.id))
    .orderBy(desc(matches.scheduledAt))
    .execute();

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
    if (match.status === "completed") {
      return c.json({ success: false, error: { message: "Match is already completed" } }, 400);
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

    const { nextState, txid } = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const existingPeriods = await t.select({ id: matchPeriods.id }).from(matchPeriods).where(eq(matchPeriods.matchId, id)).execute();
      if (existingPeriods.length === 0) {
        await t.insert(matchPeriods).values({
          id: crypto.randomUUID(),
          matchId: id,
          periodNumber: 1,
          battingTeamId,
          bowlingTeamId,
          status: "live",
        });
      }
      const period = await livePeriod(t, id);
      const roster = await getRoster(t, match.homeTeamId, match.awayTeamId);
      if (period) await ensureScorecards(t, id, period, roster);

      const [updated] = await t
        .update(matches)
        .set({
          status: "live",
          startedAt: match.startedAt ?? nowIso(),
          tossWinnerTeamId: payload.tossWinnerTeamId,
          tossDecision: payload.tossDecision,
        })
        .where(eq(matches.id, id))
        .returning({ txid: sql<string>`pg_current_xact_id()::text` });

      await logAudit(t, c.get("user").id, "start_scoring", "match", id, payload);
      const state = await getState(t, id);
      return { nextState: state, txid: updated?.txid ?? null };
    });
    await broadcastMatchUpdate(c.env, id);
    return c.json({ success: true, data: { ...nextState, txid } });
  },
);

scoringRoutes.post(
  "/matches/:id/players",
  requireAuth,
  requireRoles(...OPERATIONS_ROLES),
  zValidator("json", scoringPlayersSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const match = await getMatch(db, id);
    if (!match) return c.json({ success: false, error: { message: "Match not found" } }, 404);
    if (!(await canUserScoreMatch(db, c.get("user"), match))) {
      return c.json({ success: false, error: { message: "You are not assigned to this match" } }, 403);
    }
    if (match.status === "completed") {
      return c.json({ success: false, error: { message: "Match is already completed" } }, 400);
    }
    const period = await livePeriod(db, id);
    if (!period) return c.json({ success: false, error: { message: "Start the innings first" } }, 400);
    const roster = await getRoster(db, match.homeTeamId, match.awayTeamId);
    const battingIds = new Set(roster.filter((player) => player.teamId === period.battingTeamId).map((player) => player.id));
    const bowlingIds = new Set(roster.filter((player) => player.teamId === period.bowlingTeamId).map((player) => player.id));
    if (!battingIds.has(payload.strikerId) || !battingIds.has(payload.nonStrikerId)) {
      return c.json({ success: false, error: { message: "Both batters must belong to the batting team" } }, 400);
    }
    if (!bowlingIds.has(payload.bowlerId)) {
      return c.json({ success: false, error: { message: "The bowler must belong to the bowling team" } }, 400);
    }
    const { nextState, txid } = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      await ensureScorecards(t, id, period, roster);
      const [updated] = await t
        .update(matchPeriods)
        .set({
          strikerId: payload.strikerId,
          nonStrikerId: payload.nonStrikerId,
          currentBowlerId: payload.bowlerId,
        })
        .where(eq(matchPeriods.id, period.id))
        .returning({ txid: sql<string>`pg_current_xact_id()::text` });
      await logAudit(t, c.get("user").id, "set_scoring_players", "match", id, payload);
      const state = await getState(t, id);
      return { nextState: state, txid: updated?.txid ?? null };
    });
    await broadcastMatchUpdate(c.env, id);
    return c.json({ success: true, data: { ...nextState, txid } });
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
  if (match.status === "completed") {
    return c.json({ success: false, error: { message: "Match is already completed" } }, 400);
  }
  const current = await livePeriod(db, id);
  if (!current) return c.json({ success: false, error: { message: "No live innings found" } }, 400);

  const { nextState, txid } = await db.transaction(async (tx) => {
    const t = tx as unknown as typeof db;
    const [updated] = await t
      .update(matchPeriods)
      .set({ status: "completed" })
      .where(eq(matchPeriods.id, current.id))
      .returning({ txid: sql<string>`pg_current_xact_id()::text` });

    let nextPeriodId: string | null = null;
    if (current.periodNumber < 2) {
      nextPeriodId = crypto.randomUUID();
      await t.insert(matchPeriods).values({
        id: nextPeriodId,
        matchId: id,
        periodNumber: current.periodNumber + 1,
        battingTeamId: current.bowlingTeamId,
        bowlingTeamId: current.battingTeamId,
        status: "live",
      });
    }
    if (nextPeriodId && match.homeTeamId && match.awayTeamId) {
      const roster = await getRoster(t, match.homeTeamId, match.awayTeamId);
      await ensureScorecards(
        t,
        id,
        {
          id: nextPeriodId,
          battingTeamId: current.bowlingTeamId,
          bowlingTeamId: current.battingTeamId,
        },
        roster,
      );
    }
    await logAudit(t, c.get("user").id, "end_innings", "match", id, { periodId: current.id });
    const state = await getState(t, id);
    return { nextState: state, txid: updated?.txid ?? null };
  });
  await broadcastMatchUpdate(c.env, id);
  return c.json({ success: true, data: { ...nextState, txid } });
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

    if (match.status === "completed") {
      return c.json({ success: false, error: { message: "Match is already completed" } }, 400);
    }
    const period = await livePeriod(db, id);
    if (!period) return c.json({ success: false, error: { message: "Start the match and innings before scoring" } }, 400);
    const oversLimit = await getOversLimit(db, match);
    if (oversToBalls(period.overs) >= oversLimit * 6) {
      return c.json(
        { success: false, error: { message: `Innings complete — ${oversLimit} overs finished. End the innings.` } },
        400,
      );
    }

    const roster = await getRoster(db, match.homeTeamId, match.awayTeamId);
    const battingIds = new Set(roster.filter((player) => player.teamId === period.battingTeamId).map((player) => player.id));
    const bowlingIds = new Set(roster.filter((player) => player.teamId === period.bowlingTeamId).map((player) => player.id));
    const dismissedBatterId = payload.dismissedBatterId ?? payload.batterId;
    if (!battingIds.has(payload.batterId)) {
      return c.json({ success: false, error: { message: "Striker must belong to the batting team" } }, 400);
    }
    if (!bowlingIds.has(payload.bowlerId)) {
      return c.json({ success: false, error: { message: "Bowler must belong to the bowling team" } }, 400);
    }
    if (payload.wicket && !battingIds.has(dismissedBatterId)) {
      return c.json({ success: false, error: { message: "Dismissed batter must belong to the batting team" } }, 400);
    }
    if (payload.fielderId && !bowlingIds.has(payload.fielderId)) {
      return c.json({ success: false, error: { message: "Fielder must belong to the bowling team" } }, 400);
    }

    const legal = payload.extraType !== "wide" && payload.extraType !== "no_ball";
    const extraRuns = payload.extraRuns ?? (payload.extraType ? 1 : 0);
    const batRuns = payload.batRuns ?? (payload.extraType ? 0 : payload.runs);
    const totalRuns = payload.runs;
    const wicket = Boolean(payload.wicket);
    const creditedWicket = wicket && payload.wicketType !== "run_out";
    const conceded =
      payload.extraType === "bye" || payload.extraType === "leg_bye"
        ? 0
        : Math.max(0, totalRuns);
    const nextBalls = oversToBalls(period.overs) + (legal ? 1 : 0);
    const ranOdd =
      (batRuns + (payload.extraType === "bye" || payload.extraType === "leg_bye" ? extraRuns : 0)) % 2 === 1;

    const batter = roster.find((player) => player.id === payload.batterId);
    const bowler = roster.find((player) => player.id === payload.bowlerId);
    const dismissed = roster.find((player) => player.id === dismissedBatterId);
    const fielder = payload.fielderId ? roster.find((player) => player.id === payload.fielderId) : null;

    const previousStrikerId = period.strikerId;
    const previousNonStrikerId = period.nonStrikerId;
    const previousBowlerId = period.currentBowlerId;
    let nextStrikerId: string | null = payload.batterId;
    let nextNonStrikerId: string | null = period.nonStrikerId;
    if (!nextNonStrikerId && !wicket) {
      nextNonStrikerId = roster.find((player) => battingIds.has(player.id) && player.id !== payload.batterId)?.id ?? null;
    }
    if (wicket) {
      if (dismissedBatterId === period.nonStrikerId) {
        nextNonStrikerId = null;
      } else {
        nextStrikerId = null;
      }
    } else if (ranOdd && nextNonStrikerId) {
      const swap = nextStrikerId;
      nextStrikerId = nextNonStrikerId;
      nextNonStrikerId = swap;
    }

    const overLabel = `${Math.floor(oversToBalls(period.overs) / 6)}.${(oversToBalls(period.overs) % 6) + 1}`;
    const wicketText = wicket
      ? `WICKET! ${dismissed?.name ?? "Batter"} ${payload.wicketType?.replace("_", " ") ?? "out"}${fielder ? ` · ${fielder.name}` : ""}`
      : extraRuns
        ? `${extraRuns} extra${extraRuns === 1 ? "" : "s"}`
        : `${batRuns} run${batRuns === 1 ? "" : "s"}`;
    const commentary =
      payload.commentary?.trim() ||
      `${bowler?.name ?? "Bowler"} to ${batter?.name ?? "Batter"}, ${wicketText}`;

    const { nextState, txid } = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const batterCard = await getScorecard(t, id, period.id, payload.batterId, period.battingTeamId ?? match.homeTeamId ?? "");
      const bowlerCard = await getScorecard(t, id, period.id, payload.bowlerId, period.bowlingTeamId ?? match.awayTeamId ?? "");
      const dismissedCard = wicket
        ? await getScorecard(t, id, period.id, dismissedBatterId, period.battingTeamId ?? match.homeTeamId ?? "")
        : null;
      const fielderCard =
        wicket && payload.fielderId
          ? await getScorecard(t, id, period.id, payload.fielderId, period.bowlingTeamId ?? match.awayTeamId ?? "")
          : null;

      await t
        .update(matchPeriods)
        .set({
          runs: period.runs + totalRuns,
          wickets: period.wickets + (wicket ? 1 : 0),
          overs: ballsToOvers(nextBalls),
          strikerId: nextStrikerId,
          nonStrikerId: nextNonStrikerId,
          currentBowlerId: payload.bowlerId,
        })
        .where(eq(matchPeriods.id, period.id));

      await t
        .update(scorecards)
        .set({
          battingRuns: batterCard.battingRuns + batRuns,
          ballsFaced: batterCard.ballsFaced + (legal ? 1 : 0),
          fours: batterCard.fours + (batRuns === 4 ? 1 : 0),
          sixes: batterCard.sixes + (batRuns === 6 ? 1 : 0),
        })
        .where(eq(scorecards.id, batterCard.id));

      await t
        .update(scorecards)
        .set({
          runsConceded: bowlerCard.runsConceded + conceded,
          wickets: bowlerCard.wickets + (creditedWicket ? 1 : 0),
          bowlingOvers: ballsToOvers(oversToBalls(bowlerCard.bowlingOvers ?? "0.0") + (legal ? 1 : 0)),
        })
        .where(eq(scorecards.id, bowlerCard.id));

      if (dismissedCard) {
        await t.update(scorecards).set({ isOut: true }).where(eq(scorecards.id, dismissedCard.id));
      }
      if (fielderCard) {
        await t
          .update(scorecards)
          .set({
            catches: fielderCard.catches + (payload.wicketType === "caught" ? 1 : 0),
            runOuts: fielderCard.runOuts + (payload.wicketType === "run_out" ? 1 : 0),
          })
          .where(eq(scorecards.id, fielderCard.id));
      }

      const [event] = await t
        .insert(matchEvents)
        .values({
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
            dismissedBatterId,
            fielderId: payload.fielderId ?? null,
            commentary,
            over: overLabel,
            conceded,
            creditedWicket,
            batterOut: wicket,
            previousStrikerId,
            previousNonStrikerId,
            previousBowlerId,
            nextStrikerId,
            nextNonStrikerId,
            nextBowlerId: payload.bowlerId,
          }),
          createdBy: c.get("user").id,
          createdAt: nowIso(),
        })
        .returning({ txid: sql<string>`pg_current_xact_id()::text` });

      await t.update(matches).set({ status: "live", startedAt: match.startedAt ?? nowIso() }).where(eq(matches.id, id));
      await logAudit(t, c.get("user").id, "score_ball", "match", id, { runs: totalRuns, wicket });
      const state = await getState(t, id);
      return { nextState: state, txid: event?.txid ?? null };
    });
    await broadcastMatchUpdate(c.env, id);
    return c.json({ success: true, data: { ...nextState, txid } });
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

  if (match.status === "completed") {
    return c.json({ success: false, error: { message: "Match is already completed" } }, 400);
  }
  const current = await livePeriod(db, id);
  const conditions = [eq(matchEvents.matchId, id), eq(matchEvents.eventType, "ball")];
  if (current) conditions.push(eq(matchEvents.periodId, current.id));
  const last = await db
    .select()
    .from(matchEvents)
    .where(and(...conditions))
    .orderBy(desc(matchEvents.createdAt))
    .limit(1).then((rows) => rows[0]);
  if (!last) return c.json({ success: false, error: { message: "No ball to undo in this innings" } }, 400);

  let payload: Record<string, unknown> = {};
  try {
    payload = last.payload ? (JSON.parse(last.payload) as Record<string, unknown>) : {};
  } catch {
    payload = {};
  }
  const number = (key: string) => Number(payload[key] ?? 0) || 0;
  const text = (key: string) => (typeof payload[key] === "string" ? (payload[key] as string) : null);
  const bool = (key: string) => payload[key] === true || payload[key] === 1;
  const legal = payload.legal !== false;
  const wicket = bool("wicket");
  const extraType = text("extraType");
  const conceded = number("conceded") || (extraType === "bye" || extraType === "leg_bye" ? 0 : number("runs"));
  const creditedWicket = payload.creditedWicket === undefined ? wicket && text("wicketType") !== "run_out" : bool("creditedWicket");

  const { nextState, txid } = await db.transaction(async (tx) => {
    const t = tx as unknown as typeof db;

    if (last.periodId) {
      const period = await t.select().from(matchPeriods).where(eq(matchPeriods.id, last.periodId)).limit(1).then((rows) => rows[0]);
      if (period) {
        await t
          .update(matchPeriods)
          .set({
            runs: Math.max(0, period.runs - number("runs")),
            wickets: Math.max(0, period.wickets - (wicket ? 1 : 0)),
            overs: ballsToOvers(Math.max(0, oversToBalls(period.overs) - (legal ? 1 : 0))),
            strikerId: text("previousStrikerId"),
            nonStrikerId: text("previousNonStrikerId"),
            currentBowlerId: text("previousBowlerId"),
          })
          .where(eq(matchPeriods.id, period.id));
      }
    }

    const batterId = text("batterId");
    if (batterId) {
      const card = await t
        .select()
        .from(scorecards)
        .where(and(eq(scorecards.matchId, id), eq(scorecards.periodId, last.periodId ?? ""), eq(scorecards.playerId, batterId)))
        .limit(1).then((rows) => rows[0]);
      if (card) {
        await t
          .update(scorecards)
          .set({
            battingRuns: Math.max(0, card.battingRuns - number("batRuns")),
            ballsFaced: Math.max(0, card.ballsFaced - (legal ? 1 : 0)),
            fours: Math.max(0, card.fours - (number("batRuns") === 4 ? 1 : 0)),
            sixes: Math.max(0, card.sixes - (number("batRuns") === 6 ? 1 : 0)),
          })
          .where(eq(scorecards.id, card.id));
      }
    }

    const dismissedBatterId = text("dismissedBatterId") ?? batterId;
    if (dismissedBatterId && bool("batterOut")) {
      const card = await t
        .select()
        .from(scorecards)
        .where(and(eq(scorecards.matchId, id), eq(scorecards.periodId, last.periodId ?? ""), eq(scorecards.playerId, dismissedBatterId)))
        .limit(1).then((rows) => rows[0]);
      if (card) await t.update(scorecards).set({ isOut: false }).where(eq(scorecards.id, card.id));
    }

    const bowlerId = text("bowlerId");
    if (bowlerId) {
      const card = await t
        .select()
        .from(scorecards)
        .where(and(eq(scorecards.matchId, id), eq(scorecards.periodId, last.periodId ?? ""), eq(scorecards.playerId, bowlerId)))
        .limit(1).then((rows) => rows[0]);
      if (card) {
        await t
          .update(scorecards)
          .set({
            runsConceded: Math.max(0, card.runsConceded - conceded),
            wickets: Math.max(0, card.wickets - (creditedWicket ? 1 : 0)),
            bowlingOvers: ballsToOvers(Math.max(0, oversToBalls(card.bowlingOvers ?? "0.0") - (legal ? 1 : 0))),
          })
          .where(eq(scorecards.id, card.id));
      }
    }

    const fielderId = text("fielderId");
    if (fielderId) {
      const card = await t
        .select()
        .from(scorecards)
        .where(and(eq(scorecards.matchId, id), eq(scorecards.periodId, last.periodId ?? ""), eq(scorecards.playerId, fielderId)))
        .limit(1).then((rows) => rows[0]);
      if (card) {
        await t
          .update(scorecards)
          .set({
            catches: Math.max(0, card.catches - (text("wicketType") === "caught" ? 1 : 0)),
            runOuts: Math.max(0, card.runOuts - (text("wicketType") === "run_out" ? 1 : 0)),
          })
          .where(eq(scorecards.id, card.id));
      }
    }

    const [deleted] = await t
      .delete(matchEvents)
      .where(eq(matchEvents.id, last.id))
      .returning({ txid: sql<string>`pg_current_xact_id()::text` });
    await logAudit(t, c.get("user").id, "undo_ball", "match", id, { eventId: last.id });
    const state = await getState(t, id);
    return { nextState: state, txid: deleted?.txid ?? null };
  });
  await broadcastMatchUpdate(c.env, id);
  return c.json({ success: true, data: { ...nextState, txid } });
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
    if (match.status === "completed") {
      return c.json({ success: false, error: { message: "Match is already completed" } }, 400);
    }
    if (
      payload.winnerTeamId &&
      match.homeTeamId !== payload.winnerTeamId &&
      match.awayTeamId !== payload.winnerTeamId
    ) {
      return c.json({ success: false, error: { message: "Winner must be one of the match teams" } }, 400);
    }

    const periods = await db.select().from(matchPeriods).where(eq(matchPeriods.matchId, id)).orderBy(matchPeriods.periodNumber).execute();
    const resultText = payload.resultText?.trim() || buildResultText(match, periods, payload.winnerTeamId ?? null);
    const { nextState, txid } = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [updated] = await t
        .update(matches)
        .set({
          status: "completed",
          completedAt: nowIso(),
          resultText,
          winnerTeamId: payload.winnerTeamId ?? null,
        })
        .where(eq(matches.id, id))
        .returning({ txid: sql<string>`pg_current_xact_id()::text` });

      if (match.tournamentId && match.homeTeamId && match.awayTeamId) {
        const teamIds = [match.homeTeamId, match.awayTeamId];
        const rows = await t
          .select()
          .from(pointsTable)
          .where(and(eq(pointsTable.tournamentId, match.tournamentId), inArray(pointsTable.teamId, teamIds)))
          .execute();
        for (const teamId of teamIds) {
          const existing = rows.find((row) => row.teamId === teamId);
          const isWinner = payload.winnerTeamId === teamId;
          if (existing) {
            await t
              .update(pointsTable)
              .set({
                played: existing.played + 1,
                won: existing.won + (isWinner ? 1 : 0),
                lost: existing.lost + (payload.winnerTeamId && !isWinner ? 1 : 0),
                points: existing.points + (isWinner ? 2 : 0),
              })
              .where(eq(pointsTable.id, existing.id));
          } else {
            await t.insert(pointsTable).values({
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

      await logAudit(t, c.get("user").id, "complete_match", "match", id, {
        winnerTeamId: payload.winnerTeamId ?? null,
        resultText,
      });
      const state = await getState(t, id);
      return { nextState: state, txid: updated?.txid ?? null };
    });
    await broadcastMatchUpdate(c.env, id);
    return c.json({ success: true, data: { ...nextState, txid } });
  },
);
