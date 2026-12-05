import { serverConfig } from "../config.js";
import { createDb, createPool } from "./client.js";
import { seedDatabase } from "./seed.js";

const command = process.argv[2] ?? "seed";
const pool = createPool(serverConfig.databaseUrlUnpooled);

try {
  if (command === "seed") {
    const seeded = await seedDatabase(pool, true);
    console.log(seeded ? "Database seeded." : "Seed skipped.");
  } else if (command === "check") {
    const db = createDb(pool);
    const result = await db.execute("select current_database() as database, now() as time");
    console.log(result.rows[0]);
  } else {
    console.error(`Unknown command "${command}". Use "seed" or "check".`);
    process.exitCode = 1;
  }
} finally {
  await pool.end();
}
