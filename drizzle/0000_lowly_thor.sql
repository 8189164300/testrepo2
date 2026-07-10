CREATE TABLE "contacts" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text,
	"phone" text,
	"company" text,
	"stage" text DEFAULT 'lead' NOT NULL,
	"value" integer,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
