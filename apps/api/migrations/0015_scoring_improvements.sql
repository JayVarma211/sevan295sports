ALTER TABLE match_periods ADD COLUMN striker_id TEXT;
ALTER TABLE match_periods ADD COLUMN non_striker_id TEXT;
ALTER TABLE match_periods ADD COLUMN current_bowler_id TEXT;

ALTER TABLE matches ADD COLUMN winner_team_id TEXT;

ALTER TABLE scorecards ADD COLUMN period_id TEXT;
ALTER TABLE scorecards ADD COLUMN is_out INTEGER NOT NULL DEFAULT 0;

DROP TABLE IF EXISTS _scorecards_rebuild;

CREATE TABLE _scorecards_rebuild (
  id TEXT PRIMARY KEY NOT NULL,
  match_id TEXT NOT NULL,
  period_id TEXT,
  team_id TEXT NOT NULL,
  player_id TEXT NOT NULL,
  batting_runs INTEGER NOT NULL DEFAULT 0,
  balls_faced INTEGER NOT NULL DEFAULT 0,
  fours INTEGER NOT NULL DEFAULT 0,
  sixes INTEGER NOT NULL DEFAULT 0,
  bowling_overs TEXT DEFAULT '0.0',
  maidens INTEGER NOT NULL DEFAULT 0,
  runs_conceded INTEGER NOT NULL DEFAULT 0,
  wickets INTEGER NOT NULL DEFAULT 0,
  catches INTEGER NOT NULL DEFAULT 0,
  run_outs INTEGER NOT NULL DEFAULT 0,
  is_out INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO _scorecards_rebuild (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT DISTINCT
  p.id || '-' || pl.id,
  p.match_id,
  p.id,
  CASE WHEN tp.team_id = p.batting_team_id THEN p.batting_team_id ELSE p.bowling_team_id END,
  pl.id,
  0, 0, 0, 0,
  '0.0', 0, 0, 0, 0, 0, 0
FROM match_periods p
JOIN team_players tp ON tp.team_id IN (p.batting_team_id, p.bowling_team_id)
JOIN players pl ON pl.id = tp.player_id
WHERE tp.is_active = 1;

INSERT OR IGNORE INTO _scorecards_rebuild (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT
  p.id || '-' || json_extract(e.payload, '$.batterId'),
  p.match_id,
  p.id,
  p.batting_team_id,
  json_extract(e.payload, '$.batterId'),
  0, 0, 0, 0,
  '0.0', 0, 0, 0, 0, 0, 0
FROM match_events e
JOIN match_periods p ON p.id = e.period_id
WHERE e.event_type = 'ball'
  AND json_extract(e.payload, '$.batterId') IS NOT NULL;

INSERT OR IGNORE INTO _scorecards_rebuild (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT
  p.id || '-' || json_extract(e.payload, '$.bowlerId'),
  p.match_id,
  p.id,
  p.bowling_team_id,
  json_extract(e.payload, '$.bowlerId'),
  0, 0, 0, 0,
  '0.0', 0, 0, 0, 0, 0, 0
FROM match_events e
JOIN match_periods p ON p.id = e.period_id
WHERE e.event_type = 'ball'
  AND json_extract(e.payload, '$.bowlerId') IS NOT NULL;

WITH batting AS (
  SELECT
    e.period_id,
    json_extract(e.payload, '$.batterId') AS player_id,
    SUM(COALESCE(json_extract(e.payload, '$.batRuns'), 0)) AS runs,
    SUM(CASE WHEN COALESCE(json_extract(e.payload, '$.legal'), 1) = 1 THEN 1 ELSE 0 END) AS balls,
    SUM(CASE WHEN COALESCE(json_extract(e.payload, '$.batRuns'), 0) = 4 THEN 1 ELSE 0 END) AS fours,
    SUM(CASE WHEN COALESCE(json_extract(e.payload, '$.batRuns'), 0) = 6 THEN 1 ELSE 0 END) AS sixes
  FROM match_events e
  WHERE e.event_type = 'ball'
    AND e.period_id IS NOT NULL
    AND json_extract(e.payload, '$.batterId') IS NOT NULL
  GROUP BY e.period_id, player_id
)
UPDATE _scorecards_rebuild
SET
  batting_runs = COALESCE((SELECT runs FROM batting WHERE batting.period_id = _scorecards_rebuild.period_id AND batting.player_id = _scorecards_rebuild.player_id), 0),
  balls_faced = COALESCE((SELECT balls FROM batting WHERE batting.period_id = _scorecards_rebuild.period_id AND batting.player_id = _scorecards_rebuild.player_id), 0),
  fours = COALESCE((SELECT fours FROM batting WHERE batting.period_id = _scorecards_rebuild.period_id AND batting.player_id = _scorecards_rebuild.player_id), 0),
  sixes = COALESCE((SELECT sixes FROM batting WHERE batting.period_id = _scorecards_rebuild.period_id AND batting.player_id = _scorecards_rebuild.player_id), 0)
WHERE period_id IS NOT NULL;

WITH bowling AS (
  SELECT
    e.period_id,
    json_extract(e.payload, '$.bowlerId') AS player_id,
    SUM(CASE WHEN COALESCE(json_extract(e.payload, '$.legal'), 1) = 1 THEN 1 ELSE 0 END) AS balls,
    SUM(CASE
      WHEN json_extract(e.payload, '$.extraType') IN ('bye', 'leg_bye') THEN 0
      ELSE COALESCE(json_extract(e.payload, '$.runs'), 0)
    END) AS conceded,
    SUM(CASE
      WHEN COALESCE(json_extract(e.payload, '$.wicket'), 0) = 1
        AND json_extract(e.payload, '$.wicketType') != 'run_out' THEN 1 ELSE 0
    END) AS wickets
  FROM match_events e
  WHERE e.event_type = 'ball'
    AND e.period_id IS NOT NULL
    AND json_extract(e.payload, '$.bowlerId') IS NOT NULL
  GROUP BY e.period_id, player_id
)
UPDATE _scorecards_rebuild
SET
  bowling_overs = COALESCE((
    SELECT CASE
      WHEN balls = 0 THEN '0.0'
      ELSE CAST(balls / 6 AS TEXT) || '.' || (balls % 6)
    END
    FROM bowling
    WHERE bowling.period_id = _scorecards_rebuild.period_id
      AND bowling.player_id = _scorecards_rebuild.player_id
  ), '0.0'),
  runs_conceded = COALESCE((SELECT conceded FROM bowling WHERE bowling.period_id = _scorecards_rebuild.period_id AND bowling.player_id = _scorecards_rebuild.player_id), 0),
  wickets = COALESCE((SELECT wickets FROM bowling WHERE bowling.period_id = _scorecards_rebuild.period_id AND bowling.player_id = _scorecards_rebuild.player_id), 0)
WHERE period_id IS NOT NULL;

WITH fielders AS (
  SELECT
    e.period_id,
    json_extract(e.payload, '$.fielderId') AS player_id,
    SUM(CASE WHEN json_extract(e.payload, '$.wicketType') = 'caught' THEN 1 ELSE 0 END) AS catches,
    SUM(CASE WHEN json_extract(e.payload, '$.wicketType') = 'run_out' THEN 1 ELSE 0 END) AS run_outs
  FROM match_events e
  WHERE e.event_type = 'ball'
    AND e.period_id IS NOT NULL
    AND json_extract(e.payload, '$.fielderId') IS NOT NULL
  GROUP BY e.period_id, player_id
)
UPDATE _scorecards_rebuild
SET
  catches = COALESCE((SELECT catches FROM fielders WHERE fielders.period_id = _scorecards_rebuild.period_id AND fielders.player_id = _scorecards_rebuild.player_id), 0),
  run_outs = COALESCE((SELECT run_outs FROM fielders WHERE fielders.period_id = _scorecards_rebuild.period_id AND fielders.player_id = _scorecards_rebuild.player_id), 0)
WHERE period_id IS NOT NULL;

WITH dismissed AS (
  SELECT
    e.period_id,
    COALESCE(json_extract(e.payload, '$.dismissedBatterId'), json_extract(e.payload, '$.batterId')) AS player_id
  FROM match_events e
  WHERE e.event_type = 'ball'
    AND e.period_id IS NOT NULL
    AND COALESCE(json_extract(e.payload, '$.wicket'), 0) = 1
    AND COALESCE(json_extract(e.payload, '$.dismissedBatterId'), json_extract(e.payload, '$.batterId')) IS NOT NULL
)
UPDATE _scorecards_rebuild
SET is_out = 1
WHERE period_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM dismissed
    WHERE dismissed.period_id = _scorecards_rebuild.period_id
      AND dismissed.player_id = _scorecards_rebuild.player_id
  );

DELETE FROM scorecards;

INSERT INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
FROM _scorecards_rebuild;

DROP TABLE _scorecards_rebuild;

CREATE UNIQUE INDEX IF NOT EXISTS idx_scorecards_match_period_player
  ON scorecards (match_id, period_id, player_id);
CREATE INDEX IF NOT EXISTS idx_scorecards_period ON scorecards (period_id);
CREATE INDEX IF NOT EXISTS idx_matches_winner ON matches (winner_team_id);
