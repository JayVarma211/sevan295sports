CREATE INDEX IF NOT EXISTS idx_scorecards_player ON scorecards (player_id);
CREATE INDEX IF NOT EXISTS idx_scorecards_match ON scorecards (match_id);
CREATE INDEX IF NOT EXISTS idx_matches_tournament ON matches (tournament_id);
