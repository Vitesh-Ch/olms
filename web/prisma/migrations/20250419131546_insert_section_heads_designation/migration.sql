-- insert designations for SRASST and SUPDT for PESTICIDES department
INSERT INTO designation (
  id,
  department,
  designation,
  is_deleted,
  created_timestamp
) VALUES (
  gen_random_uuid(), 
  'PESTICIDES',
  'SRASST_PP',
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
  'PESTICIDES',
  'SUPDT_PP',
  false,
  now()
);
