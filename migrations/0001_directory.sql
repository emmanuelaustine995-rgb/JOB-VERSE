CREATE TABLE IF NOT EXISTS directory_platforms (
 id TEXT PRIMARY KEY NOT NULL,
 payload_json TEXT NOT NULL,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_directory_platforms_updated ON directory_platforms(updated_at);
CREATE TABLE IF NOT EXISTS directory_submissions (
 id TEXT PRIMARY KEY NOT NULL,
 payload_json TEXT NOT NULL,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_directory_submissions_created ON directory_submissions(created_at);
CREATE TABLE IF NOT EXISTS directory_link_reports (
 id TEXT PRIMARY KEY NOT NULL,
 payload_json TEXT NOT NULL,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_directory_reports_created ON directory_link_reports(created_at);
CREATE TABLE IF NOT EXISTS directory_notification_log (
 notification_key TEXT PRIMARY KEY NOT NULL,
 sent_at TEXT NOT NULL,
 email_id TEXT
);
CREATE INDEX IF NOT EXISTS idx_directory_notifications_sent ON directory_notification_log(sent_at);
