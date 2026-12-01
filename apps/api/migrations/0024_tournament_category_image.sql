-- Tournaments now own their public BAPL category and artwork.
ALTER TABLE tournaments ADD COLUMN category TEXT NOT NULL DEFAULT 'open';
ALTER TABLE tournaments ADD COLUMN image_url TEXT;
CREATE INDEX IF NOT EXISTS idx_tournaments_category ON tournaments (category);

UPDATE tournaments
SET category = (
  SELECT leagues.category FROM leagues WHERE leagues.id = tournaments.league_id
)
WHERE league_id IS NOT NULL;
