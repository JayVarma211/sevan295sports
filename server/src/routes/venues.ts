import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { venues } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { venueCreateSchema, venueUpdateSchema } from "../lib/schemas.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const venueRoutes = new Hono<AppEnv>();

venueRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db.select().from(venues).orderBy(venues.name).execute();
  return c.json({ success: true, data: rows });
});

venueRoutes.get("/:id", async (c) => {
  const db = createDb(c.env.DB);
  const row = await db.select().from(venues).where(eq(venues.id, c.req.param("id"))).limit(1).then((rows) => rows[0]);
  if (!row) {
    return c.json({ success: false, error: { message: "Venue not found" } }, 404);
  }
  return c.json({ success: true, data: row });
});

venueRoutes.post(
  "/",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", venueCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const id = crypto.randomUUID();

    const [created] = await db
      .insert(venues)
      .values({
        id,
        name: payload.name,
        city: payload.city,
        address: payload.address ?? null,
        capacity: payload.capacity ?? null,
      })
      .returning();

    await logAudit(db, c.get("user").id, "create", "venue", id, { name: payload.name });
    return c.json({ success: true, data: created }, 201);
  },
);

venueRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", venueUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const [updated] = await db.update(venues).set(payload).where(eq(venues.id, id)).returning();
    if (!updated) {
      return c.json({ success: false, error: { message: "Venue not found" } }, 404);
    }

    await logAudit(db, c.get("user").id, "update", "venue", id, payload);
    return c.json({ success: true, data: updated });
  },
);

venueRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const [deleted] = await db.delete(venues).where(eq(venues.id, id)).returning({ id: venues.id });
  if (!deleted) {
    return c.json({ success: false, error: { message: "Venue not found" } }, 404);
  }

  await logAudit(db, c.get("user").id, "delete", "venue", id);
  return c.json({ success: true, data: deleted });
});
