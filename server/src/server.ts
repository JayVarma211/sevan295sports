import { createServer } from "node:http";

import express, { type Request as ExpressRequest, type Response as ExpressResponse } from "express";
import { WebSocketServer } from "ws";

import { serverConfig } from "./config";
import { createPool } from "./db/client";
import { seedDatabase } from "./db/seed";
import { apiApp } from "./index";
import { registerMatchSocket } from "./lib/realtime";
import type { Bindings } from "./types";

if (!serverConfig.databaseUrl) {
  console.error("[api] DATABASE_URL is not set. Add the Neon connection string to server/.env.");
  process.exit(1);
}

if (
  serverConfig.environment === "production" &&
  (!process.env.JWT_SECRET || serverConfig.jwtSecret === "seven295-dev-secret-change-me" || serverConfig.jwtSecret.length < 32)
) {
  console.error("[api] Refusing to start in production without a strong JWT_SECRET (min 32 chars).");
  process.exit(1);
}

const pool = createPool(serverConfig.databaseUrl);

try {
  await pool.query("select 1");
  if (serverConfig.autoSeed) {
    const seeded = await seedDatabase(pool);
    if (seeded) console.log("[api] Seeded base roles, accounts, venues and news.");
  }
} catch (error) {
  console.error("[api] Could not connect to Neon Postgres.", error);
  console.error("[api] Run `npm run db:migrate` in server/ to create the database schema.");
  process.exit(1);
}

const env: Bindings = {
  DB: pool,
  JWT_SECRET: serverConfig.jwtSecret,
  ENVIRONMENT: serverConfig.environment,
  CORS_ORIGIN: serverConfig.corsOrigin,
  RESEND_API_KEY: serverConfig.resendApiKey,
  BREVO_API_KEY: serverConfig.brevoApiKey,
  EMAIL_WEBHOOK_URL: serverConfig.emailWebhookUrl,
  MAIL_FROM: serverConfig.mailFrom,
  CONTACT_NOTIFY_EMAIL: serverConfig.contactNotifyEmail,
  NEON_REALTIME_URL: serverConfig.neonRealtimeUrl,
  NEON_REALTIME_SECRET: serverConfig.neonRealtimeSecret,
  NEON_REALTIME_DATABASE: serverConfig.neonRealtimeDatabase,
};

const app = express();
app.disable("x-powered-by");
app.use(express.raw({ type: () => true, limit: "12mb" }));

function toWebRequest(req: ExpressRequest): Request {
  const host = req.get("host") ?? `localhost:${serverConfig.port}`;
  const url = new URL(req.originalUrl, `${req.protocol}://${host}`);
  const headers = new Headers();

  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else if (value !== undefined) {
      headers.set(key, value);
    }
  }

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const body = hasBody && Buffer.isBuffer(req.body) && req.body.length > 0 ? req.body : undefined;

  return new Request(url, {
    method: req.method,
    headers,
    body,
    duplex: "half",
  } as RequestInit);
}

async function sendWebResponse(res: ExpressResponse, response: Response) {
  res.status(response.status);
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "content-length") res.setHeader(key, value);
  });

  if (response.status === 204 || response.status === 304) {
    res.end();
    return;
  }

  res.send(Buffer.from(await response.arrayBuffer()));
}

app.use(async (req, res) => {
  try {
    const request = toWebRequest(req);
    const context = {
      waitUntil: () => undefined,
      passThroughOnException: () => undefined,
    } as unknown as ExecutionContext;
    const response = await apiApp.fetch(request, env, context as never);
    await sendWebResponse(res, response);
  } catch (error) {
    console.error("[api] request failed", error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: { message: "Internal server error" } });
    }
  }
});

const server = createServer(app);
const webSocketServer = new WebSocketServer({ noServer: true });

server.on("upgrade", (req, socket, head) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? `localhost:${serverConfig.port}`}`);
  const match = url.pathname.match(/^\/api\/realtime\/matches\/([^/]+)$/);
  if (!match) {
    socket.destroy();
    return;
  }

  webSocketServer.handleUpgrade(req, socket, head, (ws) => {
    const matchId = decodeURIComponent(match[1]);
    registerMatchSocket(matchId, ws);
    ws.send(JSON.stringify({ type: "connected" }));
    webSocketServer.emit("connection", ws, req);
  });
});

server.listen(serverConfig.port, () => {
  console.log(`[api] Express server running at http://localhost:${serverConfig.port}`);
  console.log("[api] Database: Neon Postgres");
});

function shutdown() {
  console.log("\n[api] Shutting down…");
  webSocketServer.close();
  server.close(() => {
    void pool.end().finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
