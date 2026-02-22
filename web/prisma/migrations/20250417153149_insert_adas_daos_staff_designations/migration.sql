-- Disable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff NO FORCE ROW LEVEL SECURITY;
ALTER TABLE staff DISABLE ROW LEVEL SECURITY;

--create ada staff designations
INSERT INTO staff_designation (
  id,
  staff_id,
  designation_id,
  jurisdiction_id,
  created_timestamp,
  updated_timestamp
)
SELECT
  gen_random_uuid(),
  s.id,
  d.id,  
  j.id,
  NOW(),
  NULL
FROM staff s
JOIN jurisdiction j
  ON j.division_code = SPLIT_PART(s.emp_id, 'ADA_', 2)
  AND j.mandal_code IS NULL
  AND j.district_code IS NOT NULL
CROSS JOIN (
  SELECT id FROM designation WHERE designation = 'ADA' AND is_deleted = false
) d
WHERE s.emp_id LIKE 'ADA_%'
  AND s.is_deleted = false
  AND j.is_deleted = false;

--create dao staff designations
INSERT INTO staff_designation (
  id,
  staff_id,
  designation_id,
  jurisdiction_id,
  created_timestamp,
  updated_timestamp
)
SELECT
  gen_random_uuid(),
  s.id,
  d.id,  
  j.id,
  NOW(),
  NULL
FROM staff s
JOIN jurisdiction j
  ON j.district_code = SPLIT_PART(s.emp_id, 'DAO_', 2)
  AND j.mandal_code IS NULL
  AND j.division_code IS NULL
CROSS JOIN (
  SELECT id FROM designation WHERE designation = 'DAO' AND is_deleted = false
) d
WHERE s.emp_id LIKE 'DAO_%'
  AND s.is_deleted = false
  AND j.is_deleted = false;

-- Enable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff FORCE ROW LEVEL SECURITY;