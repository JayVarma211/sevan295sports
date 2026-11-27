ALTER TABLE player_profiles ADD COLUMN profile_edit_used integer NOT NULL DEFAULT 0;
ALTER TABLE player_profiles ADD COLUMN profile_completed_at text;

CREATE TABLE IF NOT EXISTS profile_edit_requests (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  requested_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT,
  resolved_by TEXT REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_profile_edit_requests_user ON profile_edit_requests (user_id);
CREATE INDEX IF NOT EXISTS idx_profile_edit_requests_status ON profile_edit_requests (status);
