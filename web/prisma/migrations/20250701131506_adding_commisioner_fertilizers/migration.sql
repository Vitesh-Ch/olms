INSERT INTO designation (id, department, designation)
VALUES 
    (gen_random_uuid(), 'FERTILIZERS', 'C & DA');

-- Insert into staff_designation with corrected mappings

INSERT INTO staff_designation (id, staff_id, designation_id)
SELECT gen_random_uuid(), s.id, d.id
FROM staff s, designation d
WHERE s.mobile_number = '8331056001' AND d.designation = 'C & DA' AND d.department = 'FERTILIZERS';
