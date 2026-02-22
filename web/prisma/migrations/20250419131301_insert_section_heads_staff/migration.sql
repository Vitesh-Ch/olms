-- Disable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff NO FORCE ROW LEVEL SECURITY;
ALTER TABLE staff DISABLE ROW LEVEL SECURITY;

--create SRASST_PP and SUPDT_PP staff
INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    gen_random_uuid(), 'SRASST_PP', NULL, NULL, '', NULL, NULL, 'SRASST_PP', NULL, 'ACTIVE',
    '', 'SRASST_PP', 'Welcome1!', 'STAFF', ARRAY['PESTICIDES_LEGACY_STATE_WRITE']::"Privilege"[], 'USERNAME_PASSWORD',
    false, '2025-04-19T14:10:31.167329', NULL
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    gen_random_uuid(), 'SUPDT_PP', NULL, NULL, '', NULL, NULL, 'SUPDT_PP', NULL, 'ACTIVE',
    '', 'SUPDT_PP', 'Welcome1!', 'STAFF', ARRAY['PESTICIDES_LEGACY_STATE_WRITE']::"Privilege"[], 'USERNAME_PASSWORD',
    false, '2025-04-19T14:10:31.167329', NULL
);

-- Enable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff FORCE ROW LEVEL SECURITY;