-- Disable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff NO FORCE ROW LEVEL SECURITY;
ALTER TABLE staff DISABLE ROW LEVEL SECURITY;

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
  ON j.mandal_code = SPLIT_PART(s.username, 'MAO_', 2)
CROSS JOIN (
  SELECT id FROM designation WHERE designation = 'MAO' AND is_deleted = false
) d
WHERE s.username LIKE 'MAO_%'
  AND s.is_deleted = false
  AND j.is_deleted = false;


-- Enable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff FORCE ROW LEVEL SECURITY;