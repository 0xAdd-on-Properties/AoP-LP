-- Run once against your Neon database.
-- CRM additions for the wider supplier hunt:
--   country        where the firm is based (defaults to India; set for overseas suppliers)
--   d2c            sells direct to consumers (domestic or global), shown as a tag
--   relevance_score 0-100, how useful the firm looks for AddonProp (higher is better), set by the importers
--   two new sources: the CapabilityNet / IndiaBUILD atlas and government registries.

DO $$
DECLARE c TEXT;
BEGIN
  FOR c IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'crm_companies'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) ILIKE '%laya_dataset%'
  LOOP
    EXECUTE format('ALTER TABLE crm_companies DROP CONSTRAINT %I', c);
  END LOOP;
END $$;

ALTER TABLE crm_companies
  ADD CONSTRAINT crm_companies_source_check
  CHECK (source IN ('laya_dataset', 'google_maps', 'web_research', 'capabilitynet', 'govt_registry'));

ALTER TABLE crm_companies
  ADD COLUMN IF NOT EXISTS country         TEXT NOT NULL DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS d2c             BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS relevance_score INTEGER;

CREATE INDEX IF NOT EXISTS crm_companies_relevance_idx ON crm_companies (relevance_score DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS crm_companies_d2c_idx ON crm_companies (d2c) WHERE d2c;
CREATE INDEX IF NOT EXISTS crm_companies_country_idx ON crm_companies (country);
