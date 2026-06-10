CREATE TABLE "requests" (
	"id" text PRIMARY KEY,
	"unit" text NOT NULL,
	"content" text NOT NULL,
	"phan_hoi" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'Chờ xử lý' NOT NULL,
	"created_at" text DEFAULT '' NOT NULL,
	"updated_at" text DEFAULT '' NOT NULL
);
