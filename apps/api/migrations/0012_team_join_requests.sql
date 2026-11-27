CREATE TABLE IF NOT EXISTS team_join_requests (
  id TEXT PRIMARY KEY NOT NULL,
  team_id TEXT NOT NULL REFERENCES teams (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES players (id) ON DELETE CASCADE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  requested_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT,
  resolved_by TEXT REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_team_join_requests_team ON team_join_requests (team_id);
CREATE INDEX IF NOT EXISTS idx_team_join_requests_user ON team_join_requests (user_id);
CREATE INDEX IF NOT EXISTS idx_team_join_requests_status ON team_join_requests (status);
