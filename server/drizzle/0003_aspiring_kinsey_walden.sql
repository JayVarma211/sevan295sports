DROP TABLE "match_events" CASCADE;--> statement-breakpoint
DROP TABLE "match_periods" CASCADE;--> statement-breakpoint
DROP TABLE "player_statistics" CASCADE;--> statement-breakpoint
DROP TABLE "scorecards" CASCADE;--> statement-breakpoint
DROP TABLE "scorer_assignments" CASCADE;--> statement-breakpoint
DELETE FROM "user_roles" WHERE "role_id" IN (SELECT "id" FROM "roles" WHERE "key" = 'scorer');--> statement-breakpoint
DELETE FROM "roles" WHERE "key" = 'scorer';--> statement-breakpoint
UPDATE "news" SET "title" = 'New match-day standards for all ACTICOS events', "slug" = 'new-match-day-standards', "excerpt" = 'Every fixture will use the updated operations, reporting and audit workflow.' WHERE "id" = 'n5';--> statement-breakpoint
UPDATE "news" SET "excerpt" = 'Match-day coverage and real-time updates are bringing more fans to every game.' WHERE "id" = 'n2';--> statement-breakpoint
UPDATE "organizations" SET "description" = 'Cricket tournament management and sports events' WHERE "id" = 'org-seven295';