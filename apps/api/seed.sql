PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO roles (id, key, name, description) VALUES
  ('role-super-admin', 'super_admin', 'Super Admin', 'Full platform access'),
  ('role-tournament-admin', 'tournament_admin', 'Tournament Admin', 'Manage tournaments, teams, fixtures and venues'),
  ('role-scorer', 'scorer', 'Scorer', 'Enter and update match scoring events'),
  ('role-team-manager', 'team_manager', 'Team Manager', 'Manage team details and player rosters'),
  ('role-player', 'player', 'Player', 'View profile, team, matches and statistics'),
  ('role-fan', 'fan', 'Fan', 'Follow tournaments, matches and leaderboards');

INSERT OR IGNORE INTO users (id, name, email, password_hash, phone) VALUES
  ('u-admin', 'Super Admin', 'admin@seven295sports.com', 'pbkdf2$100000$1da417ba3b9dd6acc228c8252cff13de$d9c5d7bf814a5e73ba3f9e6f0cfcf4480e5d15f5db3d680cd620ada8b664a450', '+91 98765 43210'),
  ('u-manager', 'Team Manager', 'manager@seven295sports.com', 'pbkdf2$100000$0084d7da5dde2edfa227f7b5acc448ab$5cc721f706173545bd95404b87be9d66f6836dd283e76042749117303f15b614', NULL),
  ('u-player', 'Aarav Shah', 'user@seven295sports.com', 'pbkdf2$100000$bebd8faade77386d22a9f3dcbd1cbf05$ac65152bc4243aa65320af871e2ce86c08d1b2d7d6564002cbd0b3363ce69b49', NULL),
  ('u-fan', 'Cricket Fan', 'fan@seven295sports.com', 'pbkdf2$100000$bebd8faade77386d22a9f3dcbd1cbf05$ac65152bc4243aa65320af871e2ce86c08d1b2d7d6564002cbd0b3363ce69b49', NULL);

INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES
  ('u-admin', 'role-super-admin'),
  ('u-manager', 'role-team-manager'),
  ('u-player', 'role-player'),
  ('u-player', 'role-fan'),
  ('u-fan', 'role-fan');

INSERT OR IGNORE INTO player_profiles (user_id, player_initials, date_of_birth, blood_group, instagram, emergency_contact_name, emergency_contact_number, playing_style, jersey_number, jersey_name, sleeve_type, tshirt_size, track_pant_size) VALUES
  ('u-player', 'AS77', '2005-01-24', 'O+', '@aarav.shah', 'Riya Shah', '9836856786', 'Batsman', '77', 'SHAH', 'Full Sleeve', 'M (40)', 'L (32)');

INSERT OR IGNORE INTO organizations (id, name, slug, description) VALUES
  ('org-seven295', 'ACTICOS Sports and Events', 'seven295-sports', 'Cricket tournament management and live scoring');

INSERT OR IGNORE INTO venues (id, name, city, address, capacity) VALUES
  ('venue-wankhede', 'Wankhede Stadium', 'Mumbai', 'Churchgate, Mumbai', 33000),
  ('venue-chinnaswamy', 'M. Chinnaswamy Stadium', 'Bangalore', 'MG Road, Bangalore', 40000),
  ('venue-dypatil', 'DY Patil Stadium', 'Mumbai', 'Nerul, Navi Mumbai', 55000),
  ('venue-delhi', 'Arun Jaitley Stadium', 'Delhi', 'Bahadur Shah Zafar Marg, Delhi', 41000),
  ('venue-pune', 'MCA Stadium', 'Pune', 'Gahunje, Pune', 37000),
  ('venue-hyderabad', 'Rajiv Gandhi Stadium', 'Hyderabad', 'Uppal, Hyderabad', 39000);

