-- Run once against your Neon database.
-- Service-provider profile: which trades a provider does, which cities they
-- cover, and how to reach them. Phone / company name are mirrored onto the
-- users row so accepted quotes can reveal contact details.

CREATE TABLE IF NOT EXISTS service_provider_profiles (
  user_id          INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  business_name    TEXT,
  trades           TEXT[] NOT NULL DEFAULT '{}',
  cities           TEXT[] NOT NULL DEFAULT '{}',
  whatsapp         TEXT,
  rate_note        TEXT,
  experience_years INTEGER,
  crew_size        INTEGER,
  about            TEXT,
  verified         BOOLEAN NOT NULL DEFAULT false,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
