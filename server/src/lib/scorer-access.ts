import { eq, isNotNull } from "drizzle-orm";

import type { createDb } from "../db/client.js";
import { scorerAssignments } from "../db/schema.js";
import type { AuthUser } from "../types.js";

type MatchScope = { id: string; tournamentId: string | null };

export async function scorerAssignmentsFor(db: ReturnType<typeof createDb>, userId: string) {
  return db
    .select({ matchId: scorerAssignments.matchId, tournamentId: scorerAssignments.tournamentId })
    .from(scorerAssignments)
    .where(eq(scorerAssignments.userId, userId))
    .execute();
}

export async function primaryScorerMap(db: ReturnType<typeof createDb>) {
  const rows = await db
    .select({ matchId: scorerAssignments.matchId, userId: scorerAssignments.userId })
    .from(scorerAssignments)
    .where(isNotNull(scorerAssignments.matchId))
    .execute();
  return new Map(rows.map((row) => [row.matchId as string, row.userId]));
}

export function canScoreMatch(
  user: AuthUser,
  assignments: Array<{ matchId: string | null; tournamentId: string | null }>,
  match: MatchScope,
  primaryScorerId?: string,
) {
  if (user.roles.includes("super_admin") || user.roles.includes("tournament_admin")) return true;
  if (!user.roles.includes("scorer")) return false;
  if (primaryScorerId) return primaryScorerId === user.id;
  return assignments.some(
    (assignment) =>
      assignment.matchId === match.id ||
      (Boolean(match.tournamentId) && assignment.tournamentId === match.tournamentId),
  );
}

export async function canUserScoreMatch(
  db: ReturnType<typeof createDb>,
  user: AuthUser,
  match: MatchScope,
) {
  if (user.roles.includes("super_admin") || user.roles.includes("tournament_admin")) return true;
  if (!user.roles.includes("scorer")) return false;
  const assignments = await scorerAssignmentsFor(db, user.id);
  const primary = await db
    .select({ userId: scorerAssignments.userId })
    .from(scorerAssignments)
    .where(eq(scorerAssignments.matchId, match.id))
    .limit(1).then((rows) => rows[0]);
  return canScoreMatch(user, assignments, match, primary?.userId);
}