INSERT OR IGNORE INTO teams (id, organization_id, name, short_name, slug, city, captain_name) VALUES
  ('team-warriors', 'org-seven295', 'Warriors', 'WAR', 'warriors', 'Mumbai', 'Aarav Shah'),
  ('team-titans', 'org-seven295', 'Titans', 'TIT', 'titans', 'Delhi', 'Rohan Iyer'),
  ('team-strikers', 'org-seven295', 'Royal Strikers', 'RSK', 'royal-strikers', 'Bangalore', 'Kabir Malhotra'),
  ('team-dynamos', 'org-seven295', 'Delhi Dynamos', 'DDY', 'delhi-dynamos', 'Delhi', 'Ishaan Verma'),
  ('team-mavericks', 'org-seven295', 'Mumbai Mavericks', 'MMV', 'mumbai-mavericks', 'Mumbai', 'Dhruv Nair'),
  ('team-blasters', 'org-seven295', 'Bangalore Blasters', 'BBS', 'bangalore-blasters', 'Bangalore', 'Aditya Rao'),
  ('team-panthers', 'org-seven295', 'Pune Panthers', 'PPT', 'pune-panthers', 'Pune', 'Vivaan Joshi'),
  ('team-hawks', 'org-seven295', 'Hyderabad Hawks', 'HHK', 'hyderabad-hawks', 'Hyderabad', 'Arnav Reddy');

INSERT OR IGNORE INTO players (id, user_id, name, role, batting_style, bowling_style) VALUES
  ('p-aarav', 'u-player', 'Aarav Shah', 'batter', 'Right-handed', NULL),
  ('p-rohan', NULL, 'Rohan Iyer', 'all_rounder', 'Right-handed', 'Right-arm medium'),
  ('p-kabir', NULL, 'Kabir Malhotra', 'batter', 'Left-handed', NULL),
  ('p-ishaan', NULL, 'Ishaan Verma', 'bowler', 'Right-handed', 'Right-arm fast'),
  ('p-dhruv', NULL, 'Dhruv Nair', 'wicketkeeper', 'Right-handed', NULL),
  ('p-aditya', NULL, 'Aditya Rao', 'batter', 'Right-handed', NULL),
  ('p-vivaan', NULL, 'Vivaan Joshi', 'all_rounder', 'Left-handed', 'Left-arm spin'),
  ('p-arnav', NULL, 'Arnav Reddy', 'bowler', 'Right-handed', 'Right-arm offbreak');

INSERT OR IGNORE INTO team_players (team_id, player_id) VALUES
  ('team-warriors', 'p-aarav'),
  ('team-titans', 'p-rohan'),
  ('team-strikers', 'p-kabir'),
  ('team-dynamos', 'p-ishaan'),
  ('team-mavericks', 'p-dhruv'),
  ('team-blasters', 'p-aditya'),
  ('team-panthers', 'p-vivaan'),
  ('team-hawks', 'p-arnav');

