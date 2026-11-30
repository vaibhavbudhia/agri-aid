-- Complete profiles, listings, ledger entries, benefits, claims and admin workflows.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('farmer','provider','labourer','admin'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE farmer_profiles ADD COLUMN IF NOT EXISTS primary_crop VARCHAR(80);
ALTER TABLE farmer_profiles ADD COLUMN IF NOT EXISTS land_size DECIMAL(8,2);

ALTER TABLE schemes ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';
ALTER TABLE schemes ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE schemes ADD COLUMN IF NOT EXISTS last_updated TIMESTAMP NOT NULL DEFAULT now();
ALTER TABLE schemes ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT now();
ALTER TABLE schemes ADD COLUMN IF NOT EXISTS eligibility_criteria JSONB NOT NULL DEFAULT '{}'::jsonb;
UPDATE schemes SET eligibility_criteria=eligibility_rules WHERE eligibility_criteria='{}'::jsonb AND eligibility_rules IS NOT NULL;

ALTER TABLE scheme_applications ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT now();
ALTER TABLE scheme_applications ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT now();
CREATE UNIQUE INDEX IF NOT EXISTS scheme_applications_farmer_scheme_idx ON scheme_applications(farmer_id, scheme_id);

ALTER TABLE insurance_claims ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP;
ALTER TABLE insurance_claims ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT now();
ALTER TABLE insurance_claims DROP CONSTRAINT IF EXISTS insurance_claims_status_check;
ALTER TABLE insurance_claims ADD CONSTRAINT insurance_claims_status_check CHECK (status IN ('draft','submitted','documents_pending','under_review','approved','rejected'));
CREATE INDEX IF NOT EXISTS insurance_claims_farmer_idx ON insurance_claims(farmer_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS schemes_active_idx ON schemes(is_active, name);

CREATE TABLE IF NOT EXISTS labour_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  work_type VARCHAR(80) NOT NULL,
  available_from DATE NOT NULL,
  available_to DATE NOT NULL,
  location_name VARCHAR(120),
  region VARCHAR(100),
  wage_per_day DECIMAL(10,2),
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  CHECK (available_to >= available_from)
);
CREATE INDEX IF NOT EXISTS labour_offers_search_idx ON labour_offers(is_active,region,available_from,available_to);

CREATE INDEX IF NOT EXISTS resources_provider_idx ON resources(provider_id);
CREATE INDEX IF NOT EXISTS bookings_resource_window_idx ON bookings(resource_id, start_time, end_time) WHERE status='accepted';
