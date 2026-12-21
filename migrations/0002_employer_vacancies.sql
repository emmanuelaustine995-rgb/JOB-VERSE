CREATE TABLE IF NOT EXISTS directory_employer_vacancies (
 id TEXT PRIMARY KEY NOT NULL,
 payload_json TEXT NOT NULL,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_employer_vacancies_updated ON directory_employer_vacancies(updated_at);
