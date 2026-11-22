-- Run once against your Neon database.
-- Adds an 'admin' value to user_role so platform admins show up as admins
-- (not "general user") in the role breakdown. Access is still controlled by
-- users.is_admin; this value is never self-assignable (it is not in
-- VALID_ROLES in app/api/user/[action]/route.ts).

ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'admin';
