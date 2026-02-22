-- Disable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff NO FORCE ROW LEVEL SECURITY;
ALTER TABLE staff DISABLE ROW LEVEL SECURITY;

--update mao staff privileges
UPDATE staff
SET privileges = ARRAY[
  'SEEDS_LEGACY_CREATE',
  'SEEDS_LEGACY_DELETE',
  'PESTICIDES_LEGACY_DISTRICT_WRITE',
  'FERTILIZERS_LEGACY_CREATE'
]::"Privilege"[]
WHERE id IN (
  SELECT sd.staff_id
  FROM staff_designation sd
  JOIN designation d ON sd.designation_id = d.id
  WHERE d.designation = 'MAO' AND d.is_deleted = false AND sd.is_deleted = false
);

UPDATE staff
SET privileges = ARRAY[
  'SEEDS_LEGACY_UPDATE',
  'PESTICIDES_LEGACY_READ',
  'FERTILIZERS_LEGACY_READ'
]::"Privilege"[]
WHERE id IN (
  SELECT sd.staff_id
  FROM staff_designation sd
  JOIN designation d ON sd.designation_id = d.id
  WHERE d.designation = 'ADA' AND d.is_deleted = false AND sd.is_deleted = false
);

-- Enable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff FORCE ROW LEVEL SECURITY;