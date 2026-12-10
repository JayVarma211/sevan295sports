import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, getTableColumns, inArray, isNull, like, or, sql } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import {
  organizations,
  playerProfiles,
  players,
  teamBlackoutDates,
  teamJoinRequests,
  teamPlayers,
  teams,
  tournamentTeams,
  tournaments,
  users,
} from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { todayKey } from "../lib/blackout.js";
import {
  blackoutDateBulkCreateSchema,
  blackoutDateCreateSchema,
  teamCreateSchema,
  teamJoinRequestSchema,
  teamJoinRequestStatusSchema,
  teamUpdateSchema,
} from "../lib/schemas.js";
import { missingProfileFields } from "../lib/profile-status.js";
import { uniqueSlug } from "../lib/slug.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const teamRoutes = new Hono<AppEnv>();

const MANAGE_ROLES = ["super_admin", "tournament_admin", "team_manager"] as const;

function isAdmin(user: { roles: string[] }): boolean {
  return user.roles.some((role) => (ADMIN_ROLES as readonly string[]).includes(role));
}

function isTeamCaptain(team: { captainName: string | null }, user: { name: string }): boolean {
  return Boolean(
    team.captainName && team.captainName.trim().toLowerCase() === user.name.trim().toLowerCase(),
  );
}

teamRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const city = c.req.query("city");
  const q = c.req.query("q");

  const conditions = [];
  if (city) conditions.push(eq(teams.city, city));
  if (q) conditions.push(or(like(teams.name, `%${q}%`), like(teams.shortName, `%${q}%`)));

  const rows = await db
    .select({
      ...getTableColumns(teams),
      organizationName: organizations.name,
      tournamentName: tournaments.name,
    })
    .from(teams)
    .leftJoin(organizations, eq(teams.organizationId, organizations.id))
    .leftJoin(tournaments, eq(teams.tournamentId, tournaments.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(teams.createdAt))
    .execute();

  return c.json({ success: true, data: rows });
});

teamRoutes.get("/join-requests/mine", requireAuth, async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      id: teamJoinRequests.id,
      teamId: teamJoinRequests.teamId,
      status: teamJoinRequests.status,
      message: teamJoinRequests.message,
      requestedAt: teamJoinRequests.requestedAt,
    })
    .from(teamJoinRequests)
    .where(and(eq(teamJoinRequests.userId, c.get("user").id), eq(teamJoinRequests.status, "pending")))
    .execute();
  return c.json({ success: true, data: rows });
});

teamRoutes.get("/join-requests", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      id: teamJoinRequests.id,
      teamId: teamJoinRequests.teamId,
      teamName: teams.name,
      userId: teamJoinRequests.userId,
      playerId: teamJoinRequests.playerId,
      playerName: players.name,
      playerEmail: players.email,
      userEmail: users.email,
      message: teamJoinRequests.message,
      status: teamJoinRequests.status,
      adminNote: teamJoinRequests.adminNote,
      requestedAt: teamJoinRequests.requestedAt,
    })
    .from(teamJoinRequests)
    .innerJoin(teams, eq(teamJoinRequests.teamId, teams.id))
    .innerJoin(players, eq(teamJoinRequests.playerId, players.id))
    .innerJoin(users, eq(teamJoinRequests.userId, users.id))
    .where(eq(teamJoinRequests.status, "pending"))
    .orderBy(desc(teamJoinRequests.requestedAt))
    .execute();
  return c.json({ success: true, data: rows });
});

teamRoutes.get("/blackout-dates", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      id: teamBlackoutDates.id,
      teamId: teamBlackoutDates.teamId,
      teamName: teams.name,
      tournamentId: teamBlackoutDates.tournamentId,
      tournamentName: tournaments.name,
      date: teamBlackoutDates.date,
      reason: teamBlackoutDates.reason,
      createdAt: teamBlackoutDates.createdAt,
    })
    .from(teamBlackoutDates)
    .innerJoin(teams, eq(teamBlackoutDates.teamId, teams.id))
    .leftJoin(tournaments, eq(teamBlackoutDates.tournamentId, tournaments.id))
    .orderBy(teamBlackoutDates.date, teams.name)
    .execute();
  return c.json({ success: true, data: rows });
});

