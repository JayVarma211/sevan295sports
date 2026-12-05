import { zValidator } from "@hono/zod-validator";
import { and, eq, like } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { playerProfiles, players, teamPlayers, teams, users } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { playerRecentMatches, playerStatsRows, playerTournamentStats } from "../lib/player-stats.js";
import { missingProfileFields } from "../lib/profile-status.js";
import { styleFromRole, syncLinkedProfile, syncLinkedUser } from "../lib/player-sync.js";
import { playerCreateSchema, playerUpdateSchema } from "../lib/schemas.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const playerRoutes = new Hono<AppEnv>();

const MANAGE_ROLES = ["super_admin", "tournament_admin", "team_manager"] as const;

playerRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const q = c.req.query("q");
  const teamId = c.req.query("teamId");

  const conditions = [];
  if (q) conditions.push(like(players.name, `%${q}%`));

  const rows = await db
    .select()
    .from(players)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(players.name)
    .execute();

  const links = await db
    .select({ playerId: teamPlayers.playerId, teamId: teams.id, teamName: teams.name })
    .from(teamPlayers)
    .innerJoin(teams, eq(teamPlayers.teamId, teams.id))
    .where(eq(teamPlayers.isActive, true))
    .execute();

  const teamMap = new Map(links.map((link) => [link.playerId, link]));
  const data = rows.map((player) => {
    const link = teamMap.get(player.id);
    return { ...player, teamId: link?.teamId ?? null, teamName: link?.teamName ?? null };
  });

  return c.json({ success: true, data: teamId ? data.filter((player) => player.teamId === teamId) : data });
});

playerRoutes.get("/stats", async (c) => {
  const rows = await playerStatsRows(c.env.DB, {
    tournamentId: c.req.query("tournamentId"),
    teamId: c.req.query("teamId"),
    role: c.req.query("role"),
    query: c.req.query("q"),
    sort: c.req.query("sort"),
    limit: Number(c.req.query("limit") ?? 100),
  });
  return c.json({ success: true, data: rows });
});

playerRoutes.get("/me/stats", requireAuth, async (c) => {
  const db = createDb(c.env.DB);
  const player = await db
    .select({ id: players.id })
    .from(players)
    .where(eq(players.userId, c.get("user").id))
    .limit(1).then((rows) => rows[0]);

  if (!player) {
    return c.json({ success: false, error: { message: "No player profile linked to this account" } }, 404);
  }

  const rows = await playerStatsRows(c.env.DB, { playerId: player.id, limit: 1 });
  if (rows.length === 0) {
    return c.json({ success: false, error: { message: "Player stats not found" } }, 404);
  }

  const [tournamentStats, recentMatches] = await Promise.all([
    playerTournamentStats(c.env.DB, player.id),
    playerRecentMatches(c.env.DB, player.id),
  ]);

  return c.json({
    success: true,
    data: {
      player: rows[0],
      tournamentStats,
      recentMatches,
    },
  });
});

playerRoutes.get("/:id/stats", async (c) => {
  const id = c.req.param("id");
  const tournamentId = c.req.query("tournamentId");
  const rows = await playerStatsRows(c.env.DB, { playerId: id, tournamentId, limit: 1 });

  if (rows.length === 0) {
    return c.json({ success: false, error: { message: "Player stats not found" } }, 404);
  }

  const [tournamentStats, recentMatches] = await Promise.all([
    playerTournamentStats(c.env.DB, id, tournamentId),
    playerRecentMatches(c.env.DB, id, tournamentId),
  ]);

  return c.json({
    success: true,
    data: {
      player: rows[0],
      tournamentStats,
      recentMatches,
    },
  });
});

playerRoutes.get("/:id", async (c) => {
  const db = createDb(c.env.DB);
  const row = await db.select().from(players).where(eq(players.id, c.req.param("id"))).limit(1).then((rows) => rows[0]);

  if (!row) {
    return c.json({ success: false, error: { message: "Player not found" } }, 404);
  }

  return c.json({ success: true, data: row });
});

playerRoutes.post(
  "/",
  requireAuth,
  requireRoles(...MANAGE_ROLES),
  zValidator("json", playerCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const user = c.get("user");
    const id = crypto.randomUUID();

    const created = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [player] = await t
        .insert(players)
        .values({
          id,
          userId: payload.userId ?? null,
          name: payload.name,
          role: payload.role,
          battingStyle: payload.battingStyle ?? null,
          bowlingStyle: payload.bowlingStyle ?? null,
          dateOfBirth: payload.dateOfBirth ?? null,
          email: payload.email ?? null,
          phone: payload.phone ?? null,
          bloodGroup: payload.bloodGroup ?? null,
          instagram: payload.instagram ?? null,
          jerseyNumber: payload.jerseyNumber ?? null,
          jerseyName: payload.jerseyName ?? null,
          sleeveType: payload.sleeveType ?? null,
          tshirtSize: payload.tshirtSize ?? null,
          trackPantSize: payload.trackPantSize ?? null,
          emergencyContactName: payload.emergencyContactName ?? null,
          emergencyContactNumber: payload.emergencyContactNumber ?? null,
          mcaRegistered: payload.mcaRegistered,
          photoUrl: payload.photoUrl ?? null,
        })
        .returning();

      if (payload.teamId) {
        await t.insert(teamPlayers).values({ teamId: payload.teamId, playerId: id });
      }

      if (player.userId) {
        await syncLinkedUser(t, player.userId, {
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          avatarUrl: payload.photoUrl,
        });
        await syncLinkedProfile(t, player.userId, {
          dateOfBirth: payload.dateOfBirth,
          bloodGroup: payload.bloodGroup,
          instagram: payload.instagram,
          emergencyContactName: payload.emergencyContactName,
          emergencyContactNumber: payload.emergencyContactNumber,
          playingStyle: styleFromRole(payload.role),
          jerseyNumber: payload.jerseyNumber,
          jerseyName: payload.jerseyName,
          sleeveType: payload.sleeveType,
          tshirtSize: payload.tshirtSize,
          trackPantSize: payload.trackPantSize,
        });
      }

      await logAudit(t, user.id, "create", "player", id, { name: payload.name, teamId: payload.teamId });
      return player;
    });
    return c.json({ success: true, data: created }, 201);
  },
);

playerRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...MANAGE_ROLES),
  zValidator("json", playerUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const existing = await db.select().from(players).where(eq(players.id, id)).limit(1).then((rows) => rows[0]);
    if (!existing) {
      return c.json({ success: false, error: { message: "Player not found" } }, 404);
    }
    if (payload.email && existing.userId) {
      const conflict = await db.select({ id: users.id }).from(users).where(eq(users.email, payload.email.toLowerCase())).limit(1).then((rows) => rows[0]);
      if (conflict && conflict.id !== existing.userId) {
        return c.json({ success: false, error: { message: "That email is already in use" } }, 409);
      }
    }

    if (payload.teamId && existing.userId) {
      const currentTeam = await db.select({ teamId: teamPlayers.teamId }).from(teamPlayers).where(eq(teamPlayers.playerId, id)).limit(1).then((rows) => rows[0]);
      if (payload.teamId !== currentTeam?.teamId) {
        const linkedUser = await db
          .select({ name: users.name, email: users.email, phone: users.phone, avatarUrl: users.avatarUrl })
          .from(users)
          .where(eq(users.id, existing.userId))
          .limit(1).then((rows) => rows[0]);
        const linkedProfile = await db.select().from(playerProfiles).where(eq(playerProfiles.userId, existing.userId)).limit(1).then((rows) => rows[0]);
        const missing = missingProfileFields(linkedUser, linkedProfile);
        if (missing.length > 0) {
          return c.json(
            {
              success: false,
              error: {
                message: "Complete profile is required before assigning this player to a team.",
                missingFields: missing,
              },
            },
            400,
          );
        }
      }
    }

    const values: Partial<typeof players.$inferInsert> = {};
    if (payload.name !== undefined) values.name = payload.name;
    if (payload.role !== undefined) values.role = payload.role;
    if (payload.battingStyle !== undefined) values.battingStyle = payload.battingStyle;
    if (payload.bowlingStyle !== undefined) values.bowlingStyle = payload.bowlingStyle;
    if (payload.dateOfBirth !== undefined) values.dateOfBirth = payload.dateOfBirth;
    if (payload.email !== undefined) values.email = payload.email;
    if (payload.phone !== undefined) values.phone = payload.phone;
    if (payload.bloodGroup !== undefined) values.bloodGroup = payload.bloodGroup;
    if (payload.instagram !== undefined) values.instagram = payload.instagram;
    if (payload.jerseyNumber !== undefined) values.jerseyNumber = payload.jerseyNumber;
    if (payload.jerseyName !== undefined) values.jerseyName = payload.jerseyName;
    if (payload.sleeveType !== undefined) values.sleeveType = payload.sleeveType;
    if (payload.tshirtSize !== undefined) values.tshirtSize = payload.tshirtSize;
    if (payload.trackPantSize !== undefined) values.trackPantSize = payload.trackPantSize;
    if (payload.emergencyContactName !== undefined) values.emergencyContactName = payload.emergencyContactName;
    if (payload.emergencyContactNumber !== undefined) values.emergencyContactNumber = payload.emergencyContactNumber;
    if (payload.mcaRegistered !== undefined) values.mcaRegistered = payload.mcaRegistered;
    if (payload.photoUrl !== undefined) values.photoUrl = payload.photoUrl;

    const updated = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      let current = existing;
      if (Object.keys(values).length > 0) {
        const [row] = await t.update(players).set(values).where(eq(players.id, id)).returning();
        if (!row) return null;
        current = row;
      }

      if (payload.teamId !== undefined) {
        await t.delete(teamPlayers).where(eq(teamPlayers.playerId, id));
        if (payload.teamId) {
          await t.insert(teamPlayers).values({ teamId: payload.teamId, playerId: id });
        }
      }

      if (current.userId) {
        await syncLinkedUser(t, current.userId, {
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          avatarUrl: payload.photoUrl,
        });
        await syncLinkedProfile(t, current.userId, {
          dateOfBirth: payload.dateOfBirth,
          bloodGroup: payload.bloodGroup,
          instagram: payload.instagram,
          emergencyContactName: payload.emergencyContactName,
          emergencyContactNumber: payload.emergencyContactNumber,
          playingStyle: payload.role !== undefined ? styleFromRole(payload.role) : undefined,
          jerseyNumber: payload.jerseyNumber,
          jerseyName: payload.jerseyName,
          sleeveType: payload.sleeveType,
          tshirtSize: payload.tshirtSize,
          trackPantSize: payload.trackPantSize,
        });
      }

      await logAudit(t, c.get("user").id, "update", "player", id, payload);
      return current;
    });

    if (!updated) {
      return c.json({ success: false, error: { message: "Player not found" } }, 404);
    }

    return c.json({ success: true, data: updated });
  },
);

playerRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const [deleted] = await db.delete(players).where(eq(players.id, id)).returning({ id: players.id });
  if (!deleted) {
    return c.json({ success: false, error: { message: "Player not found" } }, 404);
  }

  await logAudit(db, c.get("user").id, "delete", "player", id);
  return c.json({ success: true, data: deleted });
});
