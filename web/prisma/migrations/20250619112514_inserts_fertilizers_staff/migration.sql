INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id, username, password)
VALUES 
(gen_random_uuid(), 'G.Venkateswara Rao', '8331056021', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'DDA_FCO', 'DDA_FCO', crypt('Agri@123', gen_salt('bf', 8))),
(gen_random_uuid(), 'M.Prem Sekhar', '8331864874', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'ADA_FCO', 'ADA_FCO', crypt('Agri@123', gen_salt('bf', 8))),
(gen_random_uuid(), 'B.V.Suresh Reddy', '8331056086', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'AO_FCO', 'AO_FCO', crypt('Agri@123', gen_salt('bf', 8))),
(gen_random_uuid(), 'M. Hidayuthulla Baig', '8331056118', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'SUPDT_FCO', 'SUPDT_FCO', crypt('Agri@123', gen_salt('bf', 8))),
(gen_random_uuid(), 'P.Kesava Rao', '6305417952', 'USERNAME_PASSWORD', 'STAFF', 'ACTIVE', 'SOA_FCO', 'SOA_FCO', crypt('Agri@123', gen_salt('bf', 8)));


insert into designation(id, department, designation) values (gen_random_uuid(), 'FERTILIZERS', 'Deputy Director of Agriculture (Fertilizers)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'FERTILIZERS', 'Assistant Director of Agriculture (Fertilizers)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'FERTILIZERS', 'Agricultural Officer (Fertilizers)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'FERTILIZERS', 'Superintendent (Fertilizers)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'FERTILIZERS', 'Senior Office Assistant (Fertilizers)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'FERTILIZERS', 'Joint Director of Agriculture (Fertilizers)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'FERTILIZERS', 'Addl. Director of Agriculture (Fertilizers)');

-- Insert into staff_designation with corrected mappings
INSERT INTO staff_designation (id, staff_id, designation_id)
SELECT gen_random_uuid(), s.id, d.id
FROM (
    VALUES 
        ('ADDLDA_PP', 'Addl. Director of Agriculture (Fertilizers)'),
        ('JDA_SEEDS', 'Joint Director of Agriculture (Fertilizers)'),
        ('DDA_FCO', 'Deputy Director of Agriculture (Fertilizers)'),
        ('AO_FCO', 'Agricultural Officer (Fertilizers)'),
        ('ADA_FCO', 'Assistant Director of Agriculture (Fertilizers)'),
        ('SOA_FCO', 'Senior Office Assistant (Fertilizers)'),
        ('SUPDT_FCO', 'Superintendent (Fertilizers)')
) AS mappings(emp_id, designation)
JOIN staff s ON s.emp_id = mappings.emp_id
JOIN designation d ON d.designation = mappings.designation;

