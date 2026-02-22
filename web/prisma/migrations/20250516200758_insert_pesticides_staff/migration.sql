-- insert ADA pesticides
INSERT INTO designation(id, department, designation)
VALUES('7b8c61a8-d188-4fd9-a908-be0d75fa9ce6', 'PESTICIDES', 'ADA');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056168'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c9f6ba0f-813e-41b6-818e-5dd54bc9ffbe', 'T. Bhavani Shankara Rao', '8331056168', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_519'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'f9afb7dc-9fc9-4368-9933-7e78d38f5bc1',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056257'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3bb1e255-e79e-4f30-a627-f4c65b8433ec', 'R.Annapurna', '8331056257', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_521'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'db26d4c9-0402-456f-a5de-8b018f5d4203',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056477'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '848bb4d0-8bf6-42ff-879c-40cd06a4e424', 'CH SURESH', '8331056477', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_520'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '9c4c2ed0-388d-4f20-9fb6-acb0130a5494',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056475'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '9a3657fc-bff2-4b13-89d0-bb34ef54c415', 'M.S. Vasanth Kumari', '8331056475', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_744'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '95ddac8f-5c77-4dcf-be42-fcca93e75a49',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8555017676'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6198304b-9e74-4dba-87e6-27350bef3a72', 'G.V.Vijaya Kumar', '8555017676', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_745'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'db960311-478f-48df-9d07-733453aa6274',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056861'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3c51b925-986d-436b-b893-266fc6790824', 'A N V Anitha Bhanu', '8331056861', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_749'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'd9086806-435a-469d-b012-5ff1c9032051',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8464959370'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '12ef94ad-d051-4d4b-9d02-6b726e6cc0bc', 'Smt. G.B.P. PRAVEENA', '8464959370', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_750'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'a50fa747-3dd0-4162-9b85-33df66aabf10',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056905'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '661e764d-c668-4a52-bfa5-70e11898ceeb', 'Ch.Ravi kumar', '8331056905', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_751'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '4c3c3dc4-d35f-4e7a-920e-ef725e19ea01',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057048'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2d85a092-2bf5-4ce9-a397-1de55b2c8319', 'B Efrayim', '8331057048', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_517'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'baf1b5ad-8b5e-4dbd-9532-043a64597fe5',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057178'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'eb9a15ca-3c21-4602-b19b-07da8ae80d51', 'G Dhanunjaya Reddy', '8331057178', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_752'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '623a911a-be9f-4b07-b879-7b65ab09df3f',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9290203861'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2d031f1a-ef5d-4043-be60-eb55f5803ade', 'A.Sree Devi', '9290203861', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_503'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'f7f38359-d1b6-4e51-8ef3-d2d237512c5f',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057289'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0f02272b-78f5-484c-b28b-d84e1e56ce45', 'M.MADHAVI', '8331057289', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_504'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '0f18e0a8-db21-4548-8e25-5fbe2cbaf95f',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9573817785'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'fb8211e8-af85-41d3-90d5-cefd134f8e71', 'Syed Majeed Ahmed', '9573817785', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_ADA_753'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'fcc7076f-9f5b-4b85-964e-d18cf000d9fc',
    final_staff.id,
    '7b8c61a8-d188-4fd9-a908-be0d75fa9ce6',
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert AO Technical

