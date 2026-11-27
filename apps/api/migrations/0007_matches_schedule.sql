PRAGMA foreign_keys=OFF;

DROP TABLE IF EXISTS _match_events_backup;
DROP TABLE IF EXISTS _match_periods_backup;
DROP TABLE IF EXISTS _scorecards_backup;

CREATE TABLE _match_events_backup AS SELECT * FROM match_events;
CREATE TABLE _match_periods_backup AS SELECT * FROM match_periods;
CREATE TABLE _scorecards_backup AS SELECT * FROM scorecards;

CREATE TABLE matches_new (
  id TEXT PRIMARY KEY NOT NULL,
  tournament_id TEXT REFERENCES tournaments (id) ON DELETE SET NULL,
  home_team_id TEXT REFERENCES teams (id) ON DELETE SET NULL,
  away_team_id TEXT REFERENCES teams (id) ON DELETE SET NULL,
  venue_id TEXT REFERENCES venues (id) ON DELETE SET NULL,
  match_number TEXT,
  title TEXT,
  entry_type TEXT NOT NULL DEFAULT 'match',
  description TEXT,
  location TEXT,
  format TEXT NOT NULL DEFAULT 'T20',
  status TEXT NOT NULL DEFAULT 'upcoming',
  scheduled_at TEXT,
  started_at TEXT,
  completed_at TEXT,
  toss_winner_team_id TEXT,
  toss_decision TEXT,
  result_text TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO matches_new (
  id,
  tournament_id,
  home_team_id,
  away_team_id,
  venue_id,
  match_number,
  title,
  entry_type,
  description,
  location,
  format,
  status,
  scheduled_at,
  started_at,
  completed_at,
  toss_winner_team_id,
  toss_decision,
  result_text,
  created_at
)
SELECT
  id,
  tournament_id,
  home_team_id,
  away_team_id,
  venue_id,
  match_number,
  NULL,
  'match',
  NULL,
  NULL,
  format,
  status,
  scheduled_at,
  started_at,
  completed_at,
  toss_winner_team_id,
  toss_decision,
  result_text,
  created_at
FROM matches;

DROP TABLE matches;
ALTER TABLE matches_new RENAME TO matches;

CREATE INDEX IF NOT EXISTS idx_matches_status ON matches (status);
CREATE INDEX IF NOT EXISTS idx_matches_scheduled ON matches (scheduled_at);

DELETE FROM match_events;
DELETE FROM match_periods;
DELETE FROM scorecards;

INSERT INTO match_periods (id, match_id, period_number, batting_team_id, bowling_team_id, runs, wickets, overs, status)
SELECT id, match_id, period_number, batting_team_id, bowling_team_id, runs, wickets, overs, status
FROM _match_periods_backup;

INSERT INTO match_events (id, match_id, period_id, event_type, payload, created_by, created_at)
SELECT id, match_id, period_id, event_type, payload, created_by, created_at
FROM _match_events_backup;

INSERT INTO scorecards (id, match_id, team_id, player_id, batting_runs, balls_faced, fours, sixes, bowling_overs, maidens, runs_conceded, wickets, catches, run_outs)
SELECT id, match_id, team_id, player_id, batting_runs, balls_faced, fours, sixes, bowling_overs, maidens, runs_conceded, wickets, catches, run_outs
FROM _scorecards_backup;

DROP TABLE _match_events_backup;
DROP TABLE _match_periods_backup;
DROP TABLE _scorecards_backup;

PRAGMA foreign_keys=ON;
