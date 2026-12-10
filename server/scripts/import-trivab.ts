/**
 * One-off importer for the Trivab Corporate Cup Firebase export.
 *
 * Source: Datafrom new/out/trivab-corporate-cup (not committed)
 * Target: the app's Neon Postgres schema
 *
 * Usage (from server/):
 *   npx tsx scripts/import-trivab.ts --dry-run
 *   npx tsx scripts/import-trivab.ts --apply
 *
 * The import is one transaction and is safe to re-run: every insert uses
 * ON CONFLICT DO NOTHING and a marker is written to site_settings.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { PoolClient } from "pg";

import { serverConfig } from "../src/config.js";
import { createPool } from "../src/db/client.js";
import { hashPassword } from "../src/lib/password.js";
import { roleFromStyle } from "../src/lib/player-sync.js";
import { uniqueSlug } from "../src/lib/slug.js";

const DEFAULT_SOURCE = "C:/Users/Administrator/Desktop/jay/sevan295sports-main/Datafrom new/out/trivab-corporate-cup";
const TOURNAMENT_ID = "baplcorporate-north";
const TOURNAMENT_NAME = "BAPL Corporate Cup";
const TOURNAMENT_SLUG = "bapl-corporate-cup";
const IMPORT_MARKER = "trivab_import_completed";
const PLAYER_ROLE_ID = "role-player";
const ORGANIZATION_ID = "org-seven295";
const START_DATE = "2026-12-01";
const END_DATE = "2027-01-31";

type TournamentDoc = {
  _docId: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  teamCount: number;
};

type TeamDoc = {
  _docId: string;
  teamName: string;
  captainId: string;
  captainName: string;
  city: string | null;
  maxPlayers: number;
  tournamentId: string;
  logoURL: string | null;
  createdAt: string;
  updatedAt: string;
};

type PlayerDoc = {
  _docId: string;
  playerId: string;
  uid: string;
  fullName: string;
  playerInitials: string;
  email: string;
  mobile: string;
  dob: string;
  bloodGroup: string;
  emergencyContactName: string;
  emergencyContactMobile: string;
  instagramId: string;
  playingStyle: string;
  jerseyNumber: string;
  nameOnJersey: string;
  tshirtSize: string;
  trackPantSize: string;
  sleeveType: string;
  mcaPlayer: boolean;
  photoURL: string | null;
  createdAt: string;
};

type RegistrationDoc = {
  _docId: string;
  playerId: string;
  teamId: string;
  tournamentId: string;
  joinedAt: string;
};

type UserDoc = {
  _docId: string;
  uid: string;
  name: string;
  email: string;
  mobile: string | null;
  photoURL: string | null;
  createdAt: string;
  updatedAt: string;
};

type Credential = {
  fullName: string;
  email: string;
  tempPassword: string;
};

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const force = args.includes("--force");
const sourceIndex = args.indexOf("--source");
const source = sourceIndex >= 0 && args[sourceIndex + 1] ? args[sourceIndex + 1] : DEFAULT_SOURCE;

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(join(source, relativePath), "utf8")) as T;
}

function parseCsv(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < content.length; i += 1) {
    const char = content[i];
    if (quoted) {
      if (char === '"') {
        if (content[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim().length > 0));
}

function nil(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function fallbackPassword(fullName: string): string {
  const first = (fullName.trim().split(/\s+/)[0] ?? "").replace(/[^a-zA-Z]/g, "").toLowerCase();
  return first.length >= 3 ? `${first}123` : "player123";
}

function resizedImageUrl(url: string, width: number, height: number, fit: "fill" | "fit"): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  const transform = `w_${width},h_${height},c_${fit},b_white,q_72,f_jpg`;
  return url.replace("/upload/", `/upload/${transform}/`);
}

async function mapLimit<T, R>(items: T[], limit: number, mapper: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await mapper(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

async function downloadImage(url: string, width: number, height: number, fit: "fill" | "fit"): Promise<string> {
  const target = resizedImageUrl(url, width, height, fit);
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(target, { headers: { accept: "image/*" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.length < 100) throw new Error("empty image");
      return `data:image/jpeg;base64,${buffer.toString("base64")}`;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("image download failed");
}

function shortNameFor(teamName: string, used: Set<string>): string {
  const cleaned = teamName.replace(/[^A-Za-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const firstWord = (cleaned.split(" ")[0] ?? cleaned).replace(/[^A-Za-z0-9]/g, "");
  let base = firstWord.slice(0, 3).toUpperCase();
  if (base.length < 2) {
    base = cleaned.replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase();
  }
  if (base.length < 2) base = "TE";
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) {
    candidate = `${base.slice(0, 2)}${suffix}`.slice(0, 6);
    suffix += 1;
  }
  used.add(candidate);
  return candidate;
}

async function insertRows(
  client: PoolClient,
  sql: string,
  columns: string[],
  rows: unknown[][],
): Promise<void> {
  if (rows.length === 0) return;
  const casts = columns.map((column) => column.cast);
  const params: unknown[] = [];
  const arrays = columns.map((column) => rows.map((row) => row[column.index]));

  const placeholders = arrays.map((array, index) => {
    params.push(array);
    return `$${index + 1}::${casts[index]}[]`;
  });

  await client.query(
    `insert into ${sql} (${columns.map((column) => column.name).join(", ")})
     select * from unnest(${placeholders.join(", ")})
     on conflict do nothing`,
    params,
  );
}

type Column = { name: string; cast: string; index: number };

function columns(...spec: [string, string][]): Column[] {
  return spec.map(([name, cast], index) => ({ name, cast, index }));
}

async function main() {
  console.log(`[import] source: ${source}`);
  console.log(`[import] mode: ${apply ? "APPLY" : "DRY RUN"}`);

  const tournament = readJson<TournamentDoc>("firestore/tournament.json");
  const teams = readJson<TeamDoc[]>("firestore/teams.json");
  const players = readJson<PlayerDoc[]>("firestore/players.json");
  const registrations = readJson<RegistrationDoc[]>("firestore/registrations.json");
  const users = readJson<UserDoc[]>("firestore/users.json");
  const credentialRows = parseCsv(readFileSync(join(source, "csv/credentials.csv"), "utf8"));
  const credentialHeader = credentialRows.shift() ?? [];
  const credentialIndex = {
    fullName: credentialHeader.indexOf("full_name"),
    email: credentialHeader.indexOf("email"),
    tempPassword: credentialHeader.indexOf("temp_password"),
  };
  if (credentialIndex.email < 0 || credentialIndex.tempPassword < 0) {
    throw new Error("credentials.csv is missing email/temp_password columns");
  }
  const credentials = new Map<string, Credential>();
  for (const row of credentialRows) {
    const email = (row[credentialIndex.email] ?? "").trim().toLowerCase();
    if (!email) continue;
    credentials.set(email, {
      fullName: (row[credentialIndex.fullName] ?? "").trim(),
      email,
      tempPassword: (row[credentialIndex.tempPassword] ?? "").trim(),
    });
  }

  // ---- validation --------------------------------------------------------
  const errors: string[] = [];
  if (tournament._docId !== TOURNAMENT_ID) errors.push(`unexpected tournament id: ${tournament._docId}`);
  if (teams.length !== 8) errors.push(`expected 8 teams, got ${teams.length}`);
  if (players.length !== 175) errors.push(`expected 175 players, got ${players.length}`);
  if (registrations.length !== 175) errors.push(`expected 175 registrations, got ${registrations.length}`);
  if (users.length !== 175) errors.push(`expected 175 users, got ${users.length}`);

  const teamIds = new Set(teams.map((team) => team._docId));
  const playerIds = new Set(players.map((player) => player.playerId));
  for (const registration of registrations) {
    if (!teamIds.has(registration.teamId)) errors.push(`registration ${registration._docId} has unknown team`);
    if (!playerIds.has(registration.playerId)) errors.push(`registration ${registration._docId} has unknown player`);
  }
  for (const player of players) {
    const cred = credentials.get(player.email.trim().toLowerCase());
    if (!cred) errors.push(`no temp password for ${player.email}`);
  }
  if (errors.length > 0) {
    console.error("[import] validation failed:");
    for (const error of errors.slice(0, 20)) console.error(` - ${error}`);
    process.exitCode = 1;
    return;
  }

  const rosterCounts = new Map<string, number>();
  for (const registration of registrations) {
    rosterCounts.set(registration.teamId, (rosterCounts.get(registration.teamId) ?? 0) + 1);
  }

  console.log(
    `[import] validated: 1 tournament, ${teams.length} teams, ${players.length} players, ${registrations.length} roster links, ${credentials.size} credentials`,
  );
  for (const team of teams) {
    console.log(`  - ${team.teamName.trim()}: ${rosterCounts.get(team._docId) ?? 0} players`);
  }

  const samplePlayer = players.find((player) => player.photoURL)?.photoURL;
  const sampleLogo = teams.find((team) => team.logoURL)?.logoURL;
  for (const [label, url, width, fit] of [
    ["player photo", samplePlayer, 256, "fill"],
    ["team logo", sampleLogo, 192, "fit"],
  ] as const) {
    if (!url) continue;
    const data = await downloadImage(url, width, width, fit);
    console.log(`[import] sample ${label}: ${(data.length / 1024).toFixed(1)} KB`);
  }

  const pool = createPool(serverConfig.databaseUrlUnpooled);
  const client = await pool.connect();
  try {
    const marker = await client
      .query("select value from site_settings where key = $1", [IMPORT_MARKER])
      .then((result) => result.rows[0] as { value: string } | undefined);
    if (marker && !force) {
      console.log(`[import] already applied at ${marker.value}; nothing to do. Use --force to run again.`);
      return;
    }
    if (!apply) {
      console.log("[import] dry run complete. Re-run with --apply to write to Neon.");
      return;
    }

    // ---- images ----------------------------------------------------------
    console.log("[import] downloading and resizing images…");
    const imageCache = new Map<string, string | null>();
    const photoUrls = [...new Set(players.map((player) => player.photoURL).filter((url): url is string => Boolean(url)))];
    const logoUrls = [...new Set(teams.map((team) => team.logoURL).filter((url): url is string => Boolean(url)))];
    let imageFailures = 0;

    await mapLimit(photoUrls, 6, async (url, index) => {
      try {
        imageCache.set(url, await downloadImage(url, 256, 256, "fill"));
      } catch (error) {
        imageFailures += 1;
        imageCache.set(url, null);
        console.warn(`[import] player photo failed (${index + 1}/${photoUrls.length}): ${(error as Error).message}`);
      }
    });
    await mapLimit(logoUrls, 4, async (url, index) => {
      try {
        imageCache.set(url, await downloadImage(url, 192, 192, "fit"));
      } catch (error) {
        imageFailures += 1;
        imageCache.set(url, null);
        console.warn(`[import] team logo failed (${index + 1}/${logoUrls.length}): ${(error as Error).message}`);
      }
    });
    console.log(
      `[import] images ready: ${imageCache.size - imageFailures}/${imageCache.size} downloaded${
        imageFailures ? `, ${imageFailures} failed` : ""
      }`,
    );

    console.log("[import] hashing temp passwords…");
    const passwordHashes = new Map<string, string>();
    await mapLimit(users, 4, async (user) => {
      const credential = credentials.get(user.email.trim().toLowerCase());
      const password = credential?.tempPassword || fallbackPassword(user.name);
      passwordHashes.set(user.uid, await hashPassword(password));
    });

    console.log("[import] writing to Neon…");
    await client.query("begin");
    try {
      const now = new Date().toISOString();

      await client.query(
        `insert into tournaments (
           id, organization_id, name, slug, sport, format, status, start_date, end_date,
           registration_open, registration_close, venue_id, description, prize_pool, max_teams,
           tournament_type, league_id, category, image_url, duration_label, ball_type,
           overs_per_match, max_matches_per_team, allow_repeated_opponents, ground_name,
           created_by, created_at, updated_at
         ) values (
           $1,$2,$3,$4,'cricket','T20','upcoming',$5,$6,
           null,null,null,$7,null,8,
           $8,null,'corporate',null,$9,'Tennis Ball',
           20,0,false,null,
           'u-admin',$10,$11
         )
         on conflict (id) do nothing`,
        [
          TOURNAMENT_ID,
          ORGANIZATION_ID,
          TOURNAMENT_NAME,
          TOURNAMENT_SLUG,
          START_DATE,
          END_DATE,
          nil(tournament.description),
          "BAPL Corporate Cup – North Mumbai",
          "Dec 2026 – Jan 2027",
          tournament.createdAt,
          now,
        ],
      );

      // Resolve existing accounts by email so we never duplicate a login.
      const existingUsers = await client.query(
        "select id, lower(email) as email from users where lower(email) = any($1::text[])",
        [users.map((user) => user.email.trim().toLowerCase())],
      );
      const emailToId = new Map<string, string>(
        (existingUsers.rows as { id: string; email: string }[]).map((row) => [row.email, row.id]),
      );
      const userIdByUid = new Map<string, string>();
      for (const user of users) {
        userIdByUid.set(user.uid, emailToId.get(user.email.trim().toLowerCase()) ?? user.uid);
      }

      const playerByUid = new Map(players.map((player) => [player.uid, player]));
      const avatarFor = (user: UserDoc) => {
        const userPhoto = user.photoURL;
        if (userPhoto) return imageCache.get(userPhoto) ?? null;
        const playerPhoto = playerByUid.get(user.uid)?.photoURL;
        return playerPhoto ? imageCache.get(playerPhoto) ?? null : null;
      };

      const usersToInsert = users.filter((user) => !emailToId.has(user.email.trim().toLowerCase()));
      await insertRows(
        client,
        "users",
        columns(
          ["id", "text"],
          ["name", "text"],
          ["email", "text"],
          ["password_hash", "text"],
          ["phone", "text"],
          ["avatar_url", "text"],
          ["is_active", "boolean"],
          ["created_at", "text"],
          ["updated_at", "text"],
        ),
        usersToInsert.map((user) => [
          user.uid,
          user.name.trim(),
          user.email.trim().toLowerCase(),
          passwordHashes.get(user.uid) ?? "",
          nil(user.mobile),
          avatarFor(user),
          true,
          user.createdAt,
          user.updatedAt ?? now,
        ]),
      );
      console.log(`[import] users: ${usersToInsert.length} new, ${users.length - usersToInsert.length} reused`);

      await insertRows(
        client,
        "user_roles",
        columns(["user_id", "text"], ["role_id", "text"]),
        [...new Set(users.map((user) => userIdByUid.get(user.uid)!))].map((userId) => [userId, PLAYER_ROLE_ID]),
      );

      await insertRows(
        client,
        "player_profiles",
        columns(
          ["user_id", "text"],
          ["player_initials", "text"],
          ["date_of_birth", "text"],
          ["blood_group", "text"],
          ["instagram", "text"],
          ["emergency_contact_name", "text"],
          ["emergency_contact_number", "text"],
          ["playing_style", "text"],
          ["jersey_number", "text"],
          ["jersey_name", "text"],
          ["sleeve_type", "text"],
          ["tshirt_size", "text"],
          ["track_pant_size", "text"],
          ["profile_edit_used", "boolean"],
          ["profile_completed_at", "text"],
          ["updated_at", "text"],
        ),
        players.map((player) => [
          userIdByUid.get(player.uid)!,
          nil(player.playerInitials),
          nil(player.dob),
          nil(player.bloodGroup),
          nil(player.instagramId),
          nil(player.emergencyContactName),
          nil(player.emergencyContactMobile),
          nil(player.playingStyle),
          nil(player.jerseyNumber),
          nil(player.nameOnJersey),
          nil(player.sleeveType),
          nil(player.tshirtSize),
          nil(player.trackPantSize),
          false,
          now,
          now,
        ]),
      );

      await insertRows(
        client,
        "players",
        columns(
          ["id", "text"],
          ["user_id", "text"],
          ["name", "text"],
          ["role", "text"],
          ["batting_style", "text"],
          ["bowling_style", "text"],
          ["date_of_birth", "text"],
          ["email", "text"],
          ["phone", "text"],
          ["blood_group", "text"],
          ["instagram", "text"],
          ["jersey_number", "text"],
          ["jersey_name", "text"],
          ["sleeve_type", "text"],
          ["tshirt_size", "text"],
          ["track_pant_size", "text"],
          ["emergency_contact_name", "text"],
          ["emergency_contact_number", "text"],
          ["mca_registered", "boolean"],
          ["photo_url", "text"],
          ["created_at", "text"],
        ),
        players.map((player) => [
          player.playerId,
          userIdByUid.get(player.uid)!,
          player.fullName.trim(),
          roleFromStyle(player.playingStyle) ?? "batter",
          null,
          null,
          nil(player.dob),
          player.email.trim().toLowerCase(),
          nil(player.mobile),
          nil(player.bloodGroup),
          nil(player.instagramId),
          nil(player.jerseyNumber),
          nil(player.nameOnJersey),
          nil(player.sleeveType),
          nil(player.tshirtSize),
          nil(player.trackPantSize),
          nil(player.emergencyContactName),
          nil(player.emergencyContactMobile),
          Boolean(player.mcaPlayer),
          player.photoURL ? imageCache.get(player.photoURL) ?? null : null,
          player.createdAt,
        ]),
      );
      console.log("[import] player profiles + players written");

      const usedShortNames = new Set<string>();
      await insertRows(
        client,
        "teams",
        columns(
          ["id", "text"],
          ["organization_id", "text"],
          ["name", "text"],
          ["short_name", "text"],
          ["slug", "text"],
          ["city", "text"],
          ["captain_name", "text"],
          ["logo_url", "text"],
          ["tournament_id", "text"],
          ["max_players", "integer"],
          ["wins", "integer"],
          ["losses", "integer"],
          ["created_at", "text"],
        ),
        teams.map((team) => {
          const name = team.teamName.trim();
          return [
            team._docId,
            ORGANIZATION_ID,
            name,
            shortNameFor(name, usedShortNames),
            uniqueSlug(name),
            nil(team.city) ?? "Mumbai",
            nil(team.captainName),
            team.logoURL ? imageCache.get(team.logoURL) ?? null : null,
            TOURNAMENT_ID,
            Math.max(40, team.maxPlayers ?? 0),
            0,
            0,
            team.createdAt,
          ];
        }),
      );
      console.log(`[import] teams: ${teams.length}`);

      await insertRows(
        client,
        "team_players",
        columns(
          ["team_id", "text"],
          ["player_id", "text"],
          ["joined_at", "text"],
          ["is_active", "boolean"],
        ),
        registrations.map((registration) => [registration.teamId, registration.playerId, registration.joinedAt, true]),
      );

      await insertRows(
        client,
        "tournament_teams",
        columns(["tournament_id", "text"], ["team_id", "text"], ["status", "text"], ["created_at", "text"]),
        teams.map((team) => [TOURNAMENT_ID, team._docId, "registered", team.createdAt]),
      );
      console.log(`[import] roster links: ${registrations.length}; tournament teams: ${teams.length}`);

      await client.query(
        `insert into site_settings (key, value, updated_at)
         values ($1, $2, $3)
         on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at`,
        [IMPORT_MARKER, now, now],
      );

      await client.query("commit");
      console.log("[import] committed successfully.");
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("[import] failed:", error);
  process.exitCode = 1;
});
