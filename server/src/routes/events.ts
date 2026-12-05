import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, or } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { events } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { eventCreateSchema, eventUpdateSchema } from "../lib/schemas.js";
import { uniqueSlug } from "../lib/slug.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const eventRoutes = new Hono<AppEnv>();

eventRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select()
    .from(events)
    .where(eq(events.published, true))
    .orderBy(desc(events.startDate))
    .execute();
  return c.json({ success: true, data: rows });
});

eventRoutes.get("/admin", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db.select().from(events).orderBy(desc(events.startDate)).execute();
  return c.json({ success: true, data: rows });
});

eventRoutes.get("/:idOrSlug", async (c) => {
  const db = createDb(c.env.DB);
  const idOrSlug = c.req.param("idOrSlug");
  const row = await db
    .select()
    .from(events)
    .where(and(eq(events.published, true), or(eq(events.id, idOrSlug), eq(events.slug, idOrSlug))))
    .limit(1).then((rows) => rows[0]);
  if (!row) return c.json({ success: false, error: { message: "Event not found" } }, 404);
  return c.json({ success: true, data: row });
});

eventRoutes.post(
  "/",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", eventCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const id = crypto.randomUUID();

    const [created] = await db
      .insert(events)
      .values({
        id,
        title: payload.title,
        slug: uniqueSlug(payload.title),
        category: payload.category,
        description: payload.description ?? null,
        startDate: payload.startDate ?? null,
        endDate: payload.endDate ?? null,
        city: payload.city ?? null,
        venue: payload.venue ?? null,
        imageUrl: payload.imageUrl ?? null,
        published: payload.published,
      })
      .returning();

    await logAudit(db, c.get("user").id, "create", "event", id, { title: payload.title });
    return c.json({ success: true, data: created }, 201);
  },
);

eventRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", eventUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const [updated] = await db.update(events).set(payload).where(eq(events.id, id)).returning();
    if (!updated) return c.json({ success: false, error: { message: "Event not found" } }, 404);

    await logAudit(db, c.get("user").id, "update", "event", id, payload);
    return c.json({ success: true, data: updated });
  },
);

eventRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);
  const [deleted] = await db.delete(events).where(eq(events.id, id)).returning({ id: events.id });
  if (!deleted) return c.json({ success: false, error: { message: "Event not found" } }, 404);
  await logAudit(db, c.get("user").id, "delete", "event", id);
  return c.json({ success: true, data: deleted });
});
