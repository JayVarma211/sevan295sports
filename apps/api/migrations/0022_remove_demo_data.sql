-- Remove seeded demo cricket data from production.
-- Keeps user accounts, roles, organizations, venues and BAPL leagues intact.
DELETE FROM scorecards;
DELETE FROM match_events;
DELETE FROM match_periods;
DELETE FROM points_table;
DELETE FROM tournament_fees;
DELETE FROM tournament_registrations;
DELETE FROM tournament_teams;
DELETE FROM scorer_assignments WHERE match_id IS NOT NULL OR tournament_id IS NOT NULL;
DELETE FROM matches;
DELETE FROM player_statistics;
DELETE FROM team_join_requests;
DELETE FROM team_players;
DELETE FROM players;
DELETE FROM teams;
DELETE FROM tournaments;
DELETE FROM player_profiles WHERE user_id = 'u-player';
