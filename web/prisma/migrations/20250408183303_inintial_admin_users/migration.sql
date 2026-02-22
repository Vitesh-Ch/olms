--make mobile number and username optional
ALTER TABLE staff ALTER COLUMN mobile_number DROP NOT NULL;
ALTER TABLE staff ALTER COLUMN username DROP NOT NULL;

--add super-admin user
INSERT INTO staff (id, name, mobile_number, gender, email, dob, photo, emp_id, address, status, official_email, username, password, role, privileges, login_type, is_deleted, created_timestamp)
VALUES (gen_random_uuid(), 'Super Admin', NULL, 'MALE', 'super-admin@gmail.com', '1985-06-15', '{}'::json, 'EMP001', 'super admin address', 'ACTIVE', 'super-admin@org.com', 'super-admin', 'Winter5%', 'ADMIN', ARRAY['SUPER']::"Privilege"[], 'USERNAME_PASSWORD', FALSE, NOW());