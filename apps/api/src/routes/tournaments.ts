import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, getTableColumns, or } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client";
import { leagues, playerProfiles, players, teamPlayers, teams, tournamentRegistrations, tournaments, tournamentTeams, users, venues } from "../db/schema";
import { logAudit } from "../lib/audit";
import { tournamentCreateSchema, tournamentRegisterSchema, tournamentRegistrationStatusSchema, tournamentUpdateSchema } from "../lib/schemas";
import { missingProfileFields } from "../lib/profile-status";
import { nowIso, uniqueSlug } from "../lib/slug";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

export const tournamentRoutes = new Hono<AppEnv>();

tournamentRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const status = c.req.query("status");
  const sport = c.req.query("sport");
  const leagueId = c.req.query("leagueId");
  const leagueCategory = c.req.query("leagueCategory");
  const category = c.req.query("category");

  const conditions = [];
  if (status) conditions.push(eq(tournaments.status, status));
  if (sport) conditions.push(eq(tournaments.sport, sport));
  if (leagueId) conditions.push(eq(tournaments.leagueId, leagueId));
  if (category && category.trim()) conditions.push(eq(tournaments.category, category.trim()));
  if (leagueCategory && leagueCategory.trim()) {
    conditions.push(eq(leagues.category, leagueCategory.trim()));
  }

  const rows = await db
    .select({
      ...getTableColumns(tournaments),
      venueName: venues.name,
      venueCity: venues.city,
      leagueName: leagues.name,
      leagueCode: leagues.code,
      leagueCategory: leagues.category,
    })
    .from(tournaments)
    .leftJoin(venues, eq(tournaments.venueId, venues.id))
    .leftJoin(leagues, eq(tournaments.leagueId, leagues.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(tournaments.startDate))
    .all();

  return c.json({ success: true, data: rows });
});

tournamentRoutes.get("/mine", requireAuth, async (c) => {
  const db = createDb(c.env.DB);
  const user = c.get("user");
  const player = await db.select({ id: players.id }).from(players).where(eq(players.userId, user.id)).get();
  if (!player) return c.json({ success: true, data: [] });

  const membership = await db
    .select({ teamId: teamPlayers.teamId })
    .from(teamPlayers)
    .where(and(eq(teamPlayers.playerId, player.id), eq(teamPlayers.isActive, true)))
    .get();
  if (!membership) return c.json({ success: true, data: [] });

  const rows = await db
    .select({
      ...getTableColumns(tournaments),
      teamId: teams.id,
      teamName: teams.name,
      registrationStatus: tournamentTeams.status,
    })
    .from(tournamentTeams)
    .innerJoin(tournaments, eq(tournamentTeams.tournamentId, tournaments.id))
    .innerJoin(teams, eq(tournamentTeams.teamId, teams.id))
    .where(eq(tournamentTeams.teamId, membership.teamId))
    .all();

  return c.json({ success: true, data: rows });
});

tournamentRoutes.get("/registrations", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const status = c.req.query("status");

  const rows = await db
    .select({
      id: tournamentRegistrations.id,
      tournamentId: tournamentRegistrations.tournamentId,
      tournamentName: tournaments.name,
      tournamentSlug: tournaments.slug,
      teamId: tournamentRegistrations.teamId,
      teamName: teams.name,
      userId: tournamentRegistrations.userId,
      userName: users.name,
      userEmail: users.email,
      message: tournamentRegistrations.message,
      status: tournamentRegistrations.status,
      adminNote: tournamentRegistrations.adminNote,
      requestedAt: tournamentRegistrations.requestedAt,
      resolvedAt: tournamentRegistrations.resolvedAt,
    })
    .from(tournamentRegistrations)
    .innerJoin(tournaments, eq(tournamentRegistrations.tournamentId, tournaments.id))
    .innerJoin(teams, eq(tournamentRegistrations.teamId, teams.id))
    .innerJoin(users, eq(tournamentRegistrations.userId, users.id))
    .where(status ? eq(tournamentRegistrations.status, status) : undefined)
    .orderBy(desc(tournamentRegistrations.requestedAt))
    .all();

  return c.json({ success: true, data: rows });
});

