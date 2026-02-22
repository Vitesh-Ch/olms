INSERT INTO designation (
  id,
  department,
  designation,
  is_deleted,
  created_timestamp
) VALUES (
  gen_random_uuid(), 
  'ALL',
  'ADA',
  false,
  now()
);

INSERT INTO designation (
  id,
  department,
  designation,
  is_deleted,
  created_timestamp
) VALUES (
  gen_random_uuid(), 
  'ALL',
  'DAO',
  false,
  now()
);
