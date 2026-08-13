-- One-time hotfix for test/live Postgres when packages.approval_status is missing.
-- Run against the same DATABASE_URL the backend uses, then restart the API.
-- Safe to re-run (IF NOT EXISTS).

ALTER TABLE packages
  ADD COLUMN IF NOT EXISTS approval_status VARCHAR(20) NOT NULL DEFAULT 'published';

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'customer';

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE contact_messages
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'new';

ALTER TABLE contact_messages
  ADD COLUMN IF NOT EXISTS admin_notes TEXT;

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS payment_link VARCHAR(1000);

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(255);
