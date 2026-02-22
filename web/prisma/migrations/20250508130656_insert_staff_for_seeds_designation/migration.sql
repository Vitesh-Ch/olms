--insert new seeds designations

insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Addl. Director of Agriculture');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Joint Director of Agriculture (Seeds)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Deputy Director of Agriculture (Seeds)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Assistant Director of Agriculture (SRC)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Agricultural Officer(SRC)-I');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Agricultural Officer(SRC)-II');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Superintendent');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Senior Office Assistant');

INSERT INTO staff_designation (id, staff_id, designation_id)
SELECT gen_random_uuid(), s.id, d.id
FROM (
    VALUES 
        ('ADDLDA_SEEDS', 'Addl. Director of Agriculture'),
        ('JDA_SEEDS', 'Joint Director of Agriculture (Seeds)'),
        ('DDA_SEEDS', 'Deputy Director of Agriculture (Seeds)'),
        ('ADA_SRC', 'Assistant Director of Agriculture (SRC)'),
        ('AO_SRC_I', 'Agricultural Officer(SRC)-I'),
        ('AO_SRC_II', 'Agricultural Officer(SRC)-II'),
        ('SUPDT_SRC', 'Superintendent'),
        ('SOA_SRC', 'Senior Office Assistant')
) AS mappings(emp_id, designation)
JOIN staff s ON s.emp_id = mappings.emp_id
JOIN designation d ON d.designation = mappings.designation;