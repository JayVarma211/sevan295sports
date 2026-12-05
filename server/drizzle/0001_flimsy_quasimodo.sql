CREATE INDEX "idx_audit_entity_created" ON "audit_logs" USING btree ("entity_type","entity_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_match_events_match_created" ON "match_events" USING btree ("match_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_match_events_period_created" ON "match_events" USING btree ("period_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_match_periods_match_number_unique" ON "match_periods" USING btree ("match_id","period_number");--> statement-breakpoint
CREATE INDEX "idx_match_periods_match_status" ON "match_periods" USING btree ("match_id","status");--> statement-breakpoint
CREATE INDEX "idx_matches_status_scheduled" ON "matches" USING btree ("status","scheduled_at");--> statement-breakpoint
CREATE INDEX "idx_matches_tournament_scheduled" ON "matches" USING btree ("tournament_id","scheduled_at");--> statement-breakpoint
CREATE INDEX "idx_matches_home_team" ON "matches" USING btree ("home_team_id");--> statement-breakpoint
CREATE INDEX "idx_matches_away_team" ON "matches" USING btree ("away_team_id");--> statement-breakpoint
CREATE INDEX "idx_notifications_user_created" ON "notifications" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_notifications_status" ON "notifications" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_players_user_unique" ON "players" USING btree ("user_id") WHERE "players"."user_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "idx_points_table_tournament_team_unique" ON "points_table" USING btree ("tournament_id","team_id");--> statement-breakpoint
CREATE INDEX "idx_points_table_standings" ON "points_table" USING btree ("tournament_id","points","nrr");--> statement-breakpoint
CREATE INDEX "idx_scorecards_match_period_team" ON "scorecards" USING btree ("match_id","period_id","team_id");--> statement-breakpoint
CREATE INDEX "idx_scorecards_player" ON "scorecards" USING btree ("player_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_scorer_assignments_user_match_unique" ON "scorer_assignments" USING btree ("user_id","match_id") WHERE "scorer_assignments"."match_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "idx_scorer_assignments_user_tournament_unique" ON "scorer_assignments" USING btree ("user_id","tournament_id") WHERE "scorer_assignments"."tournament_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "idx_subscriptions_user_entity_unique" ON "subscriptions" USING btree ("user_id","entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "idx_team_join_requests_status_requested" ON "team_join_requests" USING btree ("status","requested_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_team_join_requests_pending_unique" ON "team_join_requests" USING btree ("team_id","user_id") WHERE "team_join_requests"."status" = 'pending';--> statement-breakpoint
CREATE INDEX "idx_tournament_registrations_status_requested" ON "tournament_registrations" USING btree ("status","requested_at");--> statement-breakpoint
ALTER TABLE "scorer_assignments" ADD CONSTRAINT "scorer_assignments_scope_check" CHECK (("scorer_assignments"."match_id" is not null) <> ("scorer_assignments"."tournament_id" is not null));