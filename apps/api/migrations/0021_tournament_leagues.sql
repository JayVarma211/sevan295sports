ALTER TABLE tournaments ADD COLUMN league_id TEXT;
CREATE INDEX IF NOT EXISTS idx_tournaments_league ON tournaments (league_id);