INSERT OR IGNORE INTO tournaments (id, organization_id, name, slug, sport, format, status, start_date, end_date, registration_open, registration_close, venue_id, description, prize_pool, max_teams, created_by) VALUES
  ('t-summer', 'org-seven295', 'Summer Cup 2025', 'summer-cup-2025', 'cricket', 'T20', 'upcoming', '2025-06-15', '2025-06-30', '2025-05-01', '2025-06-05', 'venue-wankhede', 'The flagship T20 tournament for clubs and corporate sides.', '₹1,00,000', 16, 'u-admin'),
  ('t-champions', 'org-seven295', 'Champions League', 'champions-league', 'cricket', 'T20', 'live', '2025-07-10', '2025-07-20', '2025-06-01', '2025-07-01', 'venue-delhi', 'Competitive T20 cricket with live scoring and a public match centre.', '₹75,000', 12, 'u-admin'),
  ('t-winter', 'org-seven295', 'Winter Trophy', 'winter-trophy', 'cricket', 'T20', 'upcoming', '2025-12-01', '2025-12-15', '2025-10-15', '2025-11-20', 'venue-chinnaswamy', 'A winter season tournament for clubs and academies.', '₹1,50,000', 20, 'u-admin'),
  ('t-corporate', 'org-seven295', 'Corporate Premier League', 'corporate-premier-league', 'cricket', 'T10', 'upcoming', '2025-08-05', '2025-08-18', '2025-07-01', '2025-07-28', 'venue-pune', 'Corporate teams competing in a fast-paced T10 league.', '₹50,000', 8, 'u-admin'),
  ('t-community', 'org-seven295', 'Community Cup', 'community-cup', 'cricket', 'T20', 'completed', '2025-04-20', '2025-04-30', '2025-03-15', '2025-04-10', 'venue-hyderabad', 'A community-first tournament bringing neighbourhood teams together.', '₹40,000', 24, 'u-admin'),
  ('t-invitational', 'org-seven295', 'Bharat Army Invitational', 'bharat-army-invitational', 'cricket', 'T20', 'completed', '2025-01-10', '2025-01-20', '2024-12-01', '2025-01-05', 'venue-wankhede', 'An invitational tournament for club and fan teams.', '₹1,25,000', 10, 'u-admin');

INSERT OR IGNORE INTO tournament_teams (tournament_id, team_id, status) VALUES
  ('t-champions', 'team-warriors', 'registered'),
  ('t-champions', 'team-titans', 'registered'),
  ('t-champions', 'team-strikers', 'registered'),
  ('t-champions', 'team-dynamos', 'registered'),
  ('t-champions', 'team-mavericks', 'registered'),
  ('t-champions', 'team-blasters', 'registered'),
  ('t-summer', 'team-warriors', 'registered'),
  ('t-summer', 'team-titans', 'registered'),
  ('t-summer', 'team-mavericks', 'registered'),
  ('t-summer', 'team-blasters', 'registered'),
  ('t-winter', 'team-strikers', 'registered'),
  ('t-winter', 'team-panthers', 'registered'),
  ('t-winter', 'team-hawks', 'registered'),
  ('t-winter', 'team-dynamos', 'registered'),
  ('t-corporate', 'team-panthers', 'registered'),
  ('t-corporate', 'team-warriors', 'registered'),
  ('t-corporate', 'team-mavericks', 'registered'),
  ('t-corporate', 'team-titans', 'registered'),
  ('t-community', 'team-hawks', 'registered'),
  ('t-community', 'team-blasters', 'registered'),
  ('t-invitational', 'team-warriors', 'registered'),
  ('t-invitational', 'team-titans', 'registered');

INSERT OR IGNORE INTO matches (id, tournament_id, home_team_id, away_team_id, venue_id, match_number, format, status, scheduled_at, started_at, toss_winner_team_id, toss_decision, result_text) VALUES
  ('m-live-1', 't-champions', 'team-warriors', 'team-titans', 'venue-wankhede', 'Match 18', 'T20', 'live', '2026-11-25T19:00:00Z', '2026-11-25T19:10:00Z', 'team-titans', 'bowl', NULL),
  ('m-live-2', 't-champions', 'team-strikers', 'team-dynamos', 'venue-chinnaswamy', 'Match 19', 'T20', 'live', '2026-11-25T15:30:00Z', '2026-11-25T15:40:00Z', 'team-dynamos', 'bat', NULL),
  ('m-up-1', 't-summer', 'team-mavericks', 'team-blasters', 'venue-dypatil', 'Match 1', 'T20', 'upcoming', '2026-11-26T19:00:00Z', NULL, NULL, NULL, NULL),
  ('m-up-2', 't-summer', 'team-panthers', 'team-hawks', 'venue-pune', 'Match 2', 'T20', 'upcoming', '2026-11-27T15:30:00Z', NULL, NULL, NULL, NULL),
  ('m-up-3', 't-summer', 'team-warriors', 'team-strikers', 'venue-wankhede', 'Match 3', 'T20', 'upcoming', '2026-11-28T19:00:00Z', NULL, NULL, NULL, NULL),
  ('m-c-1', 't-community', 'team-titans', 'team-panthers', 'venue-hyderabad', 'Final', 'T20', 'completed', '2026-04-30T19:00:00Z', '2026-04-30T19:10:00Z', 'team-panthers', 'bat', 'Titans won by 6 wickets'),
  ('m-c-2', 't-community', 'team-dynamos', 'team-hawks', 'venue-hyderabad', 'Semi-final 1', 'T20', 'completed', '2026-04-28T15:30:00Z', '2026-04-28T15:40:00Z', 'team-dynamos', 'bat', 'Delhi Dynamos won by 12 runs'),
  ('m-c-3', 't-community', 'team-mavericks', 'team-blasters', 'venue-hyderabad', 'Semi-final 2', 'T20', 'completed', '2026-04-29T19:00:00Z', '2026-04-29T19:10:00Z', 'team-mavericks', 'bowl', 'Mumbai Mavericks won by 3 wickets');