teamRoutes.get("/:id/blackout-dates", requireAuth, async (c) => {
  const teamId = c.req.param("id");
  const user = c.get("user");
  const db = createDb(c.env.DB);

  const team = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1).then((rows) => rows[0]);
  if (!team) {
    return c.json({ success: false, error: { message: "Team not found" } }, 404);
  }
  if (!isAdmin(user) && !isTeamCaptain(team, user)) {
    return c.json({ success: false, error: { message: "Only the team captain can view blackout dates" } }, 403);
  }

  const rows = await db
    .select({
      id: teamBlackoutDates.id,
      teamId: teamBlackoutDates.teamId,
      teamName: teams.name,
      tournamentId: teamBlackoutDates.tournamentId,
      tournamentName: tournaments.name,
      date: teamBlackoutDates.date,
      reason: teamBlackoutDates.reason,
      createdAt: teamBlackoutDates.createdAt,
    })
    .from(teamBlackoutDates)
    .innerJoin(teams, eq(teamBlackoutDates.teamId, teams.id))
    .leftJoin(tournaments, eq(teamBlackoutDates.tournamentId, tournaments.id))
    .where(eq(teamBlackoutDates.teamId, teamId))
    .orderBy(teamBlackoutDates.date)
    .execute();
  return c.json({ success: true, data: rows });
});

teamRoutes.post(
  "/:id/blackout-dates",
  requireAuth,
  zValidator("json", blackoutDateCreateSchema),
  async (c) => {
    const teamId = c.req.param("id");
    const user = c.get("user");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const team = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1).then((rows) => rows[0]);
    if (!team) {
      return c.json({ success: false, error: { message: "Team not found" } }, 404);
    }
    if (!isAdmin(user) && !isTeamCaptain(team, user)) {
      return c.json({ success: false, error: { message: "Only the team captain can add blackout dates" } }, 403);
    }
    if (!isAdmin(user) && payload.date < todayKey()) {
      return c.json({ success: false, error: { message: "Blackout dates must be today or later" } }, 400);
    }

    // Captains always create team-wide blackouts. Admins may scope a blackout
    // to a specific tournament.
    const tournamentId = isAdmin(user) ? payload.tournamentId ?? null : null;
    let tournamentName: string | null = null;
    if (tournamentId) {
      const tournament = await db
        .select({ id: tournaments.id, name: tournaments.name })
        .from(tournaments)
        .where(eq(tournaments.id, tournamentId))
        .limit(1)
        .then((rows) => rows[0]);
      if (!tournament) {
        return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
      }
      tournamentName = tournament.name;
    }

    const existing = await db
      .select({ id: teamBlackoutDates.id })
      .from(teamBlackoutDates)
      .where(
        and(
          eq(teamBlackoutDates.teamId, teamId),
          eq(teamBlackoutDates.date, payload.date),
          tournamentId
            ? eq(teamBlackoutDates.tournamentId, tournamentId)
            : isNull(teamBlackoutDates.tournamentId),
        ),
      )
      .limit(1)
      .then((rows) => rows[0]);
    if (existing) {
      return c.json({ success: false, error: { message: "This date is already marked as a blackout date" } }, 409);
    }

    const id = crypto.randomUUID();
    const created = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [row] = await t
        .insert(teamBlackoutDates)
        .values({
          id,
          teamId,
          tournamentId,
          date: payload.date,
          reason: payload.reason?.trim() || null,
          createdBy: user.id,
        })
        .returning();

      await logAudit(t, user.id, "create", "team_blackout_date", id, {
        teamId,
        tournamentId,
        date: payload.date,
      });
      return row;
    });

    return c.json({ success: true, data: { ...created, teamName: team.name, tournamentName } }, 201);
  },
);