INSERT INTO designation(id, department, designation)
VALUES('4adffb6a-7948-4ed8-b341-415a7f946542', 'PESTICIDES', 'AO Technical');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056174'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '10aa3a89-603f-4be1-92dc-934eb8bef409', 'L. Muralidhar', '8331056174', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_519'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '57f6b781-904c-4e9e-b640-282dfe43f8f2',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056279'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4ea9fb91-ea6e-44f1-9317-033a576afa2c', 'B.Madhavi', '8331056279', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_521'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '1aded501-f9d6-4f4a-a1ba-8398cfabc378',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056280'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'fc084442-ffdc-44f4-b474-b74c4b722891', 'S.RAVEENDRANATH', '8331056280', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_743'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'cdf1249b-bcf2-4912-b9e9-7f8a3e076a09',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056477'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'a8b1fe76-a303-4402-b754-f9f20c644467', 'CH SURESH', '8331056477', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_520'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'a8166bf6-fea1-44b5-adc5-5703bcb46cd3',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056471'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4419304e-92bb-4d4e-a83c-1786566e62be', 'N. Sarojini Devi', '8331056471', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_744'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '8f8e5853-55ac-47f4-956d-98089cf7f233',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056468'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f76da948-f9e8-41cc-bc31-5ca91228bc88', 'G.Surya Prakash', '8331056468', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_745'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'f96f3062-a01e-4a03-8daa-6c9d2ce1155d',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8500644469'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3a0076cf-50b4-4787-93e4-4f023f12c258', 'R.Dakshayani', '8500644469', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_505'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '01ae491a-6383-4afc-a2fd-c67f7bfbb10d',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056506'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '06faafe8-ee9a-459e-8d00-188067f2eeff', 'A. Gayatri Devi', '8331056506', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_746'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '1b3556e7-dbe1-40c1-84f5-cb4b088d6f35',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056507'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '7fbe6dfc-b3f3-47dd-b500-8b0dee8df435', 'V.Muralidhar', '8331056507', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_747'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '207e0e42-3763-440d-b03c-a9b6f52d47b5',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9985062700'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '16f358c5-97e1-48c7-be97-82ddeaf57864', 'K. Krishna Kanth', '9985062700', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_523'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '95df0a79-6942-432b-b643-bf15f35ef2a9',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056774'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4a806e0e-a3d6-4655-921f-be029ce3677e', 'P. NAGA PRASUNA', '8331056774', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_748'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '59447bba-8805-4b72-aaf3-533d55c6525d',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056865'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '300293d9-a35f-40e1-9c74-852d51ed700f', 'C.Shantha', '8331056865', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_510'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '5c3d56ec-6aee-4c16-b3f4-0e137ba38924',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9491473017'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b110cbb5-65eb-465b-8031-a2f6fc4d1e91', 'K.Srinivasa Rao', '9491473017', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_749'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'b5bb6fd6-b481-4007-9aad-4ea9e54348f5',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056914'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f35ca19e-71df-4333-bce2-da8e1ed47b65', 'O.S. Sunil Kumar', '8331056914', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_506'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'e5dbf306-ce5a-4f06-a352-836df132d81a',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9030152623'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6b82ce2a-cc73-4fa9-af06-99009331d528', 'A.Tirumala Rao', '9030152623', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_750'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '03f0fe5d-c578-4dd7-89fd-0413cf0a7b60',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056911'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'bdf0e082-7f20-43dd-be3c-807808803fb4', 'P.Priya darshini', '8331056911', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_751'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'ac73a13c-a91f-4ebe-973b-abedcdf11460',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057054'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'df739f6a-f8b0-4b50-a248-1d58d894b3b6', 'Sri V V Ramesh', '8331057054', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_517'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '06836c4d-57d6-43e5-8a13-c18336a150ba',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057182'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '023864ba-43ed-4b8d-947b-e2c1111b6e7a', 'Ch.Srinivasulu', '8331057182', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_515'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '0a1b8d47-6c44-445e-8531-bc47f87ff8a6',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441028162'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e327cfea-6c20-46f5-9942-74005aab9e29', 'J Sasikala', '9441028162', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_752'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'dfa718df-9525-46c2-8021-0c66a2c3574a',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8125278088'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'dcf83dd3-dfa0-40c8-a0ec-8ce60d3f6b52', 'G.Sujatha', '8125278088', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_503'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '2dba3fa2-4d78-4e82-8316-c69fd84798c7',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6303678984'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2639e7e1-8138-47cf-968f-318a54bc9459', 'S.Govardhan', '6303678984', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_504'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '1b52d131-b246-4fa6-8251-03f7e2dec16d',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057386'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '155d7550-6721-4570-b731-d6336265b9f9', 'S.Saritha', '8331057386', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_753'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '65810bcb-4237-49f7-9217-d4a501fde6c3',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9949135222'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '25e3cfbf-6d29-4f31-a1f9-db67a4a7f512', 'S.ALLIPEER', '9949135222', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_511'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '4af6569f-0000-4b16-b184-bf7c507918f4',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9000900273'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '5609ea8a-0148-4aa3-9fba-b3068f1f80e1', 'S.Ayub Basha', '9000900273', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_755'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'e13720e4-abb7-4cdc-9357-3a6e8dbd5028',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057719'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '184e8cb7-3fd1-418a-ba38-fa8624c4a9df', 'A. Venkata Kumar', '8331057719', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_502'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '017af06f-8bae-41f3-bb74-a415c6ad5d05',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057715'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '89bd94bd-b548-4e26-bf86-0eb8113e424c', 'E.Parvathi', '8331057715', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_AOT_754'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'b8e8e591-f6ed-4bca-8b43-54255b583179',
    final_staff.id,
    '4adffb6a-7948-4ed8-b341-415a7f946542',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert DDA Pesticides

