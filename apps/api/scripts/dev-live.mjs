import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const DEFAULT_ACCOUNT_ID = "386ab6976eaa34722ce25a494ae826a2";
const cwd = process.cwd();

function readEnv(file) {
  const values = {};
  try {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      let value = match[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      values[match[1]] = value;
    }
  } catch {
    // .env is optional when CLOUDFLARE_API_TOKEN is already set.
  }
  return values;
}

const env = readEnv(path.join(cwd, ".env"));
const token = process.env.CLOUDFLARE_API_TOKEN || env.CLOUDFLARE_API_TOKEN || env.cloudefare_token;
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || env.CLOUDFLARE_ACCOUNT_ID || DEFAULT_ACCOUNT_ID;

if (!token) {
  console.error("Cloudflare token missing. Set CLOUDFLARE_API_TOKEN or cloudefare_token in apps/api/.env.");
  process.exit(1);
}

const port = process.env.PORT || "8790";
console.log(`Starting API on port ${port} with the LIVE D1 database. Local writes will affect production.`);
const child = spawn(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["wrangler", "dev", "--config", "wrangler.live.jsonc", "--port", port],
  {
    cwd,
    stdio: "inherit",
    env: {
      ...process.env,
      CLOUDFLARE_API_TOKEN: token,
      CLOUDFLARE_ACCOUNT_ID: accountId,
    },
    shell: process.platform === "win32",
  },
);

child.on("exit", (code) => process.exit(code ?? 0));
