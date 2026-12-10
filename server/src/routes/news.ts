import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, or } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { news } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { newsCreateSchema, newsUpdateSchema } from "../lib/schemas.js";
import { nowIso, uniqueSlug } from "../lib/slug.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const newsRoutes = new Hono<AppEnv>();

newsRoutes.get("/", async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select()
    .from(news)
    .where(eq(news.published, true))
    .orderBy(desc(news.publishedAt))
    .execute();
  return c.json({ success: true, data: rows });
});

newsRoutes.get("/admin", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db.select().from(news).orderBy(desc(news.publishedAt)).execute();
  return c.json({ success: true, data: rows });
});

newsRoutes.get("/:idOrSlug", async (c) => {
  const db = createDb(c.env.DB);
  const idOrSlug = c.req.param("idOrSlug");

  const row = await db
    .select()
    .from(news)
    .where(and(eq(news.published, true), or(eq(news.id, idOrSlug), eq(news.slug, idOrSlug))))
    .limit(1).then((rows) => rows[0]);

  if (!row) {
    return c.json({ success: false, error: { message: "News item not found" } }, 404);
  }

  return c.json({ success: true, data: row });
});

newsRoutes.post(
  "/",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", newsCreateSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const user = c.get("user");
    const id = crypto.randomUUID();

    const [created] = await db
      .insert(news)
      .values({
        id,
        title: payload.title,
        slug: uniqueSlug(payload.title),
        category: payload.category,
        tournamentId: payload.tournamentId ?? null,
        excerpt: payload.excerpt ?? null,
        body: payload.body ?? null,
        imageUrl: payload.imageUrl ?? null,
        published: payload.published,
        publishedAt: payload.publishedAt ?? nowIso(),
        authorId: user.id,
      })
      .returning();

    await logAudit(db, user.id, "create", "news", id, { title: payload.title });
    return c.json({ success: true, data: created }, 201);
  },
);

newsRoutes.patch(
  "/:id",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", newsUpdateSchema),
  async (c) => {
    const id = c.req.param("id");
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);

    const [updated] = await db.update(news).set(payload).where(eq(news.id, id)).returning();
    if (!updated) {
      return c.json({ success: false, error: { message: "News item not found" } }, 404);
    }

    await logAudit(db, c.get("user").id, "update", "news", id, payload);
    return c.json({ success: true, data: updated });
  },
);

newsRoutes.delete("/:id", requireAuth, requireRoles(...ADMIN_ROLES), async (c) => {
  const id = c.req.param("id");
  const db = createDb(c.env.DB);

  const [deleted] = await db.delete(news).where(eq(news.id, id)).returning({ id: news.id });
  if (!deleted) {
    return c.json({ success: false, error: { message: "News item not found" } }, 404);
  }

  await logAudit(db, c.get("user").id, "delete", "news", id);
  return c.json({ success: true, data: deleted });
});