teamRoutes.post(
  "/:id/blackout-dates/bulk",
  requireAuth,
  zValidator("json", blackoutDateBulkCreateSchema),
  async (c) => {
    const teamId = c.req.param("id");
    const user = c.get("user");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const team = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1).then((rows) => rows[0]);
    if (!team) {
      return c.json({ success: false, error: { message: "Team not found" } }, 404);
    }
    if (!isAdmin(user) && !isTeamCaptain(team, user)) {
      return c.json({ success: false, error: { message: "Only the team captain can add blackout dates" } }, 403);
    }

    const tournamentId = isAdmin(user) ? payload.tournamentId ?? null : null;
    let tournamentName: string | null = null;
    if (tournamentId) {
      const tournament = await db
        .select({ id: tournaments.id, name: tournaments.name })
        .from(tournaments)
        .where(eq(tournaments.id, tournamentId))
        .limit(1)
        .then((rows) => rows[0]);
      if (!tournament) {
        return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
      }
      tournamentName = tournament.name;
    }

    if (!isAdmin(user) && payload.dates.some((item) => item.date < todayKey())) {
      return c.json({ success: false, error: { message: "Blackout dates must be today or later" } }, 400);
    }

    // De-duplicate the request and skip dates already stored for this scope.
    const seen = new Set<string>();
    const requested: { date: string; reason: string | null }[] = [];
    const skipped: { date: string; message: string }[] = [];
    for (const item of payload.dates) {
      if (seen.has(item.date)) {
        skipped.push({ date: item.date, message: "Duplicate date in the request" });
        continue;
      }
      seen.add(item.date);
      requested.push({ date: item.date, reason: item.reason?.trim() || null });
    }

    const existing = requested.length
      ? await db
          .select({ date: teamBlackoutDates.date })
          .from(teamBlackoutDates)
          .where(
            and(
              eq(teamBlackoutDates.teamId, teamId),
              inArray(
                teamBlackoutDates.date,
                requested.map((item) => item.date),
              ),
              tournamentId
                ? eq(teamBlackoutDates.tournamentId, tournamentId)
                : isNull(teamBlackoutDates.tournamentId),
            ),
          )
          .execute()
      : [];
    const existingDates = new Set(existing.map((row) => row.date));

    const toCreate = requested.filter((item) => {
      if (existingDates.has(item.date)) {
        skipped.push({ date: item.date, message: "Already marked as a blackout date" });
        return false;
      }
      return true;
    });

    const created = toCreate.length
      ? await db.transaction(async (tx) => {
          const t = tx as unknown as typeof db;
          const rows = [];
          for (const item of toCreate) {
            const id = crypto.randomUUID();
            const [row] = await t
              .insert(teamBlackoutDates)
              .values({
                id,
                teamId,
                tournamentId,
                date: item.date,
                reason: item.reason,
                createdBy: user.id,
              })
              .returning();
            rows.push(row);
            await logAudit(t, user.id, "create", "team_blackout_date", id, {
              teamId,
              tournamentId,
              date: item.date,
            });
          }
          return rows;
        })
      : [];

    return c.json(
      { success: true, data: { created, skipped, teamName: team.name, tournamentName } },
      created.length > 0 ? 201 : 200,
    );
  },
);

teamRoutes.delete("/:id/blackout-dates/:blackoutId", requireAuth, async (c) => {
  const teamId = c.req.param("id");
  const blackoutId = c.req.param("blackoutId");
  const user = c.get("user");
  const db = createDb(c.env.DB);

  const team = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1).then((rows) => rows[0]);
  if (!team) {
    return c.json({ success: false, error: { message: "Team not found" } }, 404);
  }
  if (!isAdmin(user) && !isTeamCaptain(team, user)) {
    return c.json({ success: false, error: { message: "Only the team captain can remove blackout dates" } }, 403);
  }

  const deleted = await db.transaction(async (tx) => {
    const t = tx as unknown as typeof db;
    const [row] = await t
      .delete(teamBlackoutDates)
      .where(and(eq(teamBlackoutDates.id, blackoutId), eq(teamBlackoutDates.teamId, teamId)))
      .returning({ id: teamBlackoutDates.id, date: teamBlackoutDates.date });
    if (!row) return null;

    await logAudit(t, user.id, "delete", "team_blackout_date", row.id, { teamId, date: row.date });
    return row;
  });

  if (!deleted) {
    return c.json({ success: false, error: { message: "Blackout date not found" } }, 404);
  }

  return c.json({ success: true, data: deleted });
});

teamRoutes.get("/:idOrSlug", async (c) => {
  const db = createDb(c.env.DB);
  const idOrSlug = c.req.param("idOrSlug");

  const row = await db
    .select({
      ...getTableColumns(teams),
      tournamentName: tournaments.name,
    })
    .from(teams)
    .leftJoin(tournaments, eq(teams.tournamentId, tournaments.id))
    .where(or(eq(teams.id, idOrSlug), eq(teams.slug, idOrSlug)))
    .limit(1).then((rows) => rows[0]);

  if (!row) {
    return c.json({ success: false, error: { message: "Team not found" } }, 404);
  }

  return c.json({ success: true, data: row });
});

