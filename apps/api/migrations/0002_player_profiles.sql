CREATE TABLE IF NOT EXISTS player_profiles (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  player_initials TEXT,
  date_of_birth TEXT,
  blood_group TEXT,
  instagram TEXT,
  emergency_contact_name TEXT,
  emergency_contact_number TEXT,
  playing_style TEXT,
  jersey_number TEXT,
  jersey_name TEXT,
  sleeve_type TEXT,
  tshirt_size TEXT,
  track_pant_size TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
