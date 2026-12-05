import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;

const drizzleCache = new WeakMap<Pool, Db>();

export function createPool(connectionString: string): Pool {
  // Serverless functions scale horizontally: keep each instance's pool small so
  // the pooled Neon endpoint does not run out of connections.
  const serverless = Boolean(process.env.VERCEL);
  const max = Number(process.env.DB_POOL_MAX ?? (serverless ? 3 : 10));

  return new Pool({
    connectionString,
    max: Number.isFinite(max) && max > 0 ? max : 3,
    idleTimeoutMillis: serverless ? 10_000 : 30_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: serverless,
  });
}

export function createDb(pool: Pool): Db {
  const cached = drizzleCache.get(pool);
  if (cached) return cached;
  const db = drizzle(pool, { schema });
  drizzleCache.set(pool, db);
  return db;
}