INSERT INTO designation(id, department, designation)
VALUES('d411c306-ad45-4e99-9580-51cf1b86fd52', 'PESTICIDES', 'DDA');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056015'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f5669595-6b0e-4b9b-9d89-c4da66ed476d', 'Z.Venkateswara Rao', '8331056015', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_DDA_523'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '3428ae4a-b5a0-480c-a1d5-39a9d0bce5f4',
    final_staff.id,
    'd411c306-ad45-4e99-9580-51cf1b86fd52',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056859'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '711cc6bc-0fca-4722-b947-ee32c144c20c', 'D M F Vijaya Kumari', '8331056859', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_DDA_749'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '074e8f9a-35f5-4f93-8d9b-b5a378605832',
    final_staff.id,
    'd411c306-ad45-4e99-9580-51cf1b86fd52',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

--insert JOA Pesticides

INSERT INTO designation(id, department, designation)
VALUES('cc20cbe6-4d7c-46c6-8830-51065f636b15', 'PESTICIDES', 'Junior Office Assistant (O/o DAO)');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9492806289'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6355d798-7ebc-4b24-9e32-59dac8896d07', 'K.Koumudi', '9492806289', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_747'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'a80cbdb3-1290-4555-8a14-73cf11543789',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9700578559'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '9b3c28e6-76e6-4a36-bf6e-ccda14c9a172', 'YVS. Prasada Rao', '9700578559', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_506'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'e7f57252-9c1a-4163-9bfc-b90e3b22ab67',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9160213999'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2998c5df-a6e5-491b-8d8f-a895caffd86e', 'V.V.B.KANAKASENA RAO', '9160213999', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_750'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '717ba70b-955b-4a49-b325-9f4959f580f5',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7842399399'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '13cc3b2a-2df9-4f3b-b863-9b142471301f', 'Sri Naidu. Srinivasa Reddy', '7842399399', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_750'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'ec61de93-6bc3-41a9-bbac-17156fb27913',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9398099023'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '794cfd57-8521-4cf5-954e-4e7afc3847c3', 'K.Venkatalakshmi', '9398099023', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_751'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '45597ad9-e69d-49ac-92ec-32a51424c4d8',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9949919464'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b7ffbc58-3e06-45df-962e-571a6965fcd0', 'Smt O V Chaithanya', '9949919464', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_517'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'aaf8d8e1-89f4-472b-a0b5-1960f2ea939b',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9493629618'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '5489a021-879f-4846-947c-483032491a9b', 'B Lalith Kumar', '9493629618', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_752'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '4453275c-237c-4585-9fc2-b74918670633',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9573665682'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '66be119e-c02a-4e4e-bbb6-b57ff8c403ff', 'A.RAJASEKHAR', '9573665682', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_504'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '80c274ea-cc8f-4d14-895c-c12523bdfb22',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9966486986'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f28cb2a8-00f2-4660-9de9-e62baf735c8e', 'N.Rakesh', '9966486986', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_JOA_502'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '58597cf4-192f-40cc-a061-03597e1cdc0f',
    final_staff.id,
    'cc20cbe6-4d7c-46c6-8830-51065f636b15',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert SOA Pesticides

