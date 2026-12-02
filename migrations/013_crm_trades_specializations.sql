-- Run once against your Neon database.
-- Two new CRM lanes, for the people and firms we hunt for the landing page's skilled trades and
-- specializations, plus an entity type so a row can be a company, a person or a startup.
--   persona 'skilled_trade'  -> section is the trade (e.g. 'Plumber')
--   persona 'specialization' -> section is the specialization (e.g. 'Renewable Energy Systems')
-- Nothing here is public: rows stay unlisted until an admin lists them.

DO $$
DECLARE c TEXT;
BEGIN
  FOR c IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'crm_companies'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) ILIKE '%persona%'
  LOOP
    EXECUTE format('ALTER TABLE crm_companies DROP CONSTRAINT %I', c);
  END LOOP;
END $$;

ALTER TABLE crm_companies
  ADD CONSTRAINT crm_companies_persona_check
  CHECK (persona IN ('supplier', 'architect', 'contractor', 'maintenance', 'labour', 'skilled_trade', 'specialization'));

ALTER TABLE crm_companies
  ADD COLUMN IF NOT EXISTS entity_type TEXT NOT NULL DEFAULT 'company';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_companies_entity_type_check') THEN
    ALTER TABLE crm_companies
      ADD CONSTRAINT crm_companies_entity_type_check CHECK (entity_type IN ('company', 'person', 'startup'));
  END IF;
END $$;

-- ---- Seed from rows we already hold (each is tagged in notes so it can be traced back) ----

-- Labour and maintenance rows are skilled-trade providers.
UPDATE crm_companies
SET persona = 'skilled_trade',
    section = 'Manpower Supply (Men & Women)',
    notes = trim(both E'\n' from COALESCE(notes, '') || E'\n[seeded to Skilled trades from Labour]')
WHERE persona = 'labour';

UPDATE crm_companies
SET persona = 'skilled_trade',
    section = 'Property Upkeep & Housekeeping',
    notes = trim(both E'\n' from COALESCE(notes, '') || E'\n[seeded to Skilled trades from Maintenance]')
WHERE persona = 'maintenance';

UPDATE crm_companies
SET persona = 'skilled_trade',
    section = 'Waterproofing',
    notes = trim(both E'\n' from COALESCE(notes, '') || E'\n[seeded to Skilled trades from Contractors]')
WHERE persona = 'contractor' AND name ~* 'waterproofing';

-- Specializations: firms whose business is plainly one of ours. Picked by hand from the supplier list.
UPDATE crm_companies SET persona = 'specialization', section = 'Renewable Energy Systems',
  notes = trim(both E'\n' from COALESCE(notes, '') || E'\n[seeded to Specializations from Suppliers]')
WHERE id IN (9336, 9346, 9347, 9370, 9371, 9372) AND persona = 'supplier';

UPDATE crm_companies SET persona = 'specialization', section = 'Sustainable Bricks',
  notes = trim(both E'\n' from COALESCE(notes, '') || E'\n[seeded to Specializations from Suppliers]')
WHERE id IN (6159, 9331, 9332, 9364, 9393) AND persona = 'supplier';

UPDATE crm_companies SET persona = 'specialization', section = 'Sustainable Materials R&D',
  notes = trim(both E'\n' from COALESCE(notes, '') || E'\n[seeded to Specializations from Suppliers]')
WHERE id IN (9365, 9366) AND persona = 'supplier';

UPDATE crm_companies SET persona = 'specialization', section = 'Urban Gardens',
  notes = trim(both E'\n' from COALESCE(notes, '') || E'\n[seeded to Specializations from Suppliers]')
WHERE id = 510 AND persona = 'supplier';
