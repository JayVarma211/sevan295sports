CREATE TABLE "team_blackout_dates" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"date" text NOT NULL,
	"reason" text,
	"created_by" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "team_blackout_dates" ADD CONSTRAINT "team_blackout_dates_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_blackout_dates" ADD CONSTRAINT "team_blackout_dates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "idx_team_blackout_dates_team_date_unique" ON "team_blackout_dates" USING btree ("team_id","date");--> statement-breakpoint
CREATE INDEX "idx_team_blackout_dates_date" ON "team_blackout_dates" USING btree ("date");