tournamentRoutes.get("/:idOrSlug", async (c) => {
  const db = createDb(c.env.DB);
  const idOrSlug = c.req.param("idOrSlug");

  const row = await db
    .select({
      ...getTableColumns(tournaments),
      venueName: venues.name,
      venueCity: venues.city,
      leagueName: leagues.name,
      leagueCode: leagues.code,
      leagueCategory: leagues.category,
    })
    .from(tournaments)
    .leftJoin(venues, eq(tournaments.venueId, venues.id))
    .leftJoin(leagues, eq(tournaments.leagueId, leagues.id))
    .where(or(eq(tournaments.id, idOrSlug), eq(tournaments.slug, idOrSlug)))
    .get();

  if (!row) {
    return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
  }

  const registeredTeams = await db
    .select({ id: teams.id, name: teams.name, shortName: teams.shortName, city: teams.city, logoUrl: teams.logoUrl })
    .from(tournamentTeams)
    .innerJoin(teams, eq(tournamentTeams.teamId, teams.id))
    .where(and(eq(tournamentTeams.tournamentId, row.id), eq(tournamentTeams.status, "registered")))
    .all();

  return c.json({ success: true, data: { ...row, teams: registeredTeams } });
});

tournamentRoutes.get("/:id/registration", requireAuth, async (c) => {
  const db = createDb(c.env.DB);
  const idOrSlug = c.req.param("id");
  const user = c.get("user");

  const tournament = await db
    .select({ id: tournaments.id })
    .from(tournaments)
    .where(or(eq(tournaments.id, idOrSlug), eq(tournaments.slug, idOrSlug)))
    .get();
  if (!tournament) {
    return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
  }

  const row = await db
    .select()
    .from(tournamentRegistrations)
    .where(and(eq(tournamentRegistrations.tournamentId, tournament.id), eq(tournamentRegistrations.userId, user.id)))
    .get();

  return c.json({ success: true, data: row ?? null });
});

