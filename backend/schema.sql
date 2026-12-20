CREATE TABLE IF NOT EXISTS price_observations (
  id BIGSERIAL PRIMARY KEY,
  item TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  price_toman BIGINT NOT NULL CHECK (price_toman > 0),
  unit TEXT NOT NULL DEFAULT 'kg',
  city TEXT,
  grade TEXT,
  method TEXT NOT NULL CHECK (method IN ('search-extracted','manual','feed')),
  snippet TEXT,
  retrieved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (item, source_url, price_toman, unit)
);
CREATE INDEX IF NOT EXISTS idx_obs_item_time ON price_observations(item, retrieved_at DESC);
CREATE TABLE IF NOT EXISTS refresh_log (
  id BIGSERIAL PRIMARY KEY, item TEXT NOT NULL, ok BOOLEAN NOT NULL, found INT NOT NULL DEFAULT 0, error TEXT, at TIMESTAMPTZ NOT NULL DEFAULT now()
);
