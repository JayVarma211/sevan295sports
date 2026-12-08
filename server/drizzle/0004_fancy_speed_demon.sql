ALTER TABLE "news" ADD COLUMN "tournament_id" text;--> statement-breakpoint
ALTER TABLE "news" ADD CONSTRAINT "news_tournament_id_tournaments_id_fk" FOREIGN KEY ("tournament_id") REFERENCES "public"."tournaments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_news_tournament" ON "news" USING btree ("tournament_id");