import type { Pool } from "pg";

const roles: [string, string, string, string][] = [
  ["role-super-admin", "super_admin", "Super Admin", "Full platform access"],
  ["role-tournament-admin", "tournament_admin", "Tournament Admin", "Manage tournaments, teams, fixtures and venues"],
  ["role-scorer", "scorer", "Scorer", "Enter and update match scoring events"],
  ["role-team-manager", "team_manager", "Team Manager", "Manage team details and player rosters"],
  ["role-player", "player", "Player", "View profile, team, matches and statistics"],
  ["role-fan", "fan", "Fan", "Follow tournaments, matches and leaderboards"],
];

const users: [string, string, string, string, string | null][] = [
  [
    "u-admin",
    "Super Admin",
    "admin@seven295sports.com",
    "pbkdf2$100000$d2341c835badbf92d625449979e07ea3$9e8be492a494b4926e08f6bcbd9b84f3e873128515c7f984d753f81f8beb6d7f",
    "+91 98765 43210",
  ],
  [
    "u-manager",
    "Team Manager",
    "manager@seven295sports.com",
    "pbkdf2$100000$0084d7da5dde2edfa227f7b5acc448ab$5cc721f706173545bd95404b87be9d66f6836dd283e76042749117303f15b614",
    null,
  ],
  [
    "u-player",
    "Aarav Shah",
    "user@seven295sports.com",
    "pbkdf2$100000$bebd8faade77386d22a9f3dcbd1cbf05$ac65152bc4243aa65320af871e2ce86c08d1b2d7d6564002cbd0b3363ce69b49",
    null,
  ],
  [
    "u-fan",
    "Cricket Fan",
    "fan@seven295sports.com",
    "pbkdf2$100000$bebd8faade77386d22a9f3dcbd1cbf05$ac65152bc4243aa65320af871e2ce86c08d1b2d7d6564002cbd0b3363ce69b49",
    null,
  ],
];

const userRoles: [string, string][] = [
  ["u-admin", "role-super-admin"],
  ["u-manager", "role-team-manager"],
  ["u-player", "role-player"],
  ["u-player", "role-fan"],
  ["u-fan", "role-fan"],
];

const venues: [string, string, string, string, number][] = [
  ["venue-wankhede", "Wankhede Stadium", "Mumbai", "Churchgate, Mumbai", 33000],
  ["venue-chinnaswamy", "M. Chinnaswamy Stadium", "Bangalore", "MG Road, Bangalore", 40000],
  ["venue-dypatil", "DY Patil Stadium", "Mumbai", "Nerul, Navi Mumbai", 55000],
  ["venue-delhi", "Arun Jaitley Stadium", "Delhi", "Bahadur Shah Zafar Marg, Delhi", 41000],
  ["venue-pune", "MCA Stadium", "Pune", "Gahunje, Pune", 37000],
  ["venue-hyderabad", "Rajiv Gandhi Stadium", "Hyderabad", "Uppal, Hyderabad", 39000],
];

const news: [string, string, string, string, string, string][] = [
  ["n1", "Summer Cup 2025 registrations are now open", "summer-cup-2025-registrations-open", "Tournament", "16 teams. Three weeks of cricket. One champion. Register your squad before 05 June.", "2025-05-18T09:00:00Z"],
  ["n2", "Champions League crosses 1,000 live viewers", "champions-league-1000-live-viewers", "Live", "Ball-by-ball scoring and real-time leaderboards are bringing more fans to every game.", "2025-05-14T12:00:00Z"],
  ["n3", "Bharat Army Cricket Club expands to 40 cities", "bharat-army-expands-40-cities", "Community", "The club fan-first cricket network is now active in 40 cities across India.", "2025-05-09T10:00:00Z"],
  ["n4", "Domestic tour announced: Mumbai to Hyderabad", "domestic-tour-mumbai-hyderabad", "Tour", "A six-match T20 trail across three cities is open for club and academy teams.", "2025-05-02T11:00:00Z"],
  ["n5", "New scoring standards for all ACTICOS events", "new-scoring-standards", "Announcement", "Every match will use the updated event audit and score-correction workflow.", "2025-04-26T08:30:00Z"],
  ["n6", "Community Cup finale breaks participation records", "community-cup-finale-records", "Community", "24 teams, 36 matches and a packed final at the Hyderabad community ground.", "2025-04-21T17:00:00Z"],
];

export async function seedDatabase(pool: Pool, force = false): Promise<boolean> {
  if (!force) {
    const existing = await pool.query<{ total: string }>("SELECT COUNT(*)::text AS total FROM users");
    if (Number(existing.rows[0]?.total ?? 0) > 0) return false;
  }

  await pool.query(
    `INSERT INTO roles (id, key, name, description)
     SELECT * FROM UNNEST($1::text[], $2::text[], $3::text[], $4::text[])
     ON CONFLICT (id) DO NOTHING`,
    [roles.map((r) => r[0]), roles.map((r) => r[1]), roles.map((r) => r[2]), roles.map((r) => r[3])],
  );

  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, phone)
     SELECT * FROM UNNEST($1::text[], $2::text[], $3::text[], $4::text[], $5::text[])
     ON CONFLICT (id) DO NOTHING`,
    [users.map((r) => r[0]), users.map((r) => r[1]), users.map((r) => r[2]), users.map((r) => r[3]), users.map((r) => r[4])],
  );

  await pool.query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT * FROM UNNEST($1::text[], $2::text[])
     ON CONFLICT DO NOTHING`,
    [userRoles.map((r) => r[0]), userRoles.map((r) => r[1])],
  );

  await pool.query(
    `INSERT INTO organizations (id, name, slug, description)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO NOTHING`,
    ["org-seven295", "ACTICOS Sports and Events", "seven295-sports", "Cricket tournament management and live scoring"],
  );

  await pool.query(
    `INSERT INTO venues (id, name, city, address, capacity)
     SELECT * FROM UNNEST($1::text[], $2::text[], $3::text[], $4::text[], $5::int[])
     ON CONFLICT (id) DO NOTHING`,
    [venues.map((r) => r[0]), venues.map((r) => r[1]), venues.map((r) => r[2]), venues.map((r) => r[3]), venues.map((r) => r[4])],
  );

  await pool.query(
    `INSERT INTO news (id, title, slug, category, excerpt, published_at, author_id)
     SELECT * FROM UNNEST($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::text[])
     ON CONFLICT (id) DO NOTHING`,
    [
      news.map((r) => r[0]),
      news.map((r) => r[1]),
      news.map((r) => r[2]),
      news.map((r) => r[3]),
      news.map((r) => r[4]),
      news.map((r) => r[5]),
      news.map(() => "u-admin"),
    ],
  );

  await pool.query(
    `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, details)
     VALUES ($1, $2, $3, $4, NULL, $5)
     ON CONFLICT (id) DO NOTHING`,
    ["audit-seed-1", "u-admin", "seed", "system", '{"message":"Base accounts, roles and venues loaded"}'],
  );

  return true;
}
