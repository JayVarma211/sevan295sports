import { desc, eq } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { auditLogs, users } from "../db/schema.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const auditRoutes = new Hono<AppEnv>();

auditRoutes.get("/", requireAuth, requireRoles("super_admin"), async (c) => {
  const db = createDb(c.env.DB);
  const limitRaw = Number(c.req.query("limit") ?? 100);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 500) : 100;

  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      details: auditLogs.details,
      createdAt: auditLogs.createdAt,
      userId: auditLogs.userId,
      userName: users.name,
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit)
    .execute();

  return c.json({ success: true, data: rows });
});
