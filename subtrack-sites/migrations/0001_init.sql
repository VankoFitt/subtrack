CREATE TABLE subscriptions (id TEXT PRIMARY KEY, name TEXT NOT NULL, cents INTEGER NOT NULL CHECK(cents >= 0), expires TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE settings (id INTEGER PRIMARY KEY CHECK(id=1), email TEXT NOT NULL DEFAULT '');
INSERT INTO settings(id) VALUES(1);
CREATE TABLE reminders (subscription_id TEXT NOT NULL, expires TEXT NOT NULL, days INTEGER NOT NULL, recipient TEXT NOT NULL, sent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(subscription_id, expires, days, recipient));
