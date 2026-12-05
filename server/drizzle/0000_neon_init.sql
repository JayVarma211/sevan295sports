CREATE TABLE "audit_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text,
	"details" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"ip_hash" text NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"source_ids" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_inquiries" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"subject" text,
	"message" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"updated_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"category" text DEFAULT 'Event' NOT NULL,
	"description" text,
	"start_date" text,
	"end_date" text,
	"city" text,
	"venue" text,
	"image_url" text,
	"published" boolean DEFAULT true NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	CONSTRAINT "events_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "leagues" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"full_name" text NOT NULL,
	"slug" text NOT NULL,
	"category" text NOT NULL,
	"logo_url" text,
	"description" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"updated_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	CONSTRAINT "leagues_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "match_events" (
	"id" text PRIMARY KEY NOT NULL,
	"match_id" text NOT NULL,
	"period_id" text,
	"event_type" text NOT NULL,
	"payload" text,
	"created_by" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "match_periods" (
	"id" text PRIMARY KEY NOT NULL,
	"match_id" text NOT NULL,
	"period_number" integer NOT NULL,
	"batting_team_id" text,
	"bowling_team_id" text,
	"runs" integer DEFAULT 0 NOT NULL,
	"wickets" integer DEFAULT 0 NOT NULL,
	"overs" text DEFAULT '0.0' NOT NULL,
	"status" text DEFAULT 'live' NOT NULL,
	"striker_id" text,
	"non_striker_id" text,
	"current_bowler_id" text
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" text PRIMARY KEY NOT NULL,
	"tournament_id" text,
	"home_team_id" text,
	"away_team_id" text,
	"venue_id" text,
	"match_number" text,
	"title" text,
	"entry_type" text DEFAULT 'match' NOT NULL,
	"description" text,
	"location" text,
	"format" text DEFAULT 'T20' NOT NULL,
	"status" text DEFAULT 'upcoming' NOT NULL,
	"scheduled_at" text,
	"started_at" text,
	"completed_at" text,
	"toss_winner_team_id" text,
	"toss_decision" text,
	"result_text" text,
	"winner_team_id" text,
	"youtube_live_url" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_images" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"created_by" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "news" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"category" text DEFAULT 'News' NOT NULL,
	"excerpt" text,
	"body" text,
	"image_url" text,
	"published" boolean DEFAULT true NOT NULL,
	"published_at" text,
	"author_id" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	CONSTRAINT "news_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"message" text,
	"channel" text DEFAULT 'in_app' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"logo_url" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	CONSTRAINT "organizations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "player_profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"player_initials" text,
	"date_of_birth" text,
	"blood_group" text,
	"instagram" text,
	"emergency_contact_name" text,
	"emergency_contact_number" text,
	"playing_style" text,
	"jersey_number" text,
	"jersey_name" text,
	"sleeve_type" text,
	"tshirt_size" text,
	"track_pant_size" text,
	"profile_edit_used" boolean DEFAULT false NOT NULL,
	"profile_completed_at" text,
	"updated_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "player_statistics" (
	"id" text PRIMARY KEY NOT NULL,
	"player_id" text NOT NULL,
	"tournament_id" text,
	"matches" integer DEFAULT 0 NOT NULL,
	"runs" integer DEFAULT 0 NOT NULL,
	"wickets" integer DEFAULT 0 NOT NULL,
	"strike_rate" real DEFAULT 0 NOT NULL,
	"average" real DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"name" text NOT NULL,
	"role" text DEFAULT 'batter' NOT NULL,
	"batting_style" text,
	"bowling_style" text,
	"date_of_birth" text,
	"email" text,
	"phone" text,
	"blood_group" text,
	"instagram" text,
	"jersey_number" text,
	"jersey_name" text,
	"sleeve_type" text,
	"tshirt_size" text,
	"track_pant_size" text,
	"emergency_contact_name" text,
	"emergency_contact_number" text,
	"mca_registered" boolean DEFAULT false NOT NULL,
	"photo_url" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "points_table" (
	"id" text PRIMARY KEY NOT NULL,
	"tournament_id" text NOT NULL,
	"team_id" text NOT NULL,
	"played" integer DEFAULT 0 NOT NULL,
	"won" integer DEFAULT 0 NOT NULL,
	"lost" integer DEFAULT 0 NOT NULL,
	"tied" integer DEFAULT 0 NOT NULL,
	"no_result" integer DEFAULT 0 NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"nrr" real DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile_edit_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"message" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"admin_note" text,
	"requested_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"resolved_at" text,
	"resolved_by" text
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	CONSTRAINT "roles_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "scorecards" (
	"id" text PRIMARY KEY NOT NULL,
	"match_id" text NOT NULL,
	"period_id" text,
	"team_id" text NOT NULL,
	"player_id" text NOT NULL,
	"batting_runs" integer DEFAULT 0 NOT NULL,
	"balls_faced" integer DEFAULT 0 NOT NULL,
	"fours" integer DEFAULT 0 NOT NULL,
	"sixes" integer DEFAULT 0 NOT NULL,
	"bowling_overs" text,
	"maidens" integer DEFAULT 0 NOT NULL,
	"runs_conceded" integer DEFAULT 0 NOT NULL,
	"wickets" integer DEFAULT 0 NOT NULL,
	"catches" integer DEFAULT 0 NOT NULL,
	"run_outs" integer DEFAULT 0 NOT NULL,
	"is_out" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scorer_assignments" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"tournament_id" text,
	"match_id" text,
	"assigned_by" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "team_join_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"user_id" text NOT NULL,
	"player_id" text NOT NULL,
	"message" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"admin_note" text,
	"requested_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"resolved_at" text,
	"resolved_by" text
);
--> statement-breakpoint
CREATE TABLE "team_players" (
	"team_id" text NOT NULL,
	"player_id" text NOT NULL,
	"joined_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"left_at" text,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "team_players_team_id_player_id_pk" PRIMARY KEY("team_id","player_id")
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text,
	"name" text NOT NULL,
	"short_name" text NOT NULL,
	"slug" text NOT NULL,
	"city" text NOT NULL,
	"captain_name" text,
	"logo_url" text,
	"tournament_id" text,
	"max_players" integer DEFAULT 16 NOT NULL,
	"wins" integer DEFAULT 0 NOT NULL,
	"losses" integer DEFAULT 0 NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	CONSTRAINT "teams_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "tournament_fees" (
	"id" text PRIMARY KEY NOT NULL,
	"tournament_id" text NOT NULL,
	"team_id" text,
	"amount" real DEFAULT 0 NOT NULL,
	"currency" text DEFAULT 'INR' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"due_date" text,
	"paid_at" text,
	"notes" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"updated_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournament_registrations" (
	"id" text PRIMARY KEY NOT NULL,
	"tournament_id" text NOT NULL,
	"team_id" text NOT NULL,
	"user_id" text NOT NULL,
	"message" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"admin_note" text,
	"requested_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"resolved_at" text,
	"resolved_by" text
);
--> statement-breakpoint
CREATE TABLE "tournament_teams" (
	"tournament_id" text NOT NULL,
	"team_id" text NOT NULL,
	"status" text DEFAULT 'registered' NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	CONSTRAINT "tournament_teams_tournament_id_team_id_pk" PRIMARY KEY("tournament_id","team_id")
);
--> statement-breakpoint
CREATE TABLE "tournaments" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"sport" text DEFAULT 'cricket' NOT NULL,
	"format" text DEFAULT 'T20' NOT NULL,
	"status" text DEFAULT 'upcoming' NOT NULL,
	"start_date" text NOT NULL,
	"end_date" text NOT NULL,
	"registration_open" text,
	"registration_close" text,
	"venue_id" text,
	"description" text,
	"prize_pool" text,
	"max_teams" integer,
	"tournament_type" text,
	"league_id" text,
	"category" text DEFAULT 'open' NOT NULL,
	"image_url" text,
	"duration_label" text,
	"ball_type" text DEFAULT 'Tennis Ball' NOT NULL,
	"overs_per_match" integer DEFAULT 20 NOT NULL,
	"max_matches_per_team" integer DEFAULT 0 NOT NULL,
	"allow_repeated_opponents" boolean DEFAULT false NOT NULL,
	"ground_name" text,
	"created_by" text,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"updated_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	CONSTRAINT "tournaments_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"user_id" text NOT NULL,
	"role_id" text NOT NULL,
	CONSTRAINT "user_roles_user_id_role_id_pk" PRIMARY KEY("user_id","role_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"phone" text,
	"avatar_url" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	"updated_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "venues" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"city" text NOT NULL,
	"address" text,
	"capacity" integer,
	"created_at" text DEFAULT (CURRENT_TIMESTAMP::text) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_events" ADD CONSTRAINT "match_events_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_events" ADD CONSTRAINT "match_events_period_id_match_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."match_periods"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_periods" ADD CONSTRAINT "match_periods_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_home_team_id_teams_id_fk" FOREIGN KEY ("home_team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_away_team_id_teams_id_fk" FOREIGN KEY ("away_team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "news" ADD CONSTRAINT "news_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_profiles" ADD CONSTRAINT "player_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_statistics" ADD CONSTRAINT "player_statistics_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_statistics" ADD CONSTRAINT "player_statistics_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "points_table" ADD CONSTRAINT "points_table_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "points_table" ADD CONSTRAINT "points_table_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_edit_requests" ADD CONSTRAINT "profile_edit_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_edit_requests" ADD CONSTRAINT "profile_edit_requests_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scorecards" ADD CONSTRAINT "scorecards_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scorecards" ADD CONSTRAINT "scorecards_period_id_match_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."match_periods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scorer_assignments" ADD CONSTRAINT "scorer_assignments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scorer_assignments" ADD CONSTRAINT "scorer_assignments_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scorer_assignments" ADD CONSTRAINT "scorer_assignments_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scorer_assignments" ADD CONSTRAINT "scorer_assignments_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_join_requests" ADD CONSTRAINT "team_join_requests_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_join_requests" ADD CONSTRAINT "team_join_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_join_requests" ADD CONSTRAINT "team_join_requests_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_join_requests" ADD CONSTRAINT "team_join_requests_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_players" ADD CONSTRAINT "team_players_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_players" ADD CONSTRAINT "team_players_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_fees" ADD CONSTRAINT "tournament_fees_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_fees" ADD CONSTRAINT "tournament_fees_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_registrations" ADD CONSTRAINT "tournament_registrations_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_registrations" ADD CONSTRAINT "tournament_registrations_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_registrations" ADD CONSTRAINT "tournament_registrations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_registrations" ADD CONSTRAINT "tournament_registrations_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_teams" ADD CONSTRAINT "tournament_teams_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournament_teams" ADD CONSTRAINT "tournament_teams_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournaments" ADD CONSTRAINT "tournaments_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tournaments" ADD CONSTRAINT "tournaments_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_audit_created" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_chat_messages_created" ON "chat_messages" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_chat_messages_ip" ON "chat_messages" USING btree ("ip_hash","created_at");--> statement-breakpoint
CREATE INDEX "idx_chat_messages_session" ON "chat_messages" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_contact_status" ON "contact_inquiries" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_contact_created" ON "contact_inquiries" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_events_start" ON "events" USING btree ("start_date");--> statement-breakpoint
CREATE INDEX "idx_leagues_category" ON "leagues" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_leagues_order" ON "leagues" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "idx_match_events_match" ON "match_events" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "idx_matches_status" ON "matches" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_matches_scheduled" ON "matches" USING btree ("scheduled_at");--> statement-breakpoint
CREATE INDEX "idx_news_published" ON "news" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "idx_news_published_flag" ON "news" USING btree ("published");--> statement-breakpoint
CREATE INDEX "idx_players_name" ON "players" USING btree ("name");--> statement-breakpoint
CREATE INDEX "idx_points_tournament" ON "points_table" USING btree ("tournament_id");--> statement-breakpoint
CREATE INDEX "idx_profile_edit_requests_user" ON "profile_edit_requests" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_profile_edit_requests_status" ON "profile_edit_requests" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_scorecards_match_period_player" ON "scorecards" USING btree ("match_id","period_id","player_id");--> statement-breakpoint
CREATE INDEX "idx_scorecards_period" ON "scorecards" USING btree ("period_id");--> statement-breakpoint
CREATE INDEX "idx_scorer_assignments_user" ON "scorer_assignments" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_scorer_assignments_tournament" ON "scorer_assignments" USING btree ("tournament_id");--> statement-breakpoint
CREATE INDEX "idx_scorer_assignments_match" ON "scorer_assignments" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "idx_team_join_requests_team" ON "team_join_requests" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "idx_team_join_requests_user" ON "team_join_requests" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_team_join_requests_status" ON "team_join_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_teams_city" ON "teams" USING btree ("city");--> statement-breakpoint
CREATE INDEX "idx_teams_tournament" ON "teams" USING btree ("tournament_id");--> statement-breakpoint
CREATE INDEX "idx_fees_tournament" ON "tournament_fees" USING btree ("tournament_id");--> statement-breakpoint
CREATE INDEX "idx_fees_status" ON "tournament_fees" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_tournament_registrations_unique" ON "tournament_registrations" USING btree ("tournament_id","team_id");--> statement-breakpoint
CREATE INDEX "idx_tournament_registrations_tournament" ON "tournament_registrations" USING btree ("tournament_id");--> statement-breakpoint
CREATE INDEX "idx_tournament_registrations_user" ON "tournament_registrations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_tournament_registrations_status" ON "tournament_registrations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_tournaments_status" ON "tournaments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_tournaments_start" ON "tournaments" USING btree ("start_date");--> statement-breakpoint
CREATE INDEX "idx_tournaments_league" ON "tournaments" USING btree ("league_id");--> statement-breakpoint
CREATE INDEX "idx_tournaments_category" ON "tournaments" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_users_email" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "idx_venues_city" ON "venues" USING btree ("city");