INSERT INTO designation(id, department, designation)
VALUES('5d7ffeec-64fa-440d-b093-3816c70e9409', 'PESTICIDES', 'Senior Office Assistant (O/o DAO)');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8464928678'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '14cc2ecd-6a8d-42f7-818c-edcf93f767d1', 'K.Jayarao', '8464928678', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_519'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '7c1d09b3-1741-4a61-b5e5-892a20020853',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9492546566'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '56d258a1-5ff3-4733-9edd-6af61e544f79', 'N.Neeladri Naidu', '9492546566', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_521'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'e6ef95dc-26ed-4882-96b3-9ed28abcd059',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6305979976'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '316869b8-8bb6-48b6-877c-f251a49e74f6', 'B. RATNAMALA', '6305979976', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_743'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '481f8b40-6d83-4435-b997-0f2fd3d5b1ee',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9989336953'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6d0dfeb7-1ee5-46f7-b3f9-bf06998a565c', 'K SATYANARAYANA', '9989336953', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_520'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '03af244d-5e3e-436f-9a29-f15b598bc03a',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9705702617'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f73ff577-2f32-4a4d-b4b9-ea30bed999c2', 'N. RAVI KUMAR', '9705702617', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_744'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '228a3127-e008-445b-a564-72d7df5b2431',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7893097168'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f49e058a-596b-489f-a91e-43fe1402b2b8', 'P.Kiran Kumar', '7893097168', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_745'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'ee66c5f5-7c6f-45c8-b6ce-9277f5066480',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9177271774'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ebcdc107-b3c6-4cc2-b3d3-d94e1c80e03f', 'K.Venkateswara Rao', '9177271774', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_505'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'b6b43218-56b2-4c23-b2b1-494bc41f220e',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9533751885'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '78a8d8a2-1d26-464b-89fa-a15d68b2b332', 'K. Srinivasa Rao', '9533751885', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_746'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'df62eb2c-dddb-49f0-ad6e-1000307a6b41',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9398512258'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '208bd443-311a-4551-b9ff-51343f17a2f5', 'K.Vijaya Raju', '9398512258', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_523'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '19e6bbf8-ff5c-48d8-a71e-a1a5b0da7921',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441276373'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4d1b8b70-66a9-47d3-ab6a-d7bf1ab01640', 'V.PADMAVATHI', '9441276373', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_748'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'c6870371-36b3-41ab-b0b4-b2aa972f5b4e',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9885636344'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd8527ca8-71b3-4dac-9313-f71058dfbe90', 'M.Sri Hari Babji', '9885636344', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_510'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '6d479223-cbc8-4822-8dfc-4e550d41131d',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9398029541'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b591a61c-f1a6-4585-b99e-9bcb5e97f5a4', 'K.Kalyan Chakravarthy', '9398029541', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_749'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'a5e1013d-f1f3-404c-a692-0d1034547e49',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440835131'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'a99a7a04-e4ce-4b52-aed0-54286d74ad40', 'B.Srinivas singh', '9440835131', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_751'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'f0908f80-cb43-4add-aba4-5c2ed0bce6fa',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9059523098'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '461833c7-3774-473c-9f65-fbbac620e271', 'N.V.Dayababu', '9059523098', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_515'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'e62348c5-16c0-4273-b271-c9879655d625',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441040178'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '022ff085-c5f9-4528-9424-9eea8988e011', 'K Balamurugan', '9441040178', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_503'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '0672dcd5-a451-427f-a328-8f74f9bc94f7',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441207986'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6aeb16ee-1a21-4347-bc04-6f4d0f29505d', 'G.Nageswar Rao', '9441207986', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_753'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '5b757328-8ba9-448d-bc5f-8c1476e0a3d3',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9381556402'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'bd779316-d0ec-46f6-8db3-b8864981d960', 'D.Aruna Devi', '9381556402', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_511'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'cce9af75-f7a1-44ee-8432-4f89c5186772',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9989303882'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '5b3a3382-dbca-4af0-9ec4-8455417d63c6', 'M.Sri Hari', '9989303882', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_755'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '49457fba-119d-4b70-8c62-f8d1e454f65b',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9490121371'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '9424cc2c-1236-47aa-9c54-8abe38b3a147', 'G.Phalguna', '9490121371', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SOA_754'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '60a32c13-71ca-4af9-894b-76ae6f23c30a',
    final_staff.id,
    '5d7ffeec-64fa-440d-b093-3816c70e9409',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert SUPDT Pesticides
