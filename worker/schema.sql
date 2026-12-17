-- Padiway Pro API. Apply with: npx wrangler d1 execute padiway --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS licenses (
  key TEXT PRIMARY KEY,            -- public key, goes in data-key on the customer's site
  admin TEXT NOT NULL UNIQUE,      -- private token for the stats dashboard
  email TEXT,
  sites TEXT NOT NULL,             -- JSON array of domains, e.g. ["example.com"]
  status TEXT NOT NULL DEFAULT 'active', -- active | canceled
  source TEXT,                     -- manual | polar
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS hits (
  key TEXT NOT NULL, site TEXT NOT NULL, day TEXT NOT NULL, feature TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, site, day, feature)
);
CREATE TABLE IF NOT EXISTS ai_usage (
  key TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, day)
);
CREATE TABLE IF NOT EXISTS ai_cache (
  hash TEXT PRIMARY KEY, text TEXT NOT NULL, created INTEGER NOT NULL
);
