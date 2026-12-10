DROP INDEX "idx_team_blackout_dates_team_date_unique";--> statement-breakpoint
ALTER TABLE "team_blackout_dates" ADD COLUMN "tournament_id" text;--> statement-breakpoint
ALTER TABLE "team_blackout_dates" ADD CONSTRAINT "team_blackout_dates_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "idx_team_blackout_dates_team_date_global_unique" ON "team_blackout_dates" USING btree ("team_id","date") WHERE "team_blackout_dates"."tournament_id" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "idx_team_blackout_dates_team_tournament_date_unique" ON "team_blackout_dates" USING btree ("team_id","tournament_id","date") WHERE "team_blackout_dates"."tournament_id" is not null;--> statement-breakpoint
CREATE INDEX "idx_team_blackout_dates_tournament" ON "team_blackout_dates" USING btree ("tournament_id");