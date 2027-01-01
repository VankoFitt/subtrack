CREATE TABLE reminder_job (id INTEGER PRIMARY KEY CHECK(id=1), nonce TEXT NOT NULL);
--> statement-breakpoint
INSERT INTO reminder_job VALUES(1,lower(hex(randomblob(32))));