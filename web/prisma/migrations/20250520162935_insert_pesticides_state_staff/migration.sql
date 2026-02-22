INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id, username, password)
VALUES (gen_random_uuid(), 'Y Anuradha', '9010859208', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'SRASST_1_PP', 'SRASST_1_PP', crypt('Welcome1!', gen_salt('bf', 8)));

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id, username, password)
VALUES (gen_random_uuid(), 'B.V.S Ramprasad', '7396898338', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'SRASST_2_PP', 'SRASST_2_PP', crypt('Welcome1!', gen_salt('bf', 8)));

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id, username, password)
VALUES (gen_random_uuid(), 'N Sarala', '8331056096', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'AO_PP', 'AO_PP', crypt('Welcome1!', gen_salt('bf', 8)));

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id, username, password)
VALUES (gen_random_uuid(), 'A Madduleti', '8331056047', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'ADA_PP', 'ADA_PP', crypt('Welcome1!', gen_salt('bf', 8)));

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id, username, password)
VALUES (gen_random_uuid(), 'M Vijaya Bharathi', '8331056022', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'JDA_PP', 'JDA_PP', crypt('Welcome1!', gen_salt('bf', 8)));

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id, username, password)
VALUES (gen_random_uuid(), 'V Sridhar', '8331056010', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'ADDLDA_PP', 'ADDLDA_PP', crypt('Welcome1!', gen_salt('bf', 8)));

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id, username, password)
VALUES (gen_random_uuid(), 'S Dilli Rao', '8331056001', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'CDA_PP', 'CDA_PP', crypt('Welcome1!', gen_salt('bf', 8)));

UPDATE staff
SET 
    emp_id = 'SUPDT_PP',
    name = 'Padmavathi',
    mobile_number = '7386921220',
    login_type = 'USERNAME_PASSWORD',
    role = 'STAFF',
    status = 'ACTIVE',
    password = crypt('Welcome1!', gen_salt('bf', 8))
WHERE username = 'SUPDT_PP';