ALTER TABLE subscriptions ADD COLUMN profile_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE settings ADD COLUMN reminders_enabled INTEGER NOT NULL DEFAULT 1;
