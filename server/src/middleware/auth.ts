import { eq } from "drizzle-orm";
import type { MiddlewareHandler } from "hono";

import { createDb } from "../db/client.js";
import { users } from "../db/schema.js";
import { verifyToken } from "../lib/jwt.js";
import type { AppEnv } from "../types.js";

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const header = c.req.header("Authorization");
  if (!header?.startsWith("Bearer ")) {
    return c.json({ success: false, error: { message: "Authentication required" } }, 401);
  }

  try {
    const user = await verifyToken(c.env.JWT_SECRET, header.slice("Bearer ".length));
    const db = createDb(c.env.DB);
    const account = await db.select({ isActive: users.isActive }).from(users).where(eq(users.id, user.id)).limit(1).then((rows) => rows[0]);
    if (!account || !account.isActive) {
      return c.json({ success: false, error: { message: "Account is inactive or unavailable" } }, 401);
    }
    c.set("user", user);
  } catch {
    return c.json({ success: false, error: { message: "Invalid or expired token" } }, 401);
  }

  await next();
};

export function requireRoles(...allowed: string[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ success: false, error: { message: "Authentication required" } }, 401);
    }

    if (!user.roles.some((role) => allowed.includes(role))) {
      return c.json({ success: false, error: { message: "You do not have permission for this action" } }, 403);
    }

    await next();
  };
}

export const ADMIN_ROLES = ["super_admin", "tournament_admin"] as const;
export const OPERATIONS_ROLES = ["super_admin", "tournament_admin", "scorer"] as const;
