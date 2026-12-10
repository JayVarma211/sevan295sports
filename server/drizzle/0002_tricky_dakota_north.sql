CREATE TABLE "realtime_smoke" (
	"id" text PRIMARY KEY NOT NULL,
	"message" text NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
