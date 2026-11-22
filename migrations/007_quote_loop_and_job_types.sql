-- Run once against your Neon database.
-- Adds architecture + property_maintenance job types and records which quote
-- a requester accepted (the start of a contract trail).

ALTER TABLE quotation_requests DROP CONSTRAINT IF EXISTS quotation_requests_service_type_check;
ALTER TABLE quotation_requests
  ADD CONSTRAINT quotation_requests_service_type_check
  CHECK (service_type IN ('construction', 'architecture', 'interior_design', 'renovation', 'property_maintenance'));

ALTER TABLE quotation_requests ADD COLUMN IF NOT EXISTS accepted_quote_id INTEGER REFERENCES quotes(id) ON DELETE SET NULL;
ALTER TABLE quotation_requests ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS decided_at TIMESTAMPTZ;
