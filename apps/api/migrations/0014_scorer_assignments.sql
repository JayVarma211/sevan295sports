CREATE TABLE IF NOT EXISTS scorer_assignments (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  tournament_id TEXT REFERENCES tournaments (id) ON DELETE CASCADE,
  match_id TEXT REFERENCES matches (id) ON DELETE CASCADE,
  assigned_by TEXT REFERENCES users (id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (
    (tournament_id IS NOT NULL AND match_id IS NULL)
    OR (tournament_id IS NULL AND match_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_scorer_assignments_user_tournament
  ON scorer_assignments (user_id, tournament_id)
  WHERE tournament_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_scorer_assignments_match_primary
  ON scorer_assignments (match_id)
  WHERE match_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_scorer_assignments_user ON scorer_assignments (user_id);
CREATE INDEX IF NOT EXISTS idx_scorer_assignments_tournament ON scorer_assignments (tournament_id);
CREATE INDEX IF NOT EXISTS idx_scorer_assignments_match ON scorer_assignments (match_id);
