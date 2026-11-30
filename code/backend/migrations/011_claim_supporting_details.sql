-- The existing Claims form captures supporting details; persist them safely.
ALTER TABLE insurance_claims ADD COLUMN IF NOT EXISTS supporting_details TEXT;
CREATE INDEX IF NOT EXISTS claim_documents_claim_idx ON claim_documents (claim_id, uploaded_at DESC);
