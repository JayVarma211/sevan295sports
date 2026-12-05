import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const envLocalPath = path.join(root, ".env.local");
const clientEnvPath = path.join(root, "client", ".env");
const databaseName = process.env.NEON_DATABASE_NAME ?? "Sevan295";

if (!fs.existsSync(envLocalPath)) {
  console.error("[neon:sync] .env.local not found. Run `neon env pull` first.");
  process.exit(1);
}

const text = fs.readFileSync(envLocalPath, "utf8");

function get(key) {
  const match = new RegExp("^" + key + "=(.*)$", "m").exec(text);
  if (!match) return null;
  return match[1].trim().replace(/^["']|["']$/g, "");
}

function normalize(key) {
  const value = get(key);
  if (!value) return null;
  const url = new URL(value);
  url.pathname = "/" + databaseName;
  url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}

const pooled = normalize("DATABASE_URL");
const direct = normalize("DATABASE_URL_UNPOOLED");
if (!pooled || !direct) {
  console.error("[neon:sync] DATABASE_URL and DATABASE_URL_UNPOOLED are required in .env.local.");
  process.exit(1);
}

const updated = text
  .replace(/^DATABASE_URL=.*$/m, `DATABASE_URL=${pooled}`)
  .replace(/^DATABASE_URL_UNPOOLED=.*$/m, `DATABASE_URL_UNPOOLED=${direct}`);
fs.writeFileSync(envLocalPath, updated);

const realtimeUrl = get("NEON_REALTIME_URL");
if (realtimeUrl) {
  const clientEnv = `VITE_API_URL=http://localhost:8790\nVITE_NEON_REALTIME_URL=${realtimeUrl}\n`;
  fs.writeFileSync(clientEnvPath, clientEnv);
}

console.log(`[neon:sync] .env.local now targets ${databaseName}; client/.env updated with the public Realtime URL.`);
