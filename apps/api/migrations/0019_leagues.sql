CREATE TABLE IF NOT EXISTS leagues (
  id TEXT PRIMARY KEY NOT NULL,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  full_name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  logo_url TEXT,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_leagues_category ON leagues (category);
CREATE INDEX IF NOT EXISTS idx_leagues_order ON leagues (display_order);

INSERT OR IGNORE INTO leagues (id, code, name, full_name, slug, category, logo_url, description, display_order) VALUES
  ('league-icl', 'ICL', 'Inter Corporate League', 'ICL — Inter Corporate League', 'icl', 'corporate', '/images/tournaments/corporatetournaments/InterCorporateLegue.jpeg', 'Corporate cricket league for companies, professional teams and workplace squads.', 1),
  ('league-icl-express', 'ICL Express', 'Inter Corporate League Xpress', 'ICL Express — Inter Corporate League Xpress', 'icl-express', 'corporate', '/images/tournaments/corporatetournaments/theCorporateLegueXpress.jpeg', 'Fast-format corporate cricket league designed for high-energy company matchdays.', 2),
  ('league-scl', 'SCL', 'Society Champions League', 'SCL — Society Champions League', 'scl', 'open', '/images/tournaments/opentournaments/SocietyChamptionsLeague.jpeg', 'Community cricket league bringing together societies, neighbourhoods and local clubs.', 3),
  ('league-tcl', 'TCL', 'The Champions League', 'TCL — The Champions League', 'tcl', 'open', '/images/tournaments/opentournaments/thechampionslegue.jpeg', 'Competitive open cricket league for clubs, academies and strong local sides.', 4),
  ('league-tcl-express', 'TCL Xpress', 'The Champions League Xpress', 'TCL Xpress — The Champions League Xpress', 'tcl-xpress', 'open', '/images/tournaments/opentournaments/thechampionsLegueExpress.jpeg', 'Short-format open league built for fast fixtures and high-scoring cricket.', 5),
  ('league-tdl', 'TDL', 'The Dads League', 'TDL — The Dads League', 'tdl', 'open', '/images/tournaments/opentournaments/ThedadsLeague.jpeg', 'Weekend cricket league for passionate players, parents and community teams.', 6),
  ('league-tml', 'TML', 'The Morning League', 'TML — The Morning League', 'tml', 'open', '/images/tournaments/opentournaments/theMorningLeague.jpeg', 'Morning cricket league for early games, fresh starts and consistent fixtures.', 7),
  ('league-tnl', 'TNL', 'The Night League', 'TNL — The Night League', 'tnl', 'open', '/images/tournaments/opentournaments/theNightLeague.jpeg', 'Floodlit night cricket league with premium match-day atmosphere.', 8);
