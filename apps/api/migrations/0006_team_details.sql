ALTER TABLE teams ADD COLUMN tournament_id text REFERENCES tournaments(id) ON DELETE SET NULL;
ALTER TABLE teams ADD COLUMN max_players integer NOT NULL DEFAULT 16;
ALTER TABLE teams ADD COLUMN wins integer NOT NULL DEFAULT 0;
ALTER TABLE teams ADD COLUMN losses integer NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_teams_tournament ON teams(tournament_id);
UPDATE teams SET tournament_id = (
  SELECT tt.tournament_id
  FROM tournament_teams tt
  WHERE tt.team_id = teams.id
  ORDER BY tt.created_at
  LIMIT 1
) WHERE tournament_id IS NULL;
