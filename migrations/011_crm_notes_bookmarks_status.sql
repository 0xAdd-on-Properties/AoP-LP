-- Run once against your Neon database.
-- Admin CRM collaboration: per-company comments (with the admin who wrote them),
-- per-admin bookmarks, and a connection status with who set it and when.
-- All admin-only; nothing here is read by a public route.

ALTER TABLE crm_companies
  ADD COLUMN IF NOT EXISTS connect_status     TEXT NOT NULL DEFAULT 'not_contacted'
    CHECK (connect_status IN ('not_contacted', 'contacted', 'in_talks', 'connected', 'not_interested')),
  ADD COLUMN IF NOT EXISTS status_updated_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS status_updated_at  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_contacted_at  TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS crm_comments (
  id          BIGSERIAL PRIMARY KEY,
  company_id  BIGINT NOT NULL REFERENCES crm_companies(id) ON DELETE CASCADE,
  author_id   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,                       -- snapshot so the name survives user changes
  kind        TEXT NOT NULL DEFAULT 'note' CHECK (kind IN ('note', 'status')),
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS crm_comments_company_idx ON crm_comments (company_id, created_at);

CREATE TABLE IF NOT EXISTS crm_bookmarks (
  company_id BIGINT  NOT NULL REFERENCES crm_companies(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (company_id, user_id)
);
CREATE INDEX IF NOT EXISTS crm_bookmarks_user_idx ON crm_bookmarks (user_id);

CREATE INDEX IF NOT EXISTS crm_companies_status_idx ON crm_companies (connect_status);
