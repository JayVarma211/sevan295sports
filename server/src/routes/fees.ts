import { zValidator } from "@hono/zod-validator";
import { and, desc, eq } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { tournamentFees } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { feeCreateSchema, feeUpdateSchema } from "../lib/schemas.js";
import { nowIso } from "../lib/slug.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const feeRoutes = new Hono<AppEnv>();

feeRoutes.get("/", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const tournamentId = c.req.query("tournamentId");
  const status = c.req.query("status");

  const conditions = [];
  if (tournamentId) conditions.push(eq(tournamentFees.tournamentId, tournamentId));
  if (status) conditions.push(eq(tournamentFees.status, status));

  const rows = await db
    .select()
    .from(tournamentFees)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(tournamentFees.createdAt))
    .execute();

  return c.json({ success: true, data: rows });
});

feeRoutes.post("/", requireAuth, requireRoles(...ADMIN_ROLES), zValidator("json", feeCreateSchema), async (c) => {
  const payload = c.req.valid("json");
  const db = createDb(c.env.DB);
  const id = crypto.randomUUID();

  const [created] = await db
    .insert(tournamentFees)
    .values({
      id,
      tournamentId: payload.tournamentId,
      teamId: payload.teamId ?? null,
      amount: payload.amount,
      currency: payload.currency,
      status: payload.status,
      dueDate: payload.dueDate ?? null,
      paidAt: payload.paidAt ?? null,
      notes: payload.notes ?? null,
    })
    .returning();

  await logAudit(db, c.get("user").id, "create", "tournament_fee", id, {
    tournamentId: payload.tournamentId,
    amount: payload.amount,
  });
  return c.json({ success: true, data: created }, 201);
});

feeRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", feeUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const [updated] = await db
      .update(tournamentFees)
      .set({ ...payload, updatedAt: nowIso() })
      .where(eq(tournamentFees.id, id))
      .returning();

    if (!updated) {
      return c.json({ success: false, error: { message: "Fee record not found" } }, 404);
    }

    await logAudit(db, c.get("user").id, "update", "tournament_fee", id, payload);
    return c.json({ success: true, data: updated });
  },
);

feeRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const [deleted] = await db.delete(tournamentFees).where(eq(tournamentFees.id, id)).returning({ id: tournamentFees.id });
  if (!deleted) {
    return c.json({ success: false, error: { message: "Fee record not found" } }, 404);
  }

  await logAudit(db, c.get("user").id, "delete", "tournament_fee", id);
  return c.json({ success: true, data: deleted });
});
