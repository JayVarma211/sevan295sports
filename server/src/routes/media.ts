import { zValidator } from "@hono/zod-validator";
import { desc, eq } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { mediaImages } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { mediaCreateSchema } from "../lib/schemas.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const mediaRoutes = new Hono<AppEnv>();

mediaRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db.select().from(mediaImages).orderBy(desc(mediaImages.createdAt)).execute();
  return c.json({ success: true, data: rows });
});

mediaRoutes.post(
  "/",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", mediaCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const user = c.get("user");
    const id = crypto.randomUUID();

    const [created] = await db
      .insert(mediaImages)
      .values({
        id,
        name: payload.name,
        url: payload.url,
        category: payload.category,
        createdBy: user.id,
      })
      .returning();

    await logAudit(db, user.id, "create", "media_image", id, { name: payload.name, category: payload.category });
    return c.json({ success: true, data: created }, 201);
  },
);

mediaRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);
  const [deleted] = await db.delete(mediaImages).where(eq(mediaImages.id, id)).returning({ id: mediaImages.id });
  if (!deleted) return c.json({ success: false, error: { message: "Image not found" } }, 404);
  await logAudit(db, c.get("user").id, "delete", "media_image", id);
  return c.json({ success: true, data: deleted });
});
