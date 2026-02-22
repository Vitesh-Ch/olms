-- 1. Insert new staff member
INSERT INTO staff (
    id, 
    name, 
    mobile_number, 
    login_type, 
    role, 
    status, 
    emp_id, 
    username, 
    password
)
VALUES (
    gen_random_uuid(), 
    'V V Vijaya Lakshmi', 
    '8331056002', 
    'USERNAME_PASSWORD', 
    'STAFF', 
    'ACTIVE', 
    'ADDLDA_FCO', 
    'ADDLDA_FCO', 
    crypt('Agri@123', gen_salt('bf', 8))
);

-- 2. Map the staff to the existing designation
INSERT INTO staff_designation (id, staff_id, designation_id)
SELECT 
    gen_random_uuid(), 
    s.id, 
    d.id
FROM staff s
JOIN designation d 
    ON d.designation = 'Addl. Director of Agriculture (Fertilizers)'
WHERE s.emp_id = 'ADDLDA_FCO';
