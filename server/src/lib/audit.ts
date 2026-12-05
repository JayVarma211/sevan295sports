import type { Db } from "../db/client.js";
import { auditLogs } from "../db/schema.js";

export async function logAudit(
  db: Db,
  userId: string | null,
  action: string,
  entityType: string,
  entityId: string | null,
  details?: unknown,
): Promise<void> {
  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    userId,
    action,
    entityType,
    entityId,
    details: details ? JSON.stringify(details) : null,
  });
}
