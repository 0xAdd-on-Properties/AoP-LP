-- Run once against your Neon database.
-- Admin-only CRM mirror: companies from the Laya dataset (Twenty CRM), Google Maps
-- and our own web research, grouped into sections, with a "listed" switch so nothing
-- appears publicly until we've spoken to the company and agreed the cities.
-- Nothing in this table is read by any public route.

CREATE TABLE IF NOT EXISTS crm_companies (
  id            BIGSERIAL PRIMARY KEY,
  external_id   TEXT NOT NULL UNIQUE,            -- twenty uuid, google place id, or dir:<id>
  name          TEXT NOT NULL,
  persona       TEXT NOT NULL DEFAULT 'supplier'
                CHECK (persona IN ('supplier', 'architect', 'contractor', 'maintenance', 'labour')),
  section       TEXT NOT NULL DEFAULT 'Other',   -- grouped category shown in the admin CRM
  categories    TEXT,                            -- raw category text from the source
  city          TEXT,
  state         TEXT,
  address       TEXT,
  phone         TEXT,
  website       TEXT,
  maps_url      TEXT,
  rating        NUMERIC(2,1),
  review_count  INTEGER,
  source        TEXT NOT NULL CHECK (source IN ('laya_dataset', 'google_maps', 'web_research')),
  source_ref    TEXT,                            -- url or query the row came from
  grade         TEXT,
  grade_score   DOUBLE PRECISION,
  stage         TEXT NOT NULL DEFAULT 'UNGRADED',
  listed        BOOLEAN NOT NULL DEFAULT FALSE,
  listed_cities TEXT[] NOT NULL DEFAULT '{}',
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS crm_companies_section_idx ON crm_companies (section);
CREATE INDEX IF NOT EXISTS crm_companies_city_idx ON crm_companies (UPPER(city));
CREATE INDEX IF NOT EXISTS crm_companies_source_idx ON crm_companies (source);
CREATE INDEX IF NOT EXISTS crm_companies_persona_idx ON crm_companies (persona);