INSERT OR IGNORE INTO points_table (id, tournament_id, team_id, played, won, lost, tied, no_result, points, nrr) VALUES
  ('pt-1', 't-champions', 'team-warriors', 6, 5, 1, 0, 0, 10, 1.42),
  ('pt-2', 't-champions', 'team-titans', 6, 4, 2, 0, 0, 8, 0.86),
  ('pt-3', 't-champions', 'team-strikers', 6, 4, 2, 0, 0, 8, 0.41),
  ('pt-4', 't-champions', 'team-dynamos', 6, 3, 3, 0, 0, 6, -0.12),
  ('pt-5', 't-champions', 'team-mavericks', 6, 2, 4, 0, 0, 4, -0.55),
  ('pt-6', 't-champions', 'team-blasters', 6, 0, 6, 0, 0, 0, -1.60);

INSERT OR IGNORE INTO match_periods (id, match_id, period_number, batting_team_id, bowling_team_id, runs, wickets, overs, status) VALUES
  ('period-live-1', 'm-live-1', 1, 'team-warriors', 'team-titans', 142, 3, '18.2', 'live');

INSERT OR IGNORE INTO match_events (id, match_id, period_id, event_type, payload, created_by) VALUES
  ('ev-1', 'm-live-1', 'period-live-1', 'ball', '{"over":"18.2","runs":1,"text":"Iyer to Nair, 1 run"}', 'u-admin'),
  ('ev-2', 'm-live-1', 'period-live-1', 'ball', '{"over":"18.1","runs":1,"text":"Iyer to Shah, 1 run"}', 'u-admin'),
  ('ev-3', 'm-live-1', 'period-live-1', 'ball', '{"over":"17.6","runs":4,"text":"Verma to Shah, FOUR"}', 'u-admin'),
  ('ev-4', 'm-live-1', 'period-live-1', 'ball', '{"over":"17.5","runs":6,"text":"Verma to Shah, SIX"}', 'u-admin'),
  ('ev-5', 'm-live-1', 'period-live-1', 'ball', '{"over":"17.4","runs":1,"text":"Verma to Nair, 1 run"}', 'u-admin'),
  ('ev-6', 'm-live-1', 'period-live-1', 'ball', '{"over":"17.3","runs":0,"text":"Verma to Nair, dot ball"}', 'u-admin');

