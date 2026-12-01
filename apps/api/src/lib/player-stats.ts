export type PlayerStatsRow = {
  playerId: string;
  playerName: string;
  role: string;
  photoUrl: string | null;
  jerseyNumber: string | null;
  battingStyle: string | null;
  bowlingStyle: string | null;
  teamName: string | null;
  matches: number;
  innings: number;
  runs: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  dismissals: number;
  notOuts: number;
  highestScore: number;
  average: number;
  strikeRate: number;
  wickets: number;
  runsConceded: number;
  ballsBowled: number;
  economy: number;
  catches: number;
  runOuts: number;
};

export type PlayerTournamentStats = {
  tournamentId: string | null;
  tournamentName: string;
  matches: number;
  runs: number;
  wickets: number;
  catches: number;
  runOuts: number;
};

export type PlayerMatchStats = {
  matchId: string;
  title: string | null;
  scheduledAt: string | null;
  format: string;
  status: string;
  resultText: string | null;
  teamName: string | null;
  runs: number;
  ballsFaced: number;
  wickets: number;
  runsConceded: number;
  catches: number;
  runOuts: number;
};

const BALLS_BOWLED_SQL = `
  COALESCE(SUM(
    CAST(substr(COALESCE(sc.bowling_overs, '0.0'), 1, instr(COALESCE(sc.bowling_overs, '0.0'), '.') - 1) AS INTEGER) * 6
    + CAST(substr(COALESCE(sc.bowling_overs, '0.0'), instr(COALESCE(sc.bowling_overs, '0.0'), '.') + 1) AS INTEGER)
  ), 0)
`;

const STATS_SUBQUERY = `
  SELECT
    p.id AS playerId,
    p.name AS playerName,
    p.role AS role,
    p.photo_url AS photoUrl,
    p.jersey_number AS jerseyNumber,
    p.batting_style AS battingStyle,
    p.bowling_style AS bowlingStyle,
    MAX(t.name) AS teamName,
    COUNT(DISTINCT sc.match_id) AS matches,
    COUNT(DISTINCT CASE WHEN sc.balls_faced > 0 OR sc.batting_runs > 0 OR sc.is_out = 1 THEN sc.period_id END) AS innings,
    COALESCE(SUM(sc.batting_runs), 0) AS runs,
    COALESCE(SUM(sc.balls_faced), 0) AS ballsFaced,
    COALESCE(SUM(sc.fours), 0) AS fours,
    COALESCE(SUM(sc.sixes), 0) AS sixes,
    COALESCE(SUM(CASE WHEN sc.is_out = 1 THEN 1 ELSE 0 END), 0) AS dismissals,
    COALESCE(SUM(CASE WHEN (sc.balls_faced > 0 OR sc.batting_runs > 0) AND sc.is_out = 0 THEN 1 ELSE 0 END), 0) AS notOuts,
    COALESCE(MAX(sc.batting_runs), 0) AS highestScore,
    COALESCE(SUM(sc.wickets), 0) AS wickets,
    COALESCE(SUM(sc.runs_conceded), 0) AS runsConceded,
    ${BALLS_BOWLED_SQL} AS ballsBowled,
    COALESCE(SUM(sc.catches), 0) AS catches,
    COALESCE(SUM(sc.run_outs), 0) AS runOuts
  FROM players p
  LEFT JOIN scorecards sc ON sc.player_id = p.id
  LEFT JOIN matches m ON m.id = sc.match_id
  LEFT JOIN teams t ON t.id = sc.team_id
`;

const STATS_SELECT = `
  SELECT
    s.*,
    CASE WHEN s.dismissals > 0 THEN s.runs * 1.0 / s.dismissals ELSE 0 END AS average,
    CASE WHEN s.ballsFaced > 0 THEN s.runs * 100.0 / s.ballsFaced ELSE 0 END AS strikeRate,
    CASE WHEN s.ballsBowled > 0 THEN s.runsConceded * 6.0 / s.ballsBowled ELSE 0 END AS economy
  FROM (${STATS_SUBQUERY}
`;

const SORT_COLUMNS: Record<string, string> = {
  runs: "runs",
  wickets: "wickets",
  average: "average",
  strikeRate: "strikeRate",
  matches: "matches",
  economy: "economy",
  catches: "catches",
};

