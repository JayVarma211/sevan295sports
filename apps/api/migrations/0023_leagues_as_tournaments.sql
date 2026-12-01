-- Leagues and tournaments are the same entity in this platform.
-- Create one tournament row for every BAPL league so the 8 leagues appear
-- in tournament management, stats filters and league pages.
INSERT OR IGNORE INTO tournaments (
  id,
  organization_id,
  name,
  slug,
  sport,
  format,
  status,
  start_date,
  end_date,
  registration_open,
  registration_close,
  venue_id,
  description,
  prize_pool,
  max_teams,
  tournament_type,
  league_id,
  duration_label,
  ball_type,
  overs_per_match,
  max_matches_per_team,
  allow_repeated_opponents,
  ground_name,
  created_by
)
SELECT
  't-' || l.slug,
  NULL,
  l.full_name,
  l.slug,
  'cricket',
  'T20',
  'upcoming',
  '2026-01-01',
  '2026-12-31',
  NULL,
  NULL,
  NULL,
  l.description,
  NULL,
  NULL,
  l.code,
  l.id,
  'Season 2026',
  'Tennis Ball',
  20,
  0,
  0,
  NULL,
  NULL
FROM leagues l
WHERE NOT EXISTS (
  SELECT 1 FROM tournaments t WHERE t.league_id = l.id
);
