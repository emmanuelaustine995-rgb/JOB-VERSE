CREATE TABLE IF NOT EXISTS site_visitor_counter (
 id TEXT PRIMARY KEY NOT NULL,
 total INTEGER NOT NULL CHECK(total >= 10000000),
 updated_at TEXT NOT NULL
);
INSERT OR IGNORE INTO site_visitor_counter (id,total,updated_at)
VALUES ('global',10000000,datetime('now'));