teamRoutes.post(
  "/:id/join-request",
  requireAuth,
  zValidator("json", teamJoinRequestSchema),
  async (c) => {
    const teamId = c.req.param("id");
    const payload = c.req.valid("json");
    const user = c.get("user");
    const db = createDb(c.env.DB);

    const team = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1).then((rows) => rows[0]);
    if (!team) {
      return c.json({ success: false, error: { message: "Team not found" } }, 404);
    }

    const player = await db.select().from(players).where(eq(players.userId, user.id)).limit(1).then((rows) => rows[0]);
    if (!player) {
      return c.json({ success: false, error: { message: "Create your player profile before joining a team" } }, 400);
    }

    const account = await db
      .select({ name: users.name, email: users.email, phone: users.phone, avatarUrl: users.avatarUrl })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1).then((rows) => rows[0]);
    const profile = await db.select().from(playerProfiles).where(eq(playerProfiles.userId, user.id)).limit(1).then((rows) => rows[0]);
    const missing = missingProfileFields(account, profile);
    if (missing.length > 0) {
      return c.json(
        {
          success: false,
          error: {
            message: "Complete your player profile before requesting to join a team.",
            missingFields: missing,
          },
        },
        400,
      );
    }

    const membership = await db
      .select({ teamId: teamPlayers.teamId })
      .from(teamPlayers)
      .where(and(eq(teamPlayers.playerId, player.id), eq(teamPlayers.isActive, true)))
      .limit(1).then((rows) => rows[0]);
    if (membership) {
      return c.json({ success: false, error: { message: "You are already part of a team" } }, 409);
    }

    const pending = await db
      .select({ id: teamJoinRequests.id })
      .from(teamJoinRequests)
      .where(and(eq(teamJoinRequests.userId, user.id), eq(teamJoinRequests.status, "pending")))
      .limit(1).then((rows) => rows[0]);
    if (pending) {
      return c.json({ success: false, error: { message: "You already have a pending team request" } }, 409);
    }

    const members = await db
      .select({ teamId: teamPlayers.teamId })
      .from(teamPlayers)
      .where(and(eq(teamPlayers.teamId, teamId), eq(teamPlayers.isActive, true)))
      .execute();
    if (members.length >= team.maxPlayers) {
      return c.json({ success: false, error: { message: "This team is already full" } }, 409);
    }

    const id = crypto.randomUUID();
    const created = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [request] = await t
        .insert(teamJoinRequests)
        .values({
          id,
          teamId,
          userId: user.id,
          playerId: player.id,
          message: payload.message?.trim() || null,
          status: "pending",
        })
        .returning();

      await logAudit(t, user.id, "request_join_team", "team_join_request", id, { teamId });
      return request;
    });
    return c.json({ success: true, data: created }, 201);
  },
);

teamRoutes.patch(
  "/join-requests/:id",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", teamJoinRequestStatusSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const actor = c.get("user");
    const db = createDb(c.env.DB);

    const request = await db.select().from(teamJoinRequests).where(eq(teamJoinRequests.id, id)).limit(1).then((rows) => rows[0]);
    if (!request) {
      return c.json({ success: false, error: { message: "Join request not found" } }, 404);
    }
    if (request.status !== "pending") {
      return c.json({ success: false, error: { message: "This request has already been resolved" } }, 409);
    }

    if (payload.status === "approved") {
      const team = await db.select().from(teams).where(eq(teams.id, request.teamId)).limit(1).then((rows) => rows[0]);
      if (!team) {
        return c.json({ success: false, error: { message: "Team not found" } }, 404);
      }
      const membership = await db
        .select({ teamId: teamPlayers.teamId })
        .from(teamPlayers)
        .where(and(eq(teamPlayers.playerId, request.playerId), eq(teamPlayers.isActive, true)))
        .limit(1).then((rows) => rows[0]);
      if (membership) {
        return c.json({ success: false, error: { message: "Player is already part of a team" } }, 409);
      }
      const members = await db
        .select({ teamId: teamPlayers.teamId })
        .from(teamPlayers)
        .where(and(eq(teamPlayers.teamId, request.teamId), eq(teamPlayers.isActive, true)))
        .execute();
      if (members.length >= team.maxPlayers) {
        return c.json({ success: false, error: { message: "This team is already full" } }, 409);
      }

    }

    const resolvedAt = new Date().toISOString();
    const updated = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      if (payload.status === "approved") {
        await t.delete(teamPlayers).where(and(eq(teamPlayers.teamId, request.teamId), eq(teamPlayers.playerId, request.playerId)));
        await t.insert(teamPlayers).values({ teamId: request.teamId, playerId: request.playerId });
      }

      const [row] = await t
        .update(teamJoinRequests)
        .set({
          status: payload.status,
          adminNote: payload.adminNote?.trim() || null,
          resolvedAt,
          resolvedBy: actor.id,
        })
        .where(eq(teamJoinRequests.id, id))
        .returning();

      await logAudit(t, actor.id, "resolve_team_join_request", "team_join_request", id, {
        status: payload.status,
        teamId: request.teamId,
      });
      return row;
    });
    return c.json({ success: true, data: updated });
  },
);

