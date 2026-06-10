CREATE TABLE "accounts" (
	"id" text PRIMARY KEY,
	"display_name" text NOT NULL,
	"unit_name" text NOT NULL,
	"role" text NOT NULL,
	"password" text NOT NULL,
	"created_at" text DEFAULT '' NOT NULL,
	"updated_at" text DEFAULT '' NOT NULL
);
