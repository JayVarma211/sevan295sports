import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { playerProfiles, players, roles, userRoles, users } from "../db/schema.js";
import { memberIdFromUserId } from "../lib/digital-id.js";
import type { AppEnv } from "../types.js";

export const verifyRoutes = new Hono<AppEnv>();

// Public, minimal identity payload used by the QR code on a digital ID card.
// It deliberately excludes email, phone, date of birth and emergency contacts.
verifyRoutes.get("/:userId", async (c) => {
  const userId = c.req.param("userId");
  const db = createDb(c.env.DB);

  const user = await db
    .select({
      id: users.id,
      name: users.name,
      avatarUrl: users.avatarUrl,
      isActive: users.isActive,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)
    .then((rows) => rows[0]);

  if (!user) {
    return c.json({ success: false, error: { message: "Digital ID not found" } }, 404);
  }

  const roleRows = await db
    .select({ key: roles.key, name: roles.name })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, user.id))
    .execute();

  const profile = await db
    .select({
      playerInitials: playerProfiles.playerInitials,
      playingStyle: playerProfiles.playingStyle,
      jerseyNumber: playerProfiles.jerseyNumber,
    })
    .from(playerProfiles)
    .where(eq(playerProfiles.userId, user.id))
    .limit(1)
    .then((rows) => rows[0] ?? null);

  const player = await db
    .select({ id: players.id })
    .from(players)
    .where(eq(players.userId, user.id))
    .limit(1)
    .then((rows) => rows[0] ?? null);

  return c.json({
    success: true,
    data: {
      valid: user.isActive,
      memberId: memberIdFromUserId(user.id),
      name: user.name,
      avatarUrl: user.avatarUrl,
      roles: roleRows,
      playerInitials: profile?.playerInitials ?? null,
      playingStyle: profile?.playingStyle ?? null,
      jerseyNumber: profile?.jerseyNumber ?? null,
      isPlayer: Boolean(player),
      joinedAt: user.createdAt,
    },
  });
});
