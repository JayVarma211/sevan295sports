import { zValidator } from "@hono/zod-validator";
import { and, desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { matches, roles, scorerAssignments, teams, tournaments, userRoles, users } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { scorerAssignmentCreateSchema } from "../lib/schemas.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const scorerAssignmentRoutes = new Hono<AppEnv>();

const homeTeams = alias(teams, "scorer_home_teams");
const awayTeams = alias(teams, "scorer_away_teams");

function assignmentSelection() {
  return {
    id: scorerAssignments.id,
    userId: scorerAssignments.userId,
    userName: users.name,
    userEmail: users.email,
    tournamentId: scorerAssignments.tournamentId,
    tournamentName: tournaments.name,
    matchId: scorerAssignments.matchId,
    matchTitle: matches.title,
    matchNumber: matches.matchNumber,
    homeTeamName: homeTeams.name,
    awayTeamName: awayTeams.name,
    assignedBy: scorerAssignments.assignedBy,
    createdAt: scorerAssignments.createdAt,
  };
}

scorerAssignmentRoutes.get("/", requireAuth, requireRoles("super_admin"), async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select(assignmentSelection())
    .from(scorerAssignments)
    .innerJoin(users, eq(scorerAssignments.userId, users.id))
    .leftJoin(tournaments, eq(scorerAssignments.tournamentId, tournaments.id))
    .leftJoin(matches, eq(scorerAssignments.matchId, matches.id))
    .leftJoin(homeTeams, eq(matches.homeTeamId, homeTeams.id))
    .leftJoin(awayTeams, eq(matches.awayTeamId, awayTeams.id))
    .orderBy(desc(scorerAssignments.createdAt))
    .execute();

  return c.json({ success: true, data: rows });
});

scorerAssignmentRoutes.post(
  "/",
  requireAuth,
  requireRoles("super_admin"),
  zValidator("json", scorerAssignmentCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const actor = c.get("user");

    const account = await db.select({ id: users.id }).from(users).where(eq(users.id, payload.userId)).limit(1).then((rows) => rows[0]);
    if (!account) return c.json({ success: false, error: { message: "User not found" } }, 404);

    const scorerRole = await db
      .select({ userId: userRoles.userId })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(and(eq(userRoles.userId, payload.userId), eq(roles.key, "scorer")))
      .limit(1).then((rows) => rows[0]);
    if (!scorerRole) {
      return c.json(
        { success: false, error: { message: "Assign the Scorer role to this user first in Users & Roles" } },
        400,
      );
    }

    if (payload.matchId) {
      const match = await db.select({ id: matches.id }).from(matches).where(eq(matches.id, payload.matchId)).limit(1).then((rows) => rows[0]);
      if (!match) return c.json({ success: false, error: { message: "Match not found" } }, 404);
      const existing = await db
        .select({ id: scorerAssignments.id })
        .from(scorerAssignments)
        .where(eq(scorerAssignments.matchId, payload.matchId))
        .limit(1).then((rows) => rows[0]);
      if (existing) {
        return c.json({ success: false, error: { message: "This match already has a primary scorer" } }, 409);
      }
    } else if (payload.tournamentId) {
      const tournament = await db
        .select({ id: tournaments.id })
        .from(tournaments)
        .where(eq(tournaments.id, payload.tournamentId))
        .limit(1).then((rows) => rows[0]);
      if (!tournament) return c.json({ success: false, error: { message: "Tournament not found" } }, 404);
      const existing = await db
        .select({ id: scorerAssignments.id })
        .from(scorerAssignments)
        .where(
          and(
            eq(scorerAssignments.userId, payload.userId),
            eq(scorerAssignments.tournamentId, payload.tournamentId),
          ),
        )
        .limit(1).then((rows) => rows[0]);
      if (existing) {
        return c.json({ success: false, error: { message: "Scorer is already assigned to this tournament" } }, 409);
      }
    }

    const id = crypto.randomUUID();
    await db.insert(scorerAssignments).values({
      id,
      userId: payload.userId,
      tournamentId: payload.tournamentId ?? null,
      matchId: payload.matchId ?? null,
      assignedBy: actor.id,
    });

    await logAudit(db, actor.id, "assign_scorer", "scorer_assignment", id, {
      userId: payload.userId,
      tournamentId: payload.tournamentId ?? null,
      matchId: payload.matchId ?? null,
    });

    const created = await db
      .select(assignmentSelection())
      .from(scorerAssignments)
      .innerJoin(users, eq(scorerAssignments.userId, users.id))
      .leftJoin(tournaments, eq(scorerAssignments.tournamentId, tournaments.id))
      .leftJoin(matches, eq(scorerAssignments.matchId, matches.id))
      .leftJoin(homeTeams, eq(matches.homeTeamId, homeTeams.id))
      .leftJoin(awayTeams, eq(matches.awayTeamId, awayTeams.id))
      .where(eq(scorerAssignments.id, id))
      .limit(1).then((rows) => rows[0]);

    return c.json({ success: true, data: created }, 201);
  },
);

scorerAssignmentRoutes.delete("/:id", requireAuth, requireRoles("super_admin"), async (c) => {
  const db = createDb(c.env.DB);
  const actor = c.get("user");
  const [deleted] = await db
    .delete(scorerAssignments)
    .where(eq(scorerAssignments.id, c.req.param("id")))
    .returning({ id: scorerAssignments.id });

  if (!deleted) return c.json({ success: false, error: { message: "Scorer assignment not found" } }, 404);

  await logAudit(db, actor.id, "remove_scorer_assignment", "scorer_assignment", deleted.id);
  return c.json({ success: true, data: deleted });
});
