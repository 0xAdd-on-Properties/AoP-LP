-- Run once against your Neon database.
-- Adds the property_owner persona: someone listing/maintaining their own
-- individual property, distinct from a builder (projects + unit inventory)
-- and a dealer_broker (lists on behalf of other owners).

ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'property_owner';