export async function playerStatsRows(
  db: D1Database,
  options: {
    playerId?: string;
    tournamentId?: string;
    teamId?: string;
    role?: string;
    query?: string;
    sort?: string;
    limit?: number;
  },
): Promise<PlayerStatsRow[]> {
  const conditions: string[] = [];
  const bindings: unknown[] = [];

  if (options.playerId) {
    conditions.push("p.id = ?");
    bindings.push(options.playerId);
  }
  if (options.tournamentId) {
    conditions.push("m.tournament_id = ?");
    bindings.push(options.tournamentId);
  }
  if (options.teamId) {
    conditions.push("sc.team_id = ?");
    bindings.push(options.teamId);
  }
  if (options.role) {
    conditions.push("p.role = ?");
    bindings.push(options.role);
  }
  if (options.query) {
    conditions.push("p.name LIKE ?");
    bindings.push(`%${options.query}%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const groupBy = `
    GROUP BY p.id, p.name, p.role, p.photo_url, p.jersey_number, p.batting_style, p.bowling_style
  `;
  const sort = SORT_COLUMNS[options.sort ?? "runs"] ?? SORT_COLUMNS.runs;
  const limit = Math.min(Math.max(options.limit ?? 100, 1), 200);

  return db
    .prepare(
      `${STATS_SELECT}
        ${where}
        ${groupBy}
      ) s
      ORDER BY s.${sort} DESC, s.runs DESC
      LIMIT ?`,
    )
    .bind(...bindings, limit)
    .all<PlayerStatsRow>()
    .then((result) => result.results ?? []);
}

export async function playerTournamentStats(
  db: D1Database,
  playerId: string,
  tournamentId?: string,
): Promise<PlayerTournamentStats[]> {
  const conditions = ["sc.player_id = ?"];
  const bindings: unknown[] = [playerId];
  if (tournamentId) {
    conditions.push("m.tournament_id = ?");
    bindings.push(tournamentId);
  }

  const result = await db
    .prepare(
      `SELECT
        m.tournament_id AS tournamentId,
        COALESCE(tr.name, 'General') AS tournamentName,
        COUNT(DISTINCT sc.match_id) AS matches,
        COALESCE(SUM(sc.batting_runs), 0) AS runs,
        COALESCE(SUM(sc.wickets), 0) AS wickets,
        COALESCE(SUM(sc.catches), 0) AS catches,
        COALESCE(SUM(sc.run_outs), 0) AS runOuts
      FROM scorecards sc
      INNER JOIN matches m ON m.id = sc.match_id
      LEFT JOIN tournaments tr ON tr.id = m.tournament_id
      WHERE ${conditions.join(" AND ")}
      GROUP BY m.tournament_id, tr.name
      ORDER BY matches DESC, runs DESC`,
    )
    .bind(...bindings)
    .all<PlayerTournamentStats>();

  return result.results ?? [];
}

export async function playerRecentMatches(
  db: D1Database,
  playerId: string,
  tournamentId?: string,
): Promise<PlayerMatchStats[]> {
  const conditions = ["sc.player_id = ?"];
  const bindings: unknown[] = [playerId];
  if (tournamentId) {
    conditions.push("m.tournament_id = ?");
    bindings.push(tournamentId);
  }

  const result = await db
    .prepare(
      `SELECT
        m.id AS matchId,
        m.title AS title,
        m.scheduled_at AS scheduledAt,
        m.format AS format,
        m.status AS status,
        m.result_text AS resultText,
        MAX(t.name) AS teamName,
        COALESCE(SUM(sc.batting_runs), 0) AS runs,
        COALESCE(SUM(sc.balls_faced), 0) AS ballsFaced,
        COALESCE(SUM(sc.wickets), 0) AS wickets,
        COALESCE(SUM(sc.runs_conceded), 0) AS runsConceded,
        COALESCE(SUM(sc.catches), 0) AS catches,
        COALESCE(SUM(sc.run_outs), 0) AS runOuts
      FROM scorecards sc
      INNER JOIN matches m ON m.id = sc.match_id
      LEFT JOIN teams t ON t.id = sc.team_id
      WHERE ${conditions.join(" AND ")}
      GROUP BY m.id, m.title, m.scheduled_at, m.format, m.status, m.result_text
      ORDER BY COALESCE(m.scheduled_at, m.created_at) DESC
      LIMIT 10`,
    )
    .bind(...bindings)
    .all<PlayerMatchStats>();

  return result.results ?? [];
}
