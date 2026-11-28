-- Restore the seeded scorecards that were rebuilt from ball events in 0015.
-- Legacy demo events predate batterId/bowlerId payload fields, so their figures
-- cannot be reconstructed from events alone.

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'sc-1', 'm-live-1', p.id, 'team-warriors', 'p-aarav', 58, 42, 6, 2, NULL, 0, 0, 0, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-live-1' AND p.period_number = 1;

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'sc-2', 'm-live-1', p.id, 'team-warriors', 'p-kabir', 34, 28, 3, 1, NULL, 0, 0, 0, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-live-1' AND p.period_number = 1;

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'sc-3', 'm-live-1', p.id, 'team-warriors', 'p-dhruv', 21, 18, 2, 0, NULL, 0, 0, 0, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-live-1' AND p.period_number = 1;

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'sc-4', 'm-live-1', p.id, 'team-warriors', 'p-vivaan', 14, 12, 1, 0, '4.0', 0, 35, 0, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-live-1' AND p.period_number = 1;

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'sc-5', 'm-live-1', p.id, 'team-titans', 'p-rohan', 0, 0, 0, 0, '4.0', 0, 28, 2, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-live-1' AND p.period_number = 1;

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'sc-6', 'm-live-1', p.id, 'team-titans', 'p-ishaan', 0, 0, 0, 0, '3.2', 0, 24, 1, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-live-1' AND p.period_number = 1;

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'sc-7', 'm-live-1', p.id, 'team-titans', 'p-arnav', 0, 0, 0, 0, '4.0', 0, 31, 0, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-live-1' AND p.period_number = 1;

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'd4770049-6cbb-46b6-8d55-fd7e457f254f', 'm-up-3', p.id, 'team-strikers', 'p-kabir', 0, 0, 0, 0, '1.1', 0, 16, 0, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-up-3' AND p.period_number = 1;

INSERT OR REPLACE INTO scorecards (
  id, match_id, period_id, team_id, player_id,
  batting_runs, balls_faced, fours, sixes,
  bowling_overs, maidens, runs_conceded, wickets, catches, run_outs, is_out
)
SELECT 'c9cb6569-6a69-41b8-a2ca-c1325bfc0fd4', 'm-up-3', p.id, 'team-warriors', 'p-aarav', 15, 7, 0, 2, NULL, 0, 0, 0, 0, 0, 0
FROM match_periods p WHERE p.match_id = 'm-up-3' AND p.period_number = 1;