INSERT OR IGNORE INTO scorecards (id, match_id, period_id, team_id, player_id, batting_runs, balls_faced, fours, sixes, bowling_overs, maidens, runs_conceded, wickets) VALUES
  ('sc-1', 'm-live-1', 'period-live-1', 'team-warriors', 'p-aarav', 58, 42, 6, 2, NULL, 0, 0, 0),
  ('sc-2', 'm-live-1', 'period-live-1', 'team-warriors', 'p-kabir', 34, 28, 3, 1, NULL, 0, 0, 0),
  ('sc-3', 'm-live-1', 'period-live-1', 'team-warriors', 'p-dhruv', 21, 18, 2, 0, NULL, 0, 0, 0),
  ('sc-4', 'm-live-1', 'period-live-1', 'team-warriors', 'p-vivaan', 14, 12, 1, 0, '4.0', 0, 35, 0),
  ('sc-5', 'm-live-1', 'period-live-1', 'team-titans', 'p-rohan', 0, 0, 0, 0, '4.0', 0, 28, 2),
  ('sc-6', 'm-live-1', 'period-live-1', 'team-titans', 'p-ishaan', 0, 0, 0, 0, '3.2', 0, 24, 1),
  ('sc-7', 'm-live-1', 'period-live-1', 'team-titans', 'p-arnav', 0, 0, 0, 0, '4.0', 0, 31, 0);

INSERT OR IGNORE INTO player_statistics (id, player_id, tournament_id, matches, runs, wickets, strike_rate, average) VALUES
  ('ps-1', 'p-aarav', 't-champions', 24, 812, 0, 142.6, 38.7),
  ('ps-2', 'p-rohan', 't-champions', 22, 560, 18, 128.4, 31.1),
  ('ps-3', 'p-kabir', 't-champions', 26, 774, 2, 136.1, 35.2),
  ('ps-4', 'p-ishaan', 't-champions', 20, 188, 24, 104.3, 12.4),
  ('ps-5', 'p-dhruv', 't-champions', 23, 498, 0, 121.8, 27.7),
  ('ps-6', 'p-aditya', 't-champions', 19, 621, 0, 138.9, 34.5),
  ('ps-7', 'p-vivaan', 't-champions', 21, 402, 16, 119.5, 25.1),
  ('ps-8', 'p-arnav', 't-champions', 18, 96, 21, 92.4, 8.7);

INSERT OR IGNORE INTO news (id, title, slug, category, excerpt, published_at, author_id) VALUES
  ('n1', 'Summer Cup 2025 registrations are now open', 'summer-cup-2025-registrations-open', 'Tournament', '16 teams. Three weeks of cricket. One champion. Register your squad before 05 June.', '2025-05-18T09:00:00Z', 'u-admin'),
  ('n2', 'Champions League crosses 1,000 live viewers', 'champions-league-1000-live-viewers', 'Live', 'Ball-by-ball scoring and real-time leaderboards are bringing more fans to every game.', '2025-05-14T12:00:00Z', 'u-admin'),
  ('n3', 'Bharat Army Cricket Club expands to 40 cities', 'bharat-army-expands-40-cities', 'Community', 'The club fan-first cricket network is now active in 40 cities across India.', '2025-05-09T10:00:00Z', 'u-admin'),
  ('n4', 'Domestic tour announced: Mumbai to Hyderabad', 'domestic-tour-mumbai-hyderabad', 'Tour', 'A six-match T20 trail across three cities is open for club and academy teams.', '2025-05-02T11:00:00Z', 'u-admin'),
  ('n5', 'New scoring standards for all ACTICOS events', 'new-scoring-standards', 'Announcement', 'Every match will use the updated event audit and score-correction workflow.', '2025-04-26T08:30:00Z', 'u-admin'),
  ('n6', 'Community Cup finale breaks participation records', 'community-cup-finale-records', 'Community', '24 teams, 36 matches and a packed final at the Hyderabad community ground.', '2025-04-21T17:00:00Z', 'u-admin');

INSERT OR IGNORE INTO audit_logs (id, user_id, action, entity_type, entity_id, details) VALUES
  ('audit-seed-1', 'u-admin', 'seed', 'system', NULL, '{"message":"Initial demo data loaded"}'),
  ('audit-seed-2', 'u-admin', 'create', 'tournament', 't-summer', '{"name":"Summer Cup 2025"}');
