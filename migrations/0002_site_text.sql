-- Text that editors have retyped on the site ("Edit site"). One row per text and language;
-- pages show their built-in text for anything not listed here.
CREATE TABLE site_text (
  key TEXT NOT NULL,
  lang TEXT NOT NULL CHECK (lang IN ('en', 'zh')),
  value TEXT NOT NULL,
  html INTEGER NOT NULL DEFAULT 0,   -- 1 = keeps links and emphasis
  updated_by INTEGER REFERENCES users(id),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (key, lang)
);

-- Every change, so an edit can be put back
CREATE TABLE site_text_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL,
  lang TEXT NOT NULL,
  before TEXT,            -- NULL = was the built-in text
  after TEXT,             -- NULL = put back to the built-in text
  html INTEGER NOT NULL DEFAULT 0,
  user_id INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL
);
CREATE INDEX site_text_history_recent ON site_text_history (id DESC);
