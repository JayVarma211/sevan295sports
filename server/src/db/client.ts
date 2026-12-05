import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;

const drizzleCache = new WeakMap<Pool, Db>();

export function createPool(connectionString: string): Pool {
  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
}

export function createDb(pool: Pool): Db {
  const cached = drizzleCache.get(pool);
  if (cached) return cached;
  const db = drizzle(pool, { schema });
  drizzleCache.set(pool, db);
  return db;
}
