import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, like, or } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client";
import { contactInquiries } from "../db/schema";
import { logAudit } from "../lib/audit";
import { contactCreateSchema, contactStatusSchema } from "../lib/schemas";
import { nowIso } from "../lib/slug";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth";
import type { AppEnv } from "../types";

export const contactRoutes = new Hono<AppEnv>();

contactRoutes.post("/", zValidator("json", contactCreateSchema), async (c) => {
  const payload = c.req.valid("json");
  const db = createDb(c.env.DB);
  const id = crypto.randomUUID();

  const [created] = await db
    .insert(contactInquiries)
    .values({
      id,
      name: payload.name,
      email: payload.email.toLowerCase(),
      phone: payload.phone ?? null,
      subject: payload.subject ?? null,
      message: payload.message,
    })
    .returning();

  return c.json({ success: true, data: created }, 201);
});

contactRoutes.get("/", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const status = c.req.query("status");
  const q = c.req.query("q");

  const conditions = [];
  if (status) conditions.push(eq(contactInquiries.status, status));
  if (q) {
    conditions.push(
      or(
        like(contactInquiries.name, `%${q}%`),
        like(contactInquiries.email, `%${q}%`),
        like(contactInquiries.subject, `%${q}%`),
      ),
    );
  }

  const rows = await db
    .select()
    .from(contactInquiries)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(contactInquiries.createdAt))
    .all();

  return c.json({ success: true, data: rows });
});

contactRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", contactStatusSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const [updated] = await db
      .update(contactInquiries)
      .set({ status: payload.status, updatedAt: nowIso() })
      .where(eq(contactInquiries.id, id))
      .returning();

    if (!updated) {
      return c.json({ success: false, error: { message: "Inquiry not found" } }, 404);
    }

    await logAudit(db, c.get("user").id, "update_status", "contact_inquiry", id, { status: payload.status });
    return c.json({ success: true, data: updated });
  },
);
