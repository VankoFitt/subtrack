CREATE TABLE accounts (
 id TEXT PRIMARY KEY, username TEXT UNIQUE, salt TEXT, password_hash TEXT,
 email TEXT NOT NULL DEFAULT '', verified INTEGER NOT NULL DEFAULT 0,
 reminders_enabled INTEGER NOT NULL DEFAULT 1, lang TEXT NOT NULL DEFAULT 'bg',
 code_hash TEXT, code_until INTEGER, attempts INTEGER DEFAULT 0, last_sent INTEGER DEFAULT 0
);
--> statement-breakpoint
INSERT INTO accounts(id,email,reminders_enabled) SELECT 'owner',email,reminders_enabled FROM settings WHERE id=1;
--> statement-breakpoint
ALTER TABLE subscriptions ADD COLUMN account_id TEXT NOT NULL DEFAULT 'owner';
--> statement-breakpoint
CREATE INDEX subscriptions_by_account ON subscriptions(account_id,expires);
--> statement-breakpoint
CREATE TABLE sessions (digest TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE rate_limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);