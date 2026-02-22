INSERT INTO designation (
  id,
  department,
  designation,
  is_deleted,
  created_timestamp
) VALUES (
  gen_random_uuid(), 
  'ALL',
  'MAO',
  false,
  now()
);