teamRoutes.post(
  "/",
  requireAuth,
  requireRoles(...MANAGE_ROLES),
  zValidator("json", teamCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const user = c.get("user");
    const id = crypto.randomUUID();

    if (payload.captainName?.trim()) {
      return c.json(
        {
          success: false,
          error: {
            message: "Create the team first, add players to its squad, then assign the captain from that team.",
          },
        },
        400,
      );
    }

    const created = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [team] = await t
        .insert(teams)
        .values({
          id,
          organizationId: payload.organizationId ?? null,
          name: payload.name,
          shortName: payload.shortName,
          slug: uniqueSlug(payload.name),
          city: payload.city,
          captainName: payload.captainName ?? null,
          logoUrl: payload.logoUrl ?? null,
          tournamentId: payload.tournamentId ?? null,
          maxPlayers: payload.maxPlayers,
          wins: payload.wins,
          losses: payload.losses,
        })
        .returning();

      if (payload.tournamentId) {
        await t
          .insert(tournamentTeams)
          .values({ tournamentId: payload.tournamentId, teamId: id })
          .onConflictDoNothing();
      }

      await logAudit(t, user.id, "create", "team", id, { name: payload.name, tournamentId: payload.tournamentId });
      return team;
    });
    return c.json({ success: true, data: created }, 201);
  },
);

teamRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...MANAGE_ROLES),
  zValidator("json", teamUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const existing = await db
      .select({ id: teams.id, captainName: teams.captainName })
      .from(teams)
      .where(eq(teams.id, id))
      .limit(1)
      .then((rows) => rows[0]);
    if (!existing) {
      return c.json({ success: false, error: { message: "Team not found" } }, 404);
    }

    if (payload.captainName !== undefined) {
      const nextCaptain = payload.captainName?.trim() || null;
      const currentCaptain = existing.captainName?.trim() || null;
      if (nextCaptain && nextCaptain.toLowerCase() !== (currentCaptain ?? "").toLowerCase()) {
        const member = await db
          .select({ playerId: teamPlayers.playerId })
          .from(teamPlayers)
          .innerJoin(players, eq(teamPlayers.playerId, players.id))
          .where(
            and(
              eq(teamPlayers.teamId, id),
              eq(teamPlayers.isActive, true),
              sql`lower(trim(${players.name})) = lower(${nextCaptain})`,
            ),
          )
          .limit(1)
          .then((rows) => rows[0]);
        if (!member) {
          return c.json(
            { success: false, error: { message: "Captain must be an active player in this team." } },
            400,
          );
        }
      }
    }

    const updated = await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      const [team] = await t.update(teams).set(payload).where(eq(teams.id, id)).returning();
      if (!team) return null;

      if (typeof payload.tournamentId === "string" && payload.tournamentId) {
        await t
          .insert(tournamentTeams)
          .values({ tournamentId: payload.tournamentId, teamId: id })
          .onConflictDoNothing();
      }

      await logAudit(t, c.get("user").id, "update", "team", id, payload);
      return team;
    });

    if (!updated) {
      return c.json({ success: false, error: { message: "Team not found" } }, 404);
    }

    return c.json({ success: true, data: updated });
  },
);

teamRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const [deleted] = await db.delete(teams).where(eq(teams.id, id)).returning({ id: teams.id });
  if (!deleted) {
    return c.json({ success: false, error: { message: "Team not found" } }, 404);
  }

  await logAudit(db, c.get("user").id, "delete", "team", id);
  return c.json({ success: true, data: deleted });
});
