import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

import { adminStatsRoutes } from "./routes/admin-stats";
import { auditRoutes } from "./routes/audit";
import { authRoutes } from "./routes/auth";
import { chatRoutes } from "./routes/chat";
import { contactRoutes } from "./routes/contact";
import { eventRoutes } from "./routes/events";
import { feeRoutes } from "./routes/fees";
import { leagueRoutes } from "./routes/leagues";
import { matchRoutes } from "./routes/matches";
import { mediaRoutes } from "./routes/media";
import { newsRoutes } from "./routes/news";
import { playerRoutes } from "./routes/players";
import { profileRoutes } from "./routes/profile";
import { realtimeRoutes } from "./routes/realtime";
import { scorerAssignmentRoutes } from "./routes/scorer-assignments";
import { scoringRoutes } from "./routes/scoring";
import { standingsRoutes } from "./routes/standings";
import { teamRoutes } from "./routes/teams";
import { tournamentRoutes } from "./routes/tournaments";
import { userRoutes } from "./routes/users";
import { venueRoutes } from "./routes/venues";
import type { AppEnv } from "./types";

const app = new Hono<AppEnv>();

app.use("*", logger());
app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  const path = c.req.path;
  if (
    path.startsWith("/api/auth") ||
    path.startsWith("/api/users") ||
    path.startsWith("/api/profile") ||
    path.startsWith("/api/audit-logs") ||
    path.startsWith("/api/contact") ||
    path.startsWith("/api/admin")
  ) {
    c.header("Cache-Control", "no-store");
  }
});
app.use(
  "*",
  cors({
    origin: (origin, c) => {
      if (!origin) return c.env.ENVIRONMENT === "production" ? "" : "*";
      const allowed = (c.env.CORS_ORIGIN ?? "")
        .split(",")
        .map((value: string) => value.trim())
        .filter(Boolean);
      if (allowed.includes("*") && c.env.ENVIRONMENT !== "production") return origin;
      if (allowed.includes(origin)) return origin;
      if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) && c.env.ENVIRONMENT !== "production") {
        return origin;
      }
      return c.env.ENVIRONMENT === "production" ? "" : (allowed[0] ?? "");
    },
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  }),
);

app.get("/api/health", (c) =>
  c.json({
    success: true,
    data: {
      status: "ok",
      service: "seven295sports-api",
      time: new Date().toISOString(),
    },
  }),
);

app.route("/api/auth", authRoutes);
app.route("/api/chat", chatRoutes);
app.route("/api/tournaments", tournamentRoutes);
app.route("/api/leagues", leagueRoutes);
app.route("/api/teams", teamRoutes);
app.route("/api/players", playerRoutes);
app.route("/api/profile", profileRoutes);
app.route("/api/venues", venueRoutes);
app.route("/api/matches", matchRoutes);
app.route("/api/scoring", scoringRoutes);
app.route("/api/scorer-assignments", scorerAssignmentRoutes);
app.route("/api/news", newsRoutes);
app.route("/api/events", eventRoutes);
app.route("/api/media", mediaRoutes);
app.route("/api/fees", feeRoutes);
app.route("/api/contact", contactRoutes);
app.route("/api/admin/stats", adminStatsRoutes);
app.route("/api/realtime", realtimeRoutes);
app.route("/api/standings", standingsRoutes);
app.route("/api/users", userRoutes);
app.route("/api/audit-logs", auditRoutes);

app.notFound((c) => c.json({ success: false, error: { message: "Route not found" } }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ success: false, error: { message: "Internal server error" } }, 500);
});

export { app as apiApp };
