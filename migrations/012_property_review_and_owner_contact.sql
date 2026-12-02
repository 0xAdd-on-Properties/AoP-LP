-- Run once against your Neon database.
-- Listings submitted by non-admins now wait for admin approval (status 'draft' = pending review),
-- and listers can record the real owner's contact privately. These columns are NEVER returned by
-- any public endpoint.

ALTER TABLE properties
  ADD COLUMN IF NOT EXISTS owner_contact_name  TEXT,
  ADD COLUMN IF NOT EXISTS owner_contact_phone TEXT,
  ADD COLUMN IF NOT EXISTS internal_notes      TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_by         INTEGER REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at         TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS properties_status_idx ON properties (status);
