-- First, delete dependent rows in the 'application' table
ALTER TABLE application NO FORCE ROW LEVEL SECURITY;
ALTER TABLE application DISABLE ROW LEVEL SECURITY;

DELETE FROM application
WHERE application_form_id IN (
  SELECT id
  FROM application_form
  WHERE name = 'FORM-III'
    AND type = 'RENEWAL'
    AND department = 'PESTICIDES'
    AND category NOT IN ('PCO', 'COMMERCIAL_PCO_NON_FUMIGATION')
);

-- Then, delete the target rows from 'application_form'
DELETE FROM application_form
WHERE name = 'FORM-III'
  AND type = 'RENEWAL'
  AND department = 'PESTICIDES'
  AND category NOT IN ('PCO', 'COMMERCIAL_PCO_NON_FUMIGATION');

ALTER TABLE application ENABLE ROW LEVEL SECURITY;
ALTER TABLE application FORCE ROW LEVEL SECURITY;