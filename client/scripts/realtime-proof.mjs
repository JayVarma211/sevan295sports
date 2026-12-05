import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createRealtimeClient } from "@neon/realtime/client";

const clientDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const root = path.dirname(clientDir);
const local = fs.readFileSync(path.join(root, ".env.local"), "utf8");
const serverEnv = fs.readFileSync(path.join(root, "server", ".env"), "utf8");

function get(text, key) {
  const match = new RegExp("^" + key + "=(.*)$", "m").exec(text);
  if (!match) throw new Error(`${key} missing`);
  return match[1].trim().replace(/^["']|["']$/g, "");
}

const realtimeUrl = get(local, "NEON_REALTIME_URL");
const databaseUrl = get(serverEnv, "DATABASE_URL");
const require = createRequire(path.join(root, "server", "package.json"));
const pg = require("pg");

const response = await fetch("http://localhost:8790/api/realtime/smoke", { method: "POST" });
const payload = await response.json();
if (!payload.success) throw new Error(payload.error?.message ?? "Could not seal smoke query");

const insertedId = crypto.randomUUID();
const pool = new pg.Pool({ connectionString: databaseUrl, max: 1 });
const client = createRealtimeClient({ url: realtimeUrl, logLevel: "warn" });
const subscription = client.subscribe(payload.data);

let inserted = false;
let finished = false;

async function finish(code, message) {
  if (finished) return;
  finished = true;
  clearTimeout(timeout);
  console.log(message);
  subscription.unsubscribe();
  client.close();
  await pool.end();
  process.exit(code);
}

const timeout = setTimeout(() => void finish(1, "TIMEOUT: no live update received"), 20_000);

subscription.onStateChange((state) => {
  console.log(`state ${state.status}${state.error ? `: ${state.error.message}` : ""}`);
});

subscription.onUpdate((update) => {
  if (update.type === "rows") {
    console.log(`initial rows=${update.rows.length}`);
    if (!inserted) {
      inserted = true;
      void pool
        .query("insert into realtime_smoke (id, message, created_at) values ($1, $2, $3)", [
          insertedId,
          "realtime proof",
          new Date().toISOString(),
        ])
        .then(() => console.log(`inserted row ${insertedId}`))
        .catch((error) => void finish(1, `INSERT FAILED: ${error.message}`));
    }
    if (update.rows.some((row) => row.row?.id === insertedId)) {
      void finish(0, "PROOF: subscriber received the inserted row in a rows update");
    }
    return;
  }

  if (update.type === "changes") {
    const received = update.changes.some((change) => change.type === "upsert" && change.row?.id === insertedId);
    if (received) {
      void finish(0, "PROOF: subscriber received the inserted row in a changes update");
    }
  }
});