tournamentRoutes.post(
  "/:id/register",
  requireAuth,
  zValidator("json", tournamentRegisterSchema),
  async (c) => {
    const idOrSlug = c.req.param("id");
    const payload = c.req.valid("json");
    const user = c.get("user");
    const db = createDb(c.env.DB);

    const tournament = await db
      .select()
      .from(tournaments)
      .where(or(eq(tournaments.id, idOrSlug), eq(tournaments.slug, idOrSlug)))
      .get();
    if (!tournament) {
      return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
    }
    if (tournament.status === "completed" || tournament.status === "archived") {
      return c.json({ success: false, error: { message: "Registration is closed for this tournament" } }, 409);
    }

    const now = Date.now();
    if (tournament.registrationOpen) {
      const open = new Date(tournament.registrationOpen).getTime();
      if (Number.isFinite(open) && open > now) {
        return c.json({ success: false, error: { message: "Registration has not opened yet" } }, 409);
      }
    }
    if (tournament.registrationClose) {
      const close = new Date(tournament.registrationClose).getTime();
      if (Number.isFinite(close) && close < now) {
        return c.json({ success: false, error: { message: "Registration has closed for this tournament" } }, 409);
      }
    }

    const player = await db.select().from(players).where(eq(players.userId, user.id)).get();
    if (!player) {
      return c.json({ success: false, error: { message: "Create your player profile before registering" } }, 400);
    }
    const account = await db
      .select({ name: users.name, email: users.email, phone: users.phone, avatarUrl: users.avatarUrl })
      .from(users)
      .where(eq(users.id, user.id))
      .get();
    const profile = await db.select().from(playerProfiles).where(eq(playerProfiles.userId, user.id)).get();
    const missing = missingProfileFields(account, profile);
    if (missing.length > 0) {
      return c.json(
        {
          success: false,
          error: { message: "Complete your player profile before registering.", missingFields: missing },
        },
        400,
      );
    }

    const membership = await db
      .select({ teamId: teamPlayers.teamId })
      .from(teamPlayers)
      .where(
        and(
          eq(teamPlayers.playerId, player.id),
          eq(teamPlayers.isActive, true),
          payload.teamId ? eq(teamPlayers.teamId, payload.teamId) : undefined,
        ),
      )
      .get();
    if (!membership) {
      return c.json({ success: false, error: { message: "Join a team before registering for a tournament" } }, 400);
    }

    const existing = await db
      .select({ id: tournamentRegistrations.id, status: tournamentRegistrations.status })
      .from(tournamentRegistrations)
      .where(and(eq(tournamentRegistrations.tournamentId, tournament.id), eq(tournamentRegistrations.teamId, membership.teamId)))
      .get();
    if (existing) {
      return c.json(
        { success: false, error: { message: `Your team already has a ${existing.status} registration for this tournament` } },
        409,
      );
    }

    if (tournament.maxTeams) {
      const approved = await db
        .select({ teamId: tournamentTeams.teamId })
        .from(tournamentTeams)
        .where(and(eq(tournamentTeams.tournamentId, tournament.id), eq(tournamentTeams.status, "registered")))
        .all();
      if (approved.length >= tournament.maxTeams) {
        return c.json({ success: false, error: { message: "This tournament is full" } }, 409);
      }
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(tournamentRegistrations)
      .values({
        id,
        tournamentId: tournament.id,
        teamId: membership.teamId,
        userId: user.id,
        message: payload.message?.trim() || null,
        status: "pending",
      })
      .returning();

    await logAudit(db, user.id, "request_tournament_registration", "tournament_registration", id, {
      tournamentId: tournament.id,
      teamId: membership.teamId,
    });
    return c.json({ success: true, data: created }, 201);
  },
);

tournamentRoutes.patch(
  "/:id/registrations/:requestId",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", tournamentRegistrationStatusSchema),
  async (c) => {
    const requestId = c.req.param("requestId");
    const payload = c.req.valid("json");
    const actor = c.get("user");
    const db = createDb(c.env.DB);

    const request = await db.select().from(tournamentRegistrations).where(eq(tournamentRegistrations.id, requestId)).get();
    if (!request) {
      return c.json({ success: false, error: { message: "Registration request not found" } }, 404);
    }
    if (request.status !== "pending") {
      return c.json({ success: false, error: { message: "This request has already been resolved" } }, 409);
    }

    if (payload.status === "approved") {
      const existing = await db
        .select({ teamId: tournamentTeams.teamId })
        .from(tournamentTeams)
        .where(and(eq(tournamentTeams.tournamentId, request.tournamentId), eq(tournamentTeams.teamId, request.teamId)))
        .get();
      if (existing) {
        return c.json({ success: false, error: { message: "Team is already registered for this tournament" } }, 409);
      }

      const tournament = await db.select().from(tournaments).where(eq(tournaments.id, request.tournamentId)).get();
      if (!tournament) {
        return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
      }
      if (tournament.maxTeams) {
        const approved = await db
          .select({ teamId: tournamentTeams.teamId })
          .from(tournamentTeams)
          .where(and(eq(tournamentTeams.tournamentId, request.tournamentId), eq(tournamentTeams.status, "registered")))
          .all();
        if (approved.length >= tournament.maxTeams) {
          return c.json({ success: false, error: { message: "This tournament is full" } }, 409);
        }
      }

      await db.insert(tournamentTeams).values({
        tournamentId: request.tournamentId,
        teamId: request.teamId,
        status: "registered",
      });
    }

    const [updated] = await db
      .update(tournamentRegistrations)
      .set({
        status: payload.status,
        adminNote: payload.adminNote?.trim() || null,
        resolvedAt: new Date().toISOString(),
        resolvedBy: actor.id,
      })
      .where(eq(tournamentRegistrations.id, requestId))
      .returning();

    await logAudit(db, actor.id, "resolve_tournament_registration", "tournament_registration", requestId, {
      status: payload.status,
    });
    return c.json({ success: true, data: updated });
  },
);

tournamentRoutes.post(
  "/",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", tournamentCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const user = c.get("user");
    const id = crypto.randomUUID();

    const [created] = await db
      .insert(tournaments)
      .values({
        id,
        organizationId: payload.organizationId ?? null,
        name: payload.name,
        slug: uniqueSlug(payload.name),
        sport: payload.sport,
        format: payload.format,
        status: payload.status,
        startDate: payload.startDate,
        endDate: payload.endDate,
        registrationOpen: payload.registrationOpen ?? null,
        registrationClose: payload.registrationClose ?? null,
        venueId: payload.venueId ?? null,
        description: payload.description ?? null,
        prizePool: payload.prizePool ?? null,
        maxTeams: payload.maxTeams ?? null,
        tournamentType: payload.tournamentType ?? null,
        leagueId: payload.leagueId ?? null,
        category: payload.category,
        imageUrl: payload.imageUrl ?? null,
        durationLabel: payload.durationLabel ?? null,
        ballType: payload.ballType,
        oversPerMatch: payload.oversPerMatch,
        maxMatchesPerTeam: payload.maxMatchesPerTeam,
        allowRepeatedOpponents: payload.allowRepeatedOpponents,
        groundName: payload.groundName ?? null,
        createdBy: user.id,
      })
      .returning();

    await logAudit(db, user.id, "create", "tournament", id, { name: payload.name });
    return c.json({ success: true, data: created }, 201);
  },
);

tournamentRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", tournamentUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const [updated] = await db
      .update(tournaments)
      .set({ ...payload, updatedAt: nowIso() })
      .where(eq(tournaments.id, id))
      .returning();

    if (!updated) {
      return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
    }

    await logAudit(db, c.get("user").id, "update", "tournament", id, payload);
    return c.json({ success: true, data: updated });
  },
);

tournamentRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const [deleted] = await db.delete(tournaments).where(eq(tournaments.id, id)).returning({ id: tournaments.id });
  if (!deleted) {
    return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
  }

  await logAudit(db, c.get("user").id, "delete", "tournament", id);
  return c.json({ success: true, data: deleted });
});
