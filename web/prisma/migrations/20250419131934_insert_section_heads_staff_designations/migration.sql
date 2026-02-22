-- Disable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff NO FORCE ROW LEVEL SECURITY;
ALTER TABLE staff DISABLE ROW LEVEL SECURITY;

-- Insert SRASST_PP designation
INSERT INTO staff_designation (
  id,
  staff_id,
  designation_id,
  created_timestamp,
  updated_timestamp
)
SELECT
  gen_random_uuid(),
  s.id,
  d.id,  
  NOW(),
  NULL
FROM staff s
JOIN designation d ON d.designation = 'SRASST_PP' AND d.is_deleted = false
WHERE s.username = 'SRASST_PP'
  AND s.is_deleted = false;

-- Insert SUPDT_PP designation
INSERT INTO staff_designation (
  id,
  staff_id,
  designation_id,
  created_timestamp,
  updated_timestamp
)
SELECT
  gen_random_uuid(),
  s.id,
  d.id,  
  NOW(),
  NULL
FROM staff s
JOIN designation d ON d.designation = 'SUPDT_PP' AND d.is_deleted = false
WHERE s.username = 'SUPDT_PP'
  AND s.is_deleted = false;

-- Enable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff FORCE ROW LEVEL SECURITY;