INSERT INTO designation(id, department, designation)
VALUES('842837f5-681d-430e-b174-14a3e547784c', 'PESTICIDES', 'Superintendent (O/o DAO)');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9490344103'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0d9aa8a8-d780-44df-b868-eaf8260aa20d', 'T. Ravi Kumar', '9490344103', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_519'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '80d6c09c-4470-4a6d-a450-4c9246056d56',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440706703'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '39c387c3-97b9-49ce-8fef-0660309dddad', 'PSV Prasad Rao', '9440706703', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_521'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '7728819a-1543-46e8-904b-cb3023c0cd49',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9704435170'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd4367060-f457-45a1-b58f-6f4f4ba48e34', 'P.POLINAIDU', '9704435170', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_745'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '059f9a22-83a0-4830-945a-2d05ef3fabbc',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9989619092'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e14a9fb9-2771-440b-bb43-0ab66ab2acbc', 'M. M. Shah', '9989619092', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_746'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '2eca3a86-4c20-4c49-821f-54718e4ad63c',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7981884935'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f7558b5b-d7b3-41f6-9868-e40af8c724f4', 'B.N.R.M. Manjari', '7981884935', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_523'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '206dbd28-2ccf-47d9-b9ea-84dca9e4ce9e',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9290203861'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '523f7e55-9460-4e52-b8bb-c7aa86a9fc1d', 'A.Sree Devi', '9290203861', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_510'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'a11a9dd4-0d73-48c5-b281-58c92992a0d5',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9030623579'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '8e2128b1-9765-42b5-841f-76078d1e7cdf', 'B. Rajandra Singh', '9030623579', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_749'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'a8709402-f4ce-4bdc-bbf3-f276deb2ba50',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9493447517'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ea57cc0c-db67-4608-8ef7-ebe969f4597e', 'A. Sarth Babu', '9493447517', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_506'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '650f0bde-0b3c-4250-acbb-5eabde209fdb',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8121492135'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c4e824fb-3391-4085-b33e-d4c7d031d59d', 'M.sowjanya', '8121492135', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_751'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'c45551b9-65d8-4ccb-986b-7e43b7ef99af',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9550337101'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b2776efd-c953-4a3b-bc2d-3c22aac639d9', 'Sri M Venkateswara Rao', '9550337101', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_517'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '3b9b196d-7dea-43fc-b1d5-2239d5918012',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7893498664'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3f18a628-67c8-421c-a127-bec1562246cf', 'P Srinivasulu', '7893498664', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_515'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'b5ba97e1-972c-4793-ae29-455c0ca968f5',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9885636344'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '34acf984-32bd-4333-a8f7-0d1bc4c3a132', 'M.Sri Hari Babji', '9885636344', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_503'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '53f48346-6cfb-4000-b665-c10cfe0bab5b',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440427163'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'bec48e19-9019-4d4e-96a8-ea4b579790f3', 'K Ravi Prakash Rao', '9440427163', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_511'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '0ccd0e21-a945-4326-bb80-95cffcb36213',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8886767202'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ff2e7efa-83df-4ee1-8e48-95952cc2d5fa', 'M.S.Iliyaz Basha', '8886767202', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_755'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '353060f1-2258-46eb-8186-b3930f5677bf',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440432469'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '724f5e82-923e-4b17-9cfd-7963909021bd', 'Balaji Naik', '9440432469', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_502'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    'f10242ac-084b-4b13-bb6f-ab6b8004ad35',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9849219129'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2b0c2667-ae43-48f7-8b74-ddcbb140bdb0', 'P.Prabhakar', '9849219129', 'OTP', 'STAFF', 'ACTIVE', 'PESTICIDES_SUPDT_754'
    WHERE NOT EXISTS (SELECT 1 FROM existing_staff)
    RETURNING id
),
final_staff AS (
    SELECT id FROM new_staff
    UNION ALL
    SELECT id FROM existing_staff
)
INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
SELECT
    '5c15d2a6-fe4b-41fb-8af0-8b7dec303fa4',
    final_staff.id,
    '842837f5-681d-430e-b174-14a3e547784c',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

