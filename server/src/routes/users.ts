import { zValidator } from "@hono/zod-validator";
import { desc, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { playerProfiles, profileEditRequests, roles, userRoles, users } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { profileEditRequestStatusSchema, roleUpdateSchema, userPasswordSchema, userStatusSchema } from "../lib/schemas.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const userRoutes = new Hono<AppEnv>();

userRoutes.get("/", requireAuth, requireRoles("super_admin"), async (c) => {
  const db = createDb(c.env.DB);

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      isActive: users.isActive,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .execute();

  const assignments = await db
    .select({ userId: userRoles.userId, key: roles.key, name: roles.name })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .execute();

  const roleMap = new Map<string, { key: string; name: string }[]>();
  for (const assignment of assignments) {
    const list = roleMap.get(assignment.userId) ?? [];
    list.push({ key: assignment.key, name: assignment.name });
    roleMap.set(assignment.userId, list);
  }

  return c.json({
    success: true,
    data: rows.map((user) => ({ ...user, roles: roleMap.get(user.id) ?? [] })),
  });
});

userRoutes.get("/profile-edit-requests", requireAuth, requireRoles("super_admin"), async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      id: profileEditRequests.id,
      userId: profileEditRequests.userId,
      name: users.name,
      email: users.email,
      message: profileEditRequests.message,
      status: profileEditRequests.status,
      adminNote: profileEditRequests.adminNote,
      requestedAt: profileEditRequests.requestedAt,
      resolvedAt: profileEditRequests.resolvedAt,
    })
    .from(profileEditRequests)
    .innerJoin(users, eq(profileEditRequests.userId, users.id))
    .where(eq(profileEditRequests.status, "pending"))
    .orderBy(desc(profileEditRequests.requestedAt))
    .execute();

  return c.json({ success: true, data: rows });
});

userRoutes.patch(
  "/profile-edit-requests/:id",
  requireAuth,
  requireRoles("super_admin"),
  zValidator("json", profileEditRequestStatusSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const actor = c.get("user");
    const db = createDb(c.env.DB);

    const request = await db.select().from(profileEditRequests).where(eq(profileEditRequests.id, id)).limit(1).then((rows) => rows[0]);
    if (!request) {
      return c.json({ success: false, error: { message: "Profile edit request not found" } }, 404);
    }
    if (request.status !== "pending") {
      return c.json({ success: false, error: { message: "This request has already been resolved" } }, 409);
    }

    const resolvedAt = new Date().toISOString();
    const [updated] = await db
      .update(profileEditRequests)
      .set({
        status: payload.status,
        adminNote: payload.adminNote?.trim() || null,
        resolvedAt,
        resolvedBy: actor.id,
      })
      .where(eq(profileEditRequests.id, id))
      .returning();

    if (payload.status === "approved") {
      await db
        .update(playerProfiles)
        .set({ profileEditUsed: false, updatedAt: resolvedAt })
        .where(eq(playerProfiles.userId, request.userId));
    }

    await logAudit(db, actor.id, "resolve_profile_edit_request", "profile_edit_request", id, {
      status: payload.status,
      userId: request.userId,
    });

    return c.json({ success: true, data: updated });
  },
);

userRoutes.patch(
  "/:id/status",
  requireAuth,
  requireRoles("super_admin"),
  zValidator("json", userStatusSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const actor = c.get("user");
    const db = createDb(c.env.DB);

    if (id === actor.id && !payload.isActive) {
      return c.json({ success: false, error: { message: "You cannot deactivate your own account" } }, 400);
    }

    const user = await db.select({ id: users.id }).from(users).where(eq(users.id, id)).limit(1).then((rows) => rows[0]);
    if (!user) {
      return c.json({ success: false, error: { message: "User not found" } }, 404);
    }

    await db
      .update(users)
      .set({ isActive: payload.isActive, updatedAt: new Date().toISOString() })
      .where(eq(users.id, id));
    await logAudit(db, actor.id, "update_status", "user", id, { isActive: payload.isActive });

    return c.json({ success: true, data: { id, isActive: payload.isActive } });
  },
);

userRoutes.patch(
  "/:id/password",
  requireAuth,
  requireRoles("super_admin"),
  zValidator("json", userPasswordSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const actor = c.get("user");
    const db = createDb(c.env.DB);

    const target = await db
      .select({ id: users.id, email: users.email, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, id))
      .limit(1).then((rows) => rows[0]);
    if (!target) {
      return c.json({ success: false, error: { message: "User not found" } }, 404);
    }

    if (actor.id === id) {
      if (!payload.currentPassword) {
        return c.json({ success: false, error: { message: "Enter your current password" } }, 400);
      }
      const currentOk = await verifyPassword(payload.currentPassword, target.passwordHash);
      if (!currentOk) {
        return c.json({ success: false, error: { message: "Current password is incorrect" } }, 400);
      }
    }

    const passwordHash = await hashPassword(payload.password);
    await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date().toISOString() })
      .where(eq(users.id, id));
    await logAudit(db, actor.id, "reset_password", "user", id, {
      email: target.email,
      self: actor.id === id,
    });

    return c.json({ success: true, data: { id } });
  },
);

userRoutes.patch(
  "/:id/roles",
  requireAuth,
  requireRoles("super_admin"),
  zValidator("json", roleUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const user = await db.select({ id: users.id }).from(users).where(eq(users.id, id)).limit(1).then((rows) => rows[0]);
    if (!user) {
      return c.json({ success: false, error: { message: "User not found" } }, 404);
    }

    const roleRows = await db.select().from(roles).where(inArray(roles.key, payload.roles)).execute();
    if (roleRows.length !== payload.roles.length) {
      return c.json({ success: false, error: { message: "One or more roles are invalid" } }, 400);
    }

    await db.transaction(async (tx) => {
      const t = tx as unknown as typeof db;
      await t.delete(userRoles).where(eq(userRoles.userId, id));
      await t.insert(userRoles).values(roleRows.map((role) => ({ userId: id, roleId: role.id })));
      await logAudit(t, c.get("user").id, "update_roles", "user", id, { roles: payload.roles });
    });

    return c.json({
      success: true,
      data: { userId: id, roles: roleRows.map((role) => ({ key: role.key, name: role.name })) },
    });
  },
);
