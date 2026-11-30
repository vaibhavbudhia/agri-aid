-- Completes the resource-status schema used by the current model and adds review-only scheme entries.
ALTER TABLE resources ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
CREATE INDEX IF NOT EXISTS resources_active_idx ON resources (is_active);

INSERT INTO schemes (name, eligibility_rules, required_documents, description, is_active, last_updated)
SELECT v.name, v.rules::jsonb, v.docs, v.description, true, now()
FROM (VALUES
 ('PM-KISAN', '{}', ARRAY['Aadhaar number','Bank account details','Land record'], 'Income support for eligible landholding farmer families. Exclusions apply.'),
 ('Pradhan Mantri Fasal Bima Yojana (PMFBY)', '{}', ARRAY['Aadhaar number','Bank details','Land or crop-sowing record'], 'Crop insurance support for notified crops and areas. Confirm deadlines locally.'),
 ('Kisan Credit Card (KCC)', '{}', ARRAY['Identity proof','Land or crop documents','Bank details'], 'Short-term revolving credit for crop and allied activities through participating banks.'),
 ('Pradhan Mantri Kisan Maan Dhan Yojana', '{"maxLandSize":2}', ARRAY['Aadhaar number','Savings-bank account','Land record'], 'Contributory pension support for eligible small and marginal farmers; age and exclusion rules apply.'),
 ('Agriculture Infrastructure Fund', '{}', ARRAY['Project proposal','Identity proof','Bank details'], 'Financing support for eligible post-harvest and community-farming infrastructure.')
) AS v(name, rules, docs, description)
WHERE NOT EXISTS (SELECT 1 FROM schemes s WHERE s.name = v.name);
