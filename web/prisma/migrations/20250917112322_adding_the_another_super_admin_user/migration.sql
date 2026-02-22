	
--add super-admin user
INSERT INTO staff (id, name, mobile_number, gender, email, dob, photo, emp_id, address, status, official_email, username, password, role, privileges, login_type, is_deleted, created_timestamp)
VALUES (gen_random_uuid(), 'DAC Admin', NULL, 'MALE', 'dac-admin@gmail.com', '1985-06-15', '{}'::json, 'EMP005', 'dac admin address', 'ACTIVE', 'dac-admin@org.com', 'DAC_C&DA', 'Winter5%', 'ADMIN', ARRAY['SUPER']::"Privilege"[], 'USERNAME_PASSWORD', FALSE, NOW());