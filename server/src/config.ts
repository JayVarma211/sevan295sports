import { resolve } from "node:path";

import dotenv from "dotenv";

// `process.cwd()` is the server directory for `npm run dev`, `tsx`, and the
// Vercel Node.js runtime. It keeps this module free of `import.meta.url`, which
// is not available when the deployed function is emitted as CommonJS.
const serverRoot = process.cwd();

// Neon CLI writes the linked project's values to the workspace-level .env.local.
// Server-specific values in server/.env take precedence when both exist.
dotenv.config({ path: resolve(serverRoot, "..", ".env.local") });
dotenv.config({ path: resolve(serverRoot, ".env"), override: true });

export const serverConfig = {
  serverRoot,
  port: Number(process.env.PORT ?? 8790),
  jwtSecret: process.env.JWT_SECRET ?? "seven295-dev-secret-change-me",
  corsOrigin:
    process.env.CORS_ORIGIN ??
    "http://localhost:5173,http://localhost:5174,http://localhost:4173,http://localhost:4174,http://127.0.0.1:5173,http://127.0.0.1:5174",
  environment: process.env.NODE_ENV ?? "development",
  databaseUrl: process.env.DATABASE_URL ?? "",
  databaseUrlUnpooled: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  autoSeed: process.env.AUTO_SEED !== "false",
  resendApiKey: process.env.RESEND_API_KEY,
  brevoApiKey: process.env.BREVO_API_KEY,
  emailWebhookUrl: process.env.EMAIL_WEBHOOK_URL,
  mailFrom: process.env.MAIL_FROM,
  contactNotifyEmail: process.env.CONTACT_NOTIFY_EMAIL,
  neonRealtimeUrl: process.env.NEON_REALTIME_URL,
  neonRealtimeSecret: process.env.NEON_REALTIME_SECRET,
  neonRealtimeDatabase: process.env.NEON_REALTIME_DATABASE ?? "Sevan295",
};
