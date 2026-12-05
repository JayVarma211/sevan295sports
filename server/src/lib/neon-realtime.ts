import { createRealtime, rawSql } from "@neon/realtime/server";

import { serverConfig } from "../config.js";

export type RealtimeMatchEvent = {
  id: string;
  match_id: string;
  period_id: string | null;
  event_type: string;
  payload: string | null;
  created_by: string | null;
  created_at: string;
};

export type RealtimeLiveMatch = {
  id: string;
  status: string;
  scheduled_at: string | null;
  title: string | null;
  home_team_id: string | null;
  away_team_id: string | null;
  created_at: string;
};

export type RealtimeStanding = {
  id: string;
  tournament_id: string;
  team_id: string;
  team_name: string;
  team_short: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  no_result: number;
  points: number;
  nrr: number;
};

export type RealtimeSmokeRow = {
  id: string;
  message: string;
  created_at: string;
};

function createRealtimeClient() {
  if (!serverConfig.neonRealtimeSecret) return null;

  try {
    return createRealtime({
      secret: serverConfig.neonRealtimeSecret,
      db: serverConfig.neonRealtimeDatabase,
      debugMode: serverConfig.environment !== "production",
    });
  } catch (error) {
    // A bad secret should disable realtime, not crash the API at import time.
    console.error(
      "[realtime] Disabled:",
      error instanceof Error ? error.message : String(error),
    );
    return null;
  }
}

export const neonRealtime = createRealtimeClient();

export function matchEventsLiveQuery(matchId: string) {
  return rawSql<RealtimeMatchEvent>(
    `SELECT id, match_id, period_id, event_type, payload, created_by, created_at
     FROM match_events
     WHERE match_id = $1
     ORDER BY created_at DESC
     LIMIT 100`,
    [matchId],
  );
}

export function liveMatchesQuery() {
  return rawSql<RealtimeLiveMatch>(
    `SELECT id, status, scheduled_at, title, home_team_id, away_team_id, created_at
     FROM matches
     WHERE status IN ('live', 'upcoming')
     ORDER BY scheduled_at DESC
     LIMIT 50`,
  );
}

export function standingsLiveQuery(tournamentId: string) {
  return rawSql<RealtimeStanding>(
    `SELECT pt.id, pt.tournament_id, pt.team_id, t.name AS team_name, t.short_name AS team_short,
            pt.played, pt.won, pt.lost, pt.tied, pt.no_result, pt.points, pt.nrr
     FROM points_table pt
     INNER JOIN teams t ON t.id = pt.team_id
     WHERE pt.tournament_id = $1
     ORDER BY pt.points DESC, pt.nrr DESC`,
    [tournamentId],
  );
}

export function smokeLiveQuery() {
  return rawSql<RealtimeSmokeRow>(
    `SELECT id, message, created_at
     FROM realtime_smoke
     ORDER BY created_at DESC
     LIMIT 20`,
  );
}
