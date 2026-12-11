-- The Worker creates these tables itself on first use; this file is for reference
-- or to run by hand:  npx wrangler d1 execute health-card-studio --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS cards (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, period TEXT, note TEXT,
  card_name TEXT, card_type TEXT, card TEXT, image TEXT,
  submitted TEXT NOT NULL, feedback TEXT DEFAULT '', starred INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS hits (ip TEXT, at INTEGER);
CREATE INDEX IF NOT EXISTS hits_ip ON hits (ip, at);
