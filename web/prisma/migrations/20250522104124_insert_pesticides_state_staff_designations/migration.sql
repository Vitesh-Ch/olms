-- Insert designations into the designation table
INSERT INTO designation (id, department, designation)
VALUES 
    (gen_random_uuid(), 'PESTICIDES', 'C & DA'),
    (gen_random_uuid(), 'PESTICIDES', 'Addl. Director of Agriculture (Pesticides)'),
    (gen_random_uuid(), 'PESTICIDES', 'Joint Director of Agriculture (Pesticides)'),
    (gen_random_uuid(), 'PESTICIDES', 'Assistant Director of Agriculture (Pesticides)'),
    (gen_random_uuid(), 'PESTICIDES', 'Agricultural Officer (Pesticides)'),
    (gen_random_uuid(), 'PESTICIDES', 'Senior Office Assistant-I (O/o C & DA)'),
    (gen_random_uuid(), 'PESTICIDES', 'Senior Office Assistant-II (O/o C & DA)');

-- Insert into staff_designation with corrected mappings
INSERT INTO staff_designation (id, staff_id, designation_id)
SELECT gen_random_uuid(), s.id, d.id
FROM (
    VALUES 
        ('ADDLDA_PP', 'Addl. Director of Agriculture (Pesticides)'),
        ('JDA_PP', 'Joint Director of Agriculture (Pesticides)'),
        ('AO_PP', 'Agricultural Officer (Pesticides)'),
        ('SRASST_1_PP', 'Senior Office Assistant-I (O/o C & DA)'),
        ('SRASST_2_PP', 'Senior Office Assistant-II (O/o C & DA)'),
        ('ADA_PP', 'Assistant Director of Agriculture (Pesticides)'),
        ('CDA_PP', 'C & DA'),
        ('SUPDT_PP', 'C & DA')
) AS mappings(emp_id, designation)
JOIN staff s ON s.emp_id = mappings.emp_id
JOIN designation d ON d.designation = mappings.designation;