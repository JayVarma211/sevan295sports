import { zValidator } from "@hono/zod-validator";
import { eq, sql } from "drizzle-orm";
import { Hono } from "hono";

import { createDb } from "../db/client.js";
import { siteSettings } from "../db/schema.js";
import { logAudit } from "../lib/audit.js";
import { footerSettingsSchema } from "../lib/schemas.js";
import { ADMIN_ROLES, requireAuth, requireRoles } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const settingsRoutes = new Hono<AppEnv>();

const FOOTER_KEY = "footer";

const defaultFooter = {
  email: "acticossportsandevents@gmail.com",
  phone: "+91 99303 44130",
  addressLine1: "Gokuldas Khimji Bunglow, 1st Floor, Opp Lata Hotel,",
  addressLine2: "Jethava Nagar, Kandivali West, Mumbai - 400067, Maharashtra, India",
};

function parseFooter(value: string | null | undefined) {
  if (!value) return defaultFooter;
  try {
    const parsed = JSON.parse(value) as Partial<typeof defaultFooter>;
    return { ...defaultFooter, ...parsed };
  } catch {
    return defaultFooter;
  }
}

settingsRoutes.get("/footer", async (c) => {
  const db = createDb(c.env.DB);
  const [row] = await db
    .select({ value: siteSettings.value })
    .from(siteSettings)
    .where(eq(siteSettings.key, FOOTER_KEY))
    .execute();
  return c.json({ success: true, data: parseFooter(row?.value) });
});

settingsRoutes.put(
  "/footer",
  requireAuth,
  requireRoles(...ADMIN_ROLES),
  zValidator("json", footerSettingsSchema),
  async (c) => {
    const payload = c.req.valid("json");
    const db = createDb(c.env.DB);
    const user = c.get("user");
    const value = JSON.stringify(payload);

    await db
      .insert(siteSettings)
      .values({ key: FOOTER_KEY, value })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, updatedAt: sql`(CURRENT_TIMESTAMP::text)` },
      })
      .execute();

    await logAudit(db, user.id, "update", "site_setting", FOOTER_KEY, payload);
    return c.json({ success: true, data: payload });
  },
);
