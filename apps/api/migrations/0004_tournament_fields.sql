ALTER TABLE tournaments ADD COLUMN tournament_type TEXT;
ALTER TABLE tournaments ADD COLUMN duration_label TEXT;
ALTER TABLE tournaments ADD COLUMN ball_type TEXT NOT NULL DEFAULT 'Tennis Ball';
ALTER TABLE tournaments ADD COLUMN overs_per_match INTEGER NOT NULL DEFAULT 20;
ALTER TABLE tournaments ADD COLUMN max_matches_per_team INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tournaments ADD COLUMN allow_repeated_opponents INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tournaments ADD COLUMN ground_name TEXT;
