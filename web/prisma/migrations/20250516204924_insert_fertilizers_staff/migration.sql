-- insert ada fertilizers

INSERT INTO designation(id, department, designation)
VALUES('ad09311c-5f5b-440d-9557-28cac14efe93', 'FERTILIZERS', 'ADA');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056168'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '5c4fd953-787a-4f70-ab4d-1a1b971f0d14', 'T.Bhavani Shankara Rao', '8331056168', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_519'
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
    '10d79699-5c42-48b3-a718-ef0dee4f771d',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056257'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'cd366d69-b3db-49f1-8f4c-617ac13e4550', 'R.Annapurna', '8331056257', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_521'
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
    'd44c40d7-8ba9-4764-996f-3310a2e0aa84',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440104317'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '01afacaa-5eee-476e-9ed1-950ce39d08b7', 'K. SRINIVAS', '9440104317', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_743'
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
    '3a06e917-0fb8-49ce-91d0-1578e0e16f7a',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056475'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'a2cf9fd2-6891-4778-a1e7-74c594b7250e', 'M.S. Vasanth Kumari', '8331056475', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_744'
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
    '2f4f4d6a-4fa0-46bf-a808-1708e3bd0b53',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8555017676'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '06aff416-4f6b-4c64-a3c1-ebdbae5fc2d6', 'G. V.Vijayakumar', '8555017676', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_745'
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
    'fcd4358a-8d0b-49ff-8b84-6e44a828ff3e',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056861'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '42fdcd3e-fed6-4917-a3c5-e53ee316aa6e', 'A.N.V.Anitha Bhanu', '8331056861', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_749'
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
    'efbf0a24-bf7d-4e37-9714-12d832221d88',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057049'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '497d9f14-7732-4113-b1fb-d0f8c6a98038', 'B.Efrayam', '8331057049', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_517'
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
    '0714a664-0216-4747-871c-2cbab665e702',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057176'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c1d7b2c6-de90-41a8-b1df-300a166508b4', 'A Narsoji Rao', '8331057176', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_515'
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
    '6b30e162-c4fc-41a4-aad9-70253198973c',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057732'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '8dd85ae1-301d-4beb-84eb-6d2b276307dd', 'T. Savithri', '8331057732', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_503'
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
    '96dfb3b9-222b-4c5e-96eb-34d616e2c33a',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057289'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '32dfe460-06df-4410-b1a9-a8036074fa31', 'M.MADHAVI', '8331057289', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_504'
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
    '2205779d-7b64-42da-8877-039cb4d3034b',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057734'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f04f79f7-3965-4e10-824a-cb2a36aae2e6', 'S.Mazeed Ahamad', '8331057734', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_753'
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
    '34316fc3-28ad-45c3-8dd4-cffc1d1e31bd',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8464959370'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '8bd80f2b-1265-46fc-91b1-4e91cc4e33a8', 'G.B.P.Praveena', '8464959370', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_750'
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
    '0b73cd5c-2b82-4da0-b552-a69e3bd87d2c',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056905'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '35401aae-8396-4157-819a-299ad1a58059', 'Ch. Ravi Kumar', '8331056905', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_ADA_751'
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
    'f465718b-85b9-4b8c-bc8f-eebdff7620ab',
    final_staff.id,
    'ad09311c-5f5b-440d-9557-28cac14efe93',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert joa fertilizers

INSERT INTO designation(id, department, designation)
VALUES('c2278c06-71a4-4289-abe0-fbb6e8d22581', 'FERTILIZERS', 'Junior Office Assistant (O/o DAO)');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9989656844'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '1ab6ba47-0aae-41c8-a2b5-9c79d221da01', 'K.Hima Bindu', '9989656844', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_746'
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
    '8fa9238e-104d-40e7-ad31-7c49bc5fb1f2',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9492806289'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4d57c662-82a5-4f28-93c5-5c84b97dddad', 'K.Koumudi', '9492806289', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_747'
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
    '690beda3-27ac-40c4-90db-d7ed8822bf47',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9014372291'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4de838d6-e3d2-4032-b54d-056ba7628746', 'N. Srikrishna', '9014372291', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_748'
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
    'a8600e49-56b2-4f37-971e-13cfa50088ae',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9985299440'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ab83f9e6-99b7-4d6e-a3a3-dc213cce9896', 'P Vijayababu', '9985299440', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_506'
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
    '1db95411-bdd8-4154-8033-19ee24115afc',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9866716407'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e4c2c73f-e382-4fbf-948f-93accb8f4ee2', 'JKVS Prasad', '9866716407', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_517'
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
    'e9c543ad-5d43-4e85-aec9-b2af99501e2c',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9985030344'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '1944aef0-4abf-466d-bbd2-d9537fe27f51', 'A Vijaya kumar', '9985030344', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_752'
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
    'b8f2bfb7-db08-444b-8242-20465d629846',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9160144457'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd1f8d931-fdf5-4d89-89e4-d6851654e767', 'S.GIRIDHAR', '9160144457', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_504'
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
    '1ab1fd2e-1142-44f2-9801-2bb281ebfa03',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9052064144'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e5698c28-d84e-486c-baf5-679125960745', 'Lagusari Sravani', '9052064144', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_511'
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
    'ebbf5a91-22f8-4615-9fe1-8c850a90603c',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9949849884'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'a95f3773-180b-456c-8544-4c365390994f', 'M.Sai Kumar', '9949849884', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_755'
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
    '3e837bad-3d72-4141-bfd3-f31f22b44055',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9052013999'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f495ab3f-7fa6-4ccd-bc60-3f86445c20fb', 'K.Anil Kumar', '9052013999', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_754'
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
    '10566780-f4d1-4a45-9a31-b8819dcf777e',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9989656844'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '643c5246-cce4-4763-b521-82f73b77bbd7', 'K.Hima Bindu', '9989656844', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_746'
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
    'c2578aec-373b-4997-8c80-b71c5be14daa',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9492806289'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f708e4d8-b989-4703-ab98-3c91de497541', 'K.Koumudi', '9492806289', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_747'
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
    '0e0b1458-3cd0-4629-bc91-845513841ad9',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9014372291'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '41fe6fab-1f38-4615-8cd6-2a829b0444c8', 'N. Srikrishna', '9014372291', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_748'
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
    '747703a1-8e58-420e-8873-cf9e4ff0e1a9',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9985299440'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '62eabcdd-336f-4da5-a9e3-54b51c152443', 'Pulipaka Vijaya Babu', '9985299440', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_506'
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
    '5ef6b8c3-d16e-485e-ae87-16af8e69a9de',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9866716407'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b64437b1-9bc1-4da6-bef4-e2447a8a533d', 'JKVS Prasad', '9866716407', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_517'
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
    '44904e8c-1d21-4bd6-b4ec-4176e5ced5d4',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9985030344'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '9aa00042-f898-402b-8a5f-b79039a19649', 'A Vijaya kumar', '9985030344', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_752'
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
    '1c4fe08a-9ae4-4478-9e8e-2ae0b570b4be',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9160144457'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd882beb1-765d-4f50-8d33-ac73d8ea434f', 'S.GIRIDHAR', '9160144457', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_504'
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
    '3cee1ee6-b1af-4f8e-8bf9-326c8052d265',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9052064144'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '436e17ff-780e-459e-b288-a4007cefaf56', 'Lagusari Sravani', '9052064144', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_511'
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
    '026d0fae-6f3d-4a3a-87e8-5a39a22d1d0e',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9949849884'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '570b271a-2147-478b-b61c-0cc1e21a6a6f', 'M.Sai Kumar', '9949849884', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_755'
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
    'eff950e8-62df-4e63-abd0-0e055117a45a',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9052013999'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd25649d0-b9ea-4c18-a3a2-4e5732562c3f', 'K.Anil Kumar', '9052013999', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_754'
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
    '533f5394-2b2f-4edc-9846-e6a25a50ef24',
    final_staff.id,
    'c2278c06-71a4-4289-abe0-fbb6e8d22581',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert SOA Fertilizers
INSERT INTO designation(id, department, designation)
VALUES('21e213f2-6398-4275-aeff-d4284c9d8a42', 'FERTILIZERS', 'Senior Office Assistant (O/o DAO)');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8464928678'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '60e11344-4d15-40dc-9a94-8391f9a91146', 'K.Jayarao', '8464928678', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_519'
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
    '1204b75c-8ef8-4421-9017-7189b92c1480',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9492546566'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '991bc8dd-50ff-490a-81b8-869dfe6b72a9', 'N.Neeladri Naidu', '9492546566', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_521'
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
    '1626e45d-5a21-416d-8d91-413355ea9fcb',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6305979976'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'df2110be-9caa-49c2-87da-4a6280acc96f', 'B. RATNAMALA', '6305979976', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_743'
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
    '4071936d-e447-4be8-88b8-e59d75e8708e',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9989336953'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c2ba0255-e5b9-4d4b-8cec-817b80d26491', 'K SATYANARAYANA', '9989336953', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_520'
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
    '3ac277de-2f90-44a8-b17f-788153617e08',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9705702617'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '63196285-e3b5-486f-b459-328c28feb7cb', 'N. Ravi Kumar', '9705702617', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_744'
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
    'da4f6876-1083-4339-b36e-a7ec35c1aa64',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7893097168'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '415f2a3c-10fa-4e4d-ba8e-2d263bdaeb70', 'P. Kiran Kumar', '7893097168', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_745'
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
    'e6159f6f-ca79-4db4-92be-4e7033830350',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9177271774'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6897b0d3-804c-4040-82f1-7e576deccfa8', 'K.Venkateswara Rao', '9177271774', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_505'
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
    'b26cb45c-a381-4dbf-a392-35973d2f8258',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440638381'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6e943bc0-777e-4b7d-9455-7cb2b12d9507', 'P. V. Krishna Prasad', '9440638381', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_523'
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
    '1db8e84a-6ebe-4333-8bcc-bf75382acb9a',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9989361437'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2699b94f-3723-45a7-8640-9e2a2a7ecd3f', 'K.Koteswara Rao', '9989361437', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_510'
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
    'eac4b2c3-ef20-4339-bd1f-aaa482b1eca4',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9398029541'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'aab616e1-ac9f-41eb-93f0-ca379bca5dd2', 'K.Kalyan Chakravarthi', '9398029541', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_749'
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
    '06ad0411-8b6d-47e5-b35e-21927b91f4e6',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9398361426'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2c5b29f8-dfe2-4e4e-867e-7a9354c40c78', 'G.K.Satish Kumar', '9398361426', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_750'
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
    '65396f81-0658-4b5e-b8ac-3b482cc6dcef',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9848227335'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '16f32ba8-1c02-4bce-99bd-2199404b6ec5', 'V. Venkata Rao', '9848227335', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_751'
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
    '0c553279-f2fa-4890-99bb-187d8ebee526',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441206524'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4745a15b-bc77-4f62-9490-b2a809e61d11', 'M Srinivasarao', '9441206524', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_515'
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
    '2616225b-8819-452b-8af5-442a3e20b3d1',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441040178'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '474165c5-0cfc-4e31-b1b3-4efb4fc90d64', 'K Balamurugan', '9441040178', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_503'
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
    '4865ba91-a35a-4922-8c3d-bacbbf93f282',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9493622188'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b3f0aff5-ba21-4b65-a0d3-bdd66884866c', 'G.pranesh Kumar', '9493622188', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_502'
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
    '6920269c-2dc4-43ae-9bed-70139de5c15c',
    final_staff.id,
    '21e213f2-6398-4275-aeff-d4284c9d8a42',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert AO Technical
INSERT INTO designation(id, department, designation)
VALUES('b55bb9fe-895f-4573-9ba5-505d59e9abf2', 'FERTILIZERS', 'AO Technical');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056174'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '7bb2d740-ce49-417d-b775-82b457c5ebb7', 'L.Muralidhar', '8331056174', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_519'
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
    '214fd4c9-f51e-4abf-b3fe-3f5d130518cc',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056279'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ef577c11-7943-456f-9c3c-beefd666ae5a', 'B.Madhavi', '8331056279', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_521'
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
    '5b17ab33-d496-41e1-8820-2e31a96ad014',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056280'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '748bcd5b-bd56-4296-84ab-c3fffa73f976', 'S.RAVEENDRANATH', '8331056280', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_743'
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
    '116b6245-fc62-4e98-a3a5-54c74597da6a',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056477'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4881db09-2a44-42fa-a9bc-549338d9872f', 'CH SURESH', '8331056477', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_520'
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
    'b59d89ef-b7d5-400e-b33d-81ee18af1564',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056471'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ee39a16d-4505-4580-be2c-855ecf82c7cc', 'N. Sarojini Devi', '8331056471', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_744'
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
    '494dba71-327f-4bad-901e-d13943a5bd5c',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056468'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'bf64a1c2-360f-48fc-b239-6f3676a3f591', 'G. Surya Prakash', '8331056468', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_745'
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
    'c2e6cb56-5265-491c-ab5f-9c6682f62971',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056668'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd1503816-c68a-40c1-9a28-a54552d02603', 'G.Prasanthi Kumari', '8331056668', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_505'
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
    'c837a8be-5380-4a97-a098-8a237e06269e',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056509'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '493a3625-ca04-4411-9a2e-29464157cb2a', 'N Vijaya Lakshmi', '8331056509', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_746'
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
    '75335361-501d-41db-ad09-32b8e64ca10e',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056507'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '7b4aedb8-f05e-425b-b3b6-5dd33db222f8', 'V.Muralidhar', '8331056507', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_747'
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
    '2427a413-88a5-47e3-accd-f7a19ae1336a',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9985062700'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '810d9cab-1b95-48e7-800d-95793425cf84', 'K. Krishna Kanth', '9985062700', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_523'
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
    '7493bd83-7fdf-4d34-a479-0c4d66b805e0',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056774'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'bef0b3fd-5c5d-48a1-9ff9-31df86ba8247', 'Nagaprasuna Potluru', '8331056774', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_748'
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
    '1568853d-3c43-4dcd-af33-001b07ef5fb1',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056865'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '7b8e6544-c849-4070-8597-377373b12a15', 'CH.Shantha', '8331056865', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_510'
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
    '0006e3b0-2f6b-4808-a4df-eda9e102e109',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056856'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4d92216e-223f-42b4-b4d2-31af9ecff1ff', 'P.Thirumaleswari', '8331056856', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_749'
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
    '6a0ee3d7-1fed-4e1a-a2c3-39896f6b8c63',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056912'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b3be5058-0a68-4d45-88d3-414b9dc00176', 'B GowtamPrasanna', '8331056912', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_506'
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
    '68c1b6d0-697d-4bad-9d98-eccbacb937b8',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056909'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '593e227d-6dda-4497-b889-d1fc308d153e', 'A. Mahesh Babu', '8331056909', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_750'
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
    'c1ca9c28-faac-48f3-b217-cd9400374b06',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331056100'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '7dce3f75-20a5-474c-aed0-717b2094a9f3', 'P. Praveen', '8331056100', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_751'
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
    'f5576a32-1d90-4e96-a014-ccf365d15d6d',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057052'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '677ff62a-34bb-48fe-bd8d-4f1bf7c542cc', 'B.Srinivasa Rao Naik', '8331057052', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_517'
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
    'fbba6860-3fe8-4c86-a1a2-ed062978314e',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057185'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f619c08f-e196-4125-9722-92c94c643d41', 'Ch. Srinivasulu', '8331057185', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_515'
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
    'b7d1c458-f246-4962-83be-3fe098e339f5',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057738'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'de35627d-e2ff-45fd-bce3-b961f4b1c8b6', 'KT Gayathri', '8331057738', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_752'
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
    'e95d4cb2-c263-4bb4-bc76-80f121b860a5',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057741'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4c015ab0-50dc-4e69-bc68-de91287cd7e5', 'G. Sujatha', '8331057741', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_503'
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
    'd97815d9-40c0-4388-8461-f62e3905b431',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057300'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd2148ccb-9c0b-468d-bb0d-95054d2236d4', 'S.GOVARDHAN', '8331057300', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_504'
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
    '16730b56-f7d0-464d-bacb-345f2e71f9ca',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057424'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ee2734ec-07a8-4508-b287-b2705fd354f5', 'Bangaram Naga Raghavendhar', '8331057424', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_511'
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
    '7e8727bb-f5f6-4d78-881a-ae64cd636b4e',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057425'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4bf475c5-b628-458d-91b8-65b2fb76e877', 'K.Klayan Kumar', '8331057425', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_755'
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
    '14d0161f-7aa3-4643-b535-4f51c6b1d002',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057724'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'badf0d27-41a1-4d4e-89d7-b17d7ac886ff', 'R.Bala Naik', '8331057724', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_502'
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
    'b21deec8-b628-4ed1-9371-02c8c4bbb8ac',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331057715'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b3ffe640-3130-4c55-a7ef-ca77bb21c6bb', 'E.Parvathi', '8331057715', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_AOT_754'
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
    'f7ea0d99-b69d-4267-aa6c-4ba7c6f8310e',
    final_staff.id,
    'b55bb9fe-895f-4573-9ba5-505d59e9abf2',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert JOA Division Fertilizers
INSERT INTO designation(id, department, designation)
VALUES('a6c41bb5-28e6-4c56-8fd3-8dcd1d659109', 'FERTILIZERS', 'Junior Office Assistant (O/o ADA)');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7993025789'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '231911c9-166d-4b48-a176-74e3996634a9', 'Sk.Jaleel', '7993025789', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_101'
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
    '6e059cfd-9bb7-4211-82e8-f349c88c4f5c',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '101' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8500903001'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '49560685-3932-417c-b3c7-093a1d10589f', 'N.Venkata Sai Vyshnavi', '8500903001', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_97'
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
    'ca4a28ee-c89c-49ac-9ff8-34c9b5205737',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '97' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9505946457'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e1e93841-1b1f-460d-8ddf-d3cb4fdb5533', 'K.Christopher', '9505946457', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_98'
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
    '1c2b0d2d-3815-48e6-9d7b-327051cfb08e',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '98' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9885367664'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e3677fc5-51c8-4f78-aa8d-96a24cfc2018', 'P. Kameshwara Rao', '9885367664', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_6'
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
    '5d5fbfa0-fa87-4497-a481-ba3db94905db',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code = '6' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8523098227'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '00a31ef3-4a20-4369-b019-08a640d1e537', 'P. Indu Spandana', '8523098227', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_8'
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
    '6c39b165-329b-45e5-87f9-27f898073d30',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code = '8' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440159176'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '81501e31-0d2e-47b2-a321-579c40c6bb4d', 'M. Srinivas', '9440159176', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_9'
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
    '60f5de99-44c7-4992-b3a2-ef0106a0385c',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code = '9' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9160656310'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '7a4ed409-4f04-459d-becf-1adb544b4226', 'V. Bharathi', '9160656310', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_88'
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
    'd0f1db1f-0eaf-4772-90d7-0ca6dad0006e',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '88' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7997516134'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c4434336-453a-4348-a528-2dac59198437', 'M. Siva Kumar', '7997516134', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_91'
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
    '727ad1e8-86cc-4d61-a493-edeccbe6a4b7',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '91' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8790852520'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0cdf596f-d286-4416-92df-4bf4d922df56', 'M. Koteswara Rao', '8790852520', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_90'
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
    '4fbbda81-8c5b-49c8-9f4a-eee94c1e2fed',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '90' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9885582888'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '8e811dc7-92e2-4f5a-a1c2-a2aa45088b60', 'P. Nagaraju', '9885582888', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_86'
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
    'a4f331d1-e03e-448b-940b-b4c9b47402f4',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '86' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8919755997'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '65f6ff1f-0dec-48a1-a532-1ae258cbf38d', 'B. Padmavathi', '8919755997', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_89'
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
    'c5a57dc0-7a7e-4ad4-aa9e-64c4b5017d73',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '89' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7989073090'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'dd4c618e-2614-4291-92ea-0c3bdb7e4d74', 'T Kirankumar', '7989073090', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_121'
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
    'be9a06c8-e377-4ca3-8f37-df810dcf1e90',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '121' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8185817448'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '86f56496-18f8-4140-a719-ec1a3dd1b548', 'N Rajeswararao', '8185817448', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_119'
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
    '41b3bd99-7fe9-4b3a-aebd-36501c9af483',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '119' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9491750814'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0f01f53a-7dec-4786-9781-708703499c7b', 'B Pavitra', '9491750814', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_120'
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
    '4b73a48a-9c3e-47bc-8fd3-83fdee446c0c',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '120' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9966148666'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e8167d01-8ea0-4d43-8790-77fdf010c418', 'B. Maheswara Reddy', '9966148666', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_149'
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
    'abacb0bb-1bb1-43c9-9449-931d9604a364',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code = '149' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9182441428'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '78082f2b-8c72-436a-b238-b47ffbe19495', 'K.Gangadhar', '9182441428', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_154'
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
    '7b922565-c083-425f-81cc-c54e6da2886b',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code = '154' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9133567907'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4be62b9a-6daf-45b0-b72d-47d6c3ae6f78', 'P.V.Ramani', '9133567907', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_37'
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
    'e2872e0d-4608-4cc5-84b1-a0ce6843345f',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '37' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440158464'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '359a2e8b-92d9-4b87-aae6-80797a021756', 'G.Satyanarayana', '9440158464', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_38'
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
    '49daa4b3-5e7e-47f8-adcc-d1988338bae9',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '38' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8179653796'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e376c1d5-af3e-4247-bb08-0f246ad5f280', 'K.Srinivasa Rao', '8179653796', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_40'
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
    '3d992a47-194f-41a0-be77-f1ec41cc30b4',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '40' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9121158718'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd019722a-7dcd-4927-9a8a-fb4cd32444a3', 'S.Bangaru Lakshmi', '9121158718', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_36'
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
    'fe52b9e4-873b-42f1-a172-018daac8a901',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '36' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8886055459'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '79dbd3df-cd05-4f09-88b3-803cb88c5326', 'P. Nagaraju', '8886055459', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_79'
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
    '14c116b1-5bda-47f5-a4cd-1413cfbedb04',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '79' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9704374871'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3b49a88a-a92c-4cd6-b629-054a73181d47', 'R.Waheeda Banu', '9704374871', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_77'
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
    '0958a3f1-52f2-43f2-81df-cd663022f954',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '77' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7013365137'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '948d0a42-6c02-4509-ad2e-11a3966e6885', 'D.Alekhya', '7013365137', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_74'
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
    'ca7b2cc8-15b8-42de-8268-a8f074f5874f',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '74' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9491437173'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'cddc12c1-540c-42ea-9dd0-13aa24788c83', 'P.Kishore Shiva Kumar', '9491437173', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_75'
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
    'd7faefdd-17e8-4be0-bc0f-dec81e2b1d7d',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '75' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7730958398'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c0f45124-5a26-4e20-a58a-92a3c4b73d51', 'K.Swarnalatha', '7730958398', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_19'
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
    '3fc3ed90-84d6-4bf3-b89d-a8ddc06f5ac4',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code = '19' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7569796224'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f318574c-26da-4ea4-8ab1-63b2a0e1a6b4', 'DhanaLakshmi', '7569796224', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_20'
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
    'c13de349-b3ea-4497-977a-737f4e2d6229',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code = '20' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9704458769'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3800df83-15a5-4eeb-bec6-6f06980fed8b', 'H.Naga Babu', '9704458769', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_58'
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
    '7611cccb-1fb1-420f-8e56-2a69186c6827',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '58' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6301742128'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '9f42f211-6e0f-4fcc-ac5a-87a5a7a48951', 'K.Ramya Krishna', '6301742128', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_57'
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
    '6e05a397-18e6-48d2-acc3-c00506b09505',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '57' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9059497257'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3bac5bd5-5e02-4419-bf0b-c2c98d045a56', 'K.Bhavani', '9059497257', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_60'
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
    'acc98126-9116-4466-8737-50ff61abf3cf',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '60' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9395367094'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '024213c1-01c5-491c-ab59-a9b135463853', 'K.Raja Ratnam', '9395367094', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_56'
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
    '361b5e7f-0d4d-472f-9d24-96d0ae2875a8',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '56' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8074819123'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2882e24f-3102-48d3-8f55-7d16c1bf01e8', 'N.N.K.Mohan', '8074819123', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_61'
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
    '9cb6271b-9e54-4181-a549-9980097ef15b',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '61' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8247609439'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '07edc771-b7b2-4411-b08d-61f05b18f80c', 'B.Rama Rao', '8247609439', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_134'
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
    '155cd1eb-dc7b-4f87-9baf-d72c44556d2e',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '134' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8985806466'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4bc8c1e6-54d5-4883-a4df-cb39820261ce', 'B.Aswini', '8985806466', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_137'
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
    'eb099853-0e53-48c7-a1c4-5196d791293f',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '137' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8297238888'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4602f104-1a39-4b4f-a831-bc20d53b21e7', 'P.Naren', '8297238888', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_136'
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
    '98aee2ff-4a94-42ca-a4b3-fe8672760c8b',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '136' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8885948654'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '89328546-9fa4-4ac8-b97c-9487873babad', 'M. Chandra Sekhar', '8885948654', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_138'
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
    '491bbe0b-5338-42bc-9f2a-021e9418ff00',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '138' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9989440317'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4e2cdf88-314d-4dd9-9deb-d881a1735dc9', 'S Warish', '9989440317', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_31'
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
    'ff90ecfa-8381-40d3-bcce-b7202ed8bd13',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code = '31' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9618152561'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b2bbb553-c81d-473d-8b50-a1f5af737ac7', 'M Suman Babu', '9618152561', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_32'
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
    '0d6fab3c-f494-4eb8-aea2-6ef3d4eabb6d',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code = '32' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9704143866'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '556a3c5f-cdec-450b-a259-74065db7491f', 'K.Kalyani', '9704143866', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_82'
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
    '3310e101-7ed2-4949-bb62-aa2823e0482d',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '82' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6302065352'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f01ac6ac-9abd-4865-bfaf-c88f88123da4', 'A.Sukanya', '6302065352', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_83'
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
    '1e3f3a4e-8543-4c0b-a040-9ceed42d498d',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '83' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9849396949'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3f21cd7d-3957-472a-84e2-b0a015734803', 'A Vijaya Bharati', '9849396949', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_85'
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
    '944d7a3c-b25c-4235-8900-2c84e7b85609',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '85' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9553330243'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'cf6649e2-925d-4527-9755-805b0a00c976', 'G. Satish Kumar', '9553330243', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_95'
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
    'eff2c9df-b979-4270-bbfd-13335e51c6ba',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '95' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7093757057'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0ca1fb32-6d1e-4fd2-97be-2ab5445236d6', 'K. Anitha Kumari', '7093757057', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_94'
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
    'afc539b8-44c2-4f7e-94e1-5e672d4b5384',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '94' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8331061682'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'bb5de87d-f30e-4af9-8776-fa4d693186dc', 'K. NAGAMANI', '8331061682', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_92'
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
    'cee98611-e9d7-4551-9446-660de039347d',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '92' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9640033309'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0abfe66a-58a3-4495-84a5-fb5a85aa5632', 'P.Sai Jyothi', '9640033309', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_63'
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
    'd93c4704-744b-490e-a0c3-c0b9b573e81f',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '63' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8499912169'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '83da91b7-6b4f-467d-9ee5-3bbb552fa90d', 'P.Panduranga Rao', '8499912169', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_68'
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
    'a9b5a6db-8c28-4922-9c05-841741c246be',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '68' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9642355444'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '7c6edd1d-6411-4e9c-bfc7-ff2381aba116', 'R.Murali', '9642355444', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_67'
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
    '24401373-161a-4937-8cf9-5a4b0613d2d1',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '67' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9177817374'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '69ca8e19-fd28-450c-805a-e913c2d3f2ea', 'K.V. RAMANA', '9177817374', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_3'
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
    '571a41a7-d723-4dc8-84bd-8f6c661d9ebf',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code = '3' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8341308947'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '694c1160-b245-408b-8349-63a620cd9dbf', 'M. RAJESH', '8341308947', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_1'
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
    '99074dd8-7d30-4533-bab4-c7f48d8482ce',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code = '1' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6302770832'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f1a9e946-aaf2-4a19-af43-e59cff9726b5', 'SAMIREDDY  RAHUL', '6302770832', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_132'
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
    '16a4973d-828c-42cb-9272-225756d752c5',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code = '132' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9949802058'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6a43377d-fe6a-4b70-9b98-57f602e79585', 'V KONDA BABU', '9949802058', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_133'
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
    '971020d3-3fdf-4866-b38e-6a66b0ea624e',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code = '133' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9985920081'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '51274991-01e3-4149-9dc1-f29027cb5aee', 'TK Rajiv', '9985920081', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_126'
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
    '93481639-5d4d-4eb1-9850-044d50365d75',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '126' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7842395992'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '1a1b11a2-9c6e-4376-8827-1ebd01756566', 'N Anudeep', '7842395992', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_129'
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
    'a3cbcee6-fb1b-4c9d-9109-e7efeec77f05',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '129' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9490200407'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2ec103ad-fbdd-4ade-a8c7-dfe89a196835', 'K.Guru Raghavendra', '9490200407', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_112'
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
    'ada4ca3b-d119-4924-abbd-1610cc9ecf78',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code = '112' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9701117596'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b29810c0-7915-4ae0-96e1-017207d19feb', 'N.Mahammad Gouse Khan', '9701117596', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_116'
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
    '3b80d298-0087-43ac-af2b-9919730a51f9',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code = '116' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7989189539'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'a941ae7a-0c5c-4251-8180-5cd134414d2c', 'N.Siva Kumar', '7989189539', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_115'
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
    '18e2c671-901b-4dc5-9083-8b3ca7ad649f',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code = '115' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9966844305'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2d88c603-9695-46b0-afec-337979a15a33', 'K Sivakumar', '9966844305', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_108'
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
    '2985445d-5b25-4cd9-99d2-e9eaa1dd1c2e',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '108' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9912600208'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f0645fe6-9a60-46e0-98df-973a0159c843', 'D Anil Kumar', '9912600208', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_106'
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
    'b2e12e8a-c115-4d0e-8adb-7c721be9edf2',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '106' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7330867899'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'cf8d7937-4e0f-4cb2-bb9d-fe9b49fcde7c', 'Ch Rushi', '7330867899', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_103'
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
    '802a04cf-90f3-495d-ba4c-7329d6274686',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '103' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8309335324'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '186a5ee1-ca8c-4da6-90eb-6edb93914046', 'M Balaji', '8309335324', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_110'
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
    '9f6777ea-5173-49b7-8655-f1e722baf8a5',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '110' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9182838499'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '8a77ba84-09a1-41c2-9d2a-66ea4711f328', 'P Sai Sunaini', '9182838499', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_111'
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
    '6615fb34-6cc2-4fdc-8b05-bc5508fef704',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '111' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9966627966'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ee5ad08e-f7ff-49af-8282-c181f7e7b008', 'M.Sandeep', '9966627966', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_41'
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
    '5906aff8-2fc5-489f-a94f-31581fc249c0',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code = '41' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7396577717'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '9b55e47e-93c4-426b-aaea-9782531e19a2', 'G.Sundari Kumari', '7396577717', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_42'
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
    'a3b2e3af-1a6b-4eae-92e0-f98ddd09eefe',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code = '42' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9912860006'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b5cb0b89-1187-48c1-a074-aa4151ede468', 'M. Kiran Babu', '9912860006', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_145'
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
    'ee20333a-9a9d-481f-8e5a-4c0050f18544',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '145' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9390097820'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'aed05d17-a6dd-44b0-b4ea-aa47f81d01dd', 'B. Uday Tharun', '9390097820', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_140'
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
    'cc95907f-c1d5-4aa0-b4cd-34dce21c71d0',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '140' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441070362'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '27a84eee-96a2-4da0-8c3c-e738d4a27481', 'K. Paravathi', '9441070362', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_141'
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
    '3807e023-effa-4647-99f8-49cf30253aab',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '141' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9704694177'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'dadbae6c-52fd-43b4-ab23-d1c67d6ae3e8', 'V. Ambica', '9704694177', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_142'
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
    '704da2f1-d3de-4942-baa9-f49e3a483176',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '142' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6301205963'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '921bd6d3-fa02-4340-841a-2c7faf075bc2', 'K. Lahari', '6301205963', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_146'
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
    '2d0385b1-0736-4481-b1fe-6bf1bd962a10',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '146' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7013051254'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '11e70ca8-ddb3-427a-8048-d7bb1dcf577a', 'G.Narasimhulu', '7013051254', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_11'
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
    '320568ed-d330-4449-ac4b-1c7524e6732a',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '11' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9676323016'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '8100bf90-892d-49ca-a77e-83cd5049f6c7', 'Smt.P.S.Tejaswini', '9676323016', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_15'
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
    'a121ade9-0a67-40c7-bb48-4835e052acda',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '15' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7893729599'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '049fb84a-6e51-4b93-a575-b6e2f221af4e', 'E.Venkatamma', '7893729599', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_12'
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
    '7679cdf3-53d5-49e3-b504-b685ec53aed7',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '12' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9000086959'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'bf44b6ac-b598-45c2-8f16-44e19694d597', 'H.Anil Kumar', '9000086959', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_16'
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
    '95684ca6-bfca-48aa-960d-d1bfab1aca78',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '16' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7981113288'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e39719aa-2f80-4a74-96ab-649ff1e7a84d', 'B.Asha Jyothi', '7981113288', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_25'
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
    '17b14068-77ce-44c2-994a-33fd54c37671',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '25' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9849269610'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2e0b225f-2d59-4d0d-9d08-680876b4099b', 'G.Sambasiva Rao', '9849269610', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_24'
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
    '7f571a6f-edf1-4202-b1b0-ddb0dec097a3',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '24' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8790287479'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '33f12885-18c6-4a02-8ead-38b832b8a8f9', 'Suragani Anjali', '8790287479', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_52'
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
    '5b2c5337-7c61-4d03-bfc5-cfdbc6fe3b40',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code = '52' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9848807689'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '1ed9f813-713b-4200-9dd9-2e2eb3636a9a', 'P Moses Victor Kumar', '9848807689', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_53'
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
    '6e1250a6-f3a9-49b7-9e28-667959243643',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code = '53' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7989905027'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '6ab06f99-703c-4819-aa6a-b6d8f3c766bb', 'S.Younus Hussain', '7989905027', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_69'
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
    '5ea930c6-3a37-4f7e-875e-3e7eb1e8c7c9',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '69' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9652319947'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'de2b33e6-5a1a-4e73-9a7b-010d920498d9', 'R.Manjunatha', '9652319947', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_70'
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
    '92c944a8-d856-4ed5-9fef-48c8b4a6e865',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '70' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9491633325'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f29c806e-78cb-4112-aafb-6719a3ee0e87', 'M.C. Kasanna', '9491633325', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_71'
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
    '314f9aad-b18e-46fe-9bf3-7f55950b63ff',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '71' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9948841949'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '5b5707b0-2329-4395-97bc-787330f273be', 'M. Diwakar', '9948841949', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_72'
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
    'fc28f258-e185-40f0-8971-9eaa86b4b2f5',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '72' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9985643133'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4588bd40-5c9b-4e9c-a7ac-1a2a2afc3304', 'K. Bali Reddy', '9985643133', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_JOA_73'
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
    '2015a624-84cc-443a-a3a5-48d04e78fef7',
    final_staff.id,
    'a6c41bb5-28e6-4c56-8fd3-8dcd1d659109',
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '73' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

-- insert SOA Divisional
INSERT INTO designation(id, department, designation)
VALUES('83a87242-8ab0-4ad9-a854-89288a70b564', 'FERTILIZERS', 'Senior Office Assistant (O/o ADA)');

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9848678447'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '75af165a-82bb-4c75-91da-efbef7ecccfb', 'K.Sairaman', '9848678447', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_100'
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
    '71b5c828-6c43-4afd-9b29-9b2f7991ab40',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '100' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9440111396'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '38a62d41-274a-4a72-b060-de05b0c2d117', 'B.Venkateswaralu', '9440111396', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_99'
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
    'e10a1d31-594e-4425-aa7a-d409e7286b11',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '99' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7702890443'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c918e445-74dd-4b8c-a204-9592fecfa075', 'K.Srinivasa Rao', '7702890443', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_102'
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
    '9ca10621-1a9e-4064-b67e-0f337b9e47df',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '102' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9491806544'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b02d084c-3098-4b0e-8231-b24ec6ec391d', 'T.V. Lakshmi Narayana', '9491806544', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_10'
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
    '70cb41fc-4d1f-44fb-9998-0b0a6eaffa8a',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code = '10' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7386786422'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b06ac630-1b72-4eb3-a0aa-0ca371390f57', 'D.V Sesha Brahmachary', '7386786422', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_87'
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
    'ca62b68f-da35-4ab8-a069-268bec03f2d7',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '87' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6302224587'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'eeeb80b6-0d1c-48de-85b9-bb02081a8abe', 'G Nagaratnam', '6302224587', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_118'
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
    'eab6531d-1886-44c1-a6f4-07018ea18acb',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '118' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9550311743'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '690ae73c-e326-4225-a363-7db957eb1b23', 'G Ratnakumar', '9550311743', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_123'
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
    '31f6377e-6770-413d-a41e-ad7a9cce6dcf',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '123' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9398028422'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd98b24bd-9433-4826-8a1e-ef09101520bd', 'B Yerram Naidu', '9398028422', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_122'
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
    'c7cc3bbf-ac91-49d2-9747-2adf59daff5d',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '122' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9866862805'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0baa8489-f755-436e-848a-b8617db76758', 'S Prasada Rao', '9866862805', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_117'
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
    '38a380cc-37aa-448c-9339-ff321afaf7ac',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '117' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9030785836'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f1cede19-3d54-4e4b-8da3-825d1d0032f3', 'T. Sumarji', '9030785836', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_150'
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
    '410c964c-4c5a-4cf0-81a0-7ec1e409ab92',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code = '150' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441637589'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '21b3b7fd-71fb-422c-9807-c7c4bff82a2b', 'N. Uma Maheswara Reddy', '9441637589', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_152'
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
    '227b8f9b-3e62-4da7-9f1c-71fd48058274',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code = '152' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8985958029'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'db259fae-9f15-4110-8d8d-a708245149fa', 'M.Seetha Rama Raju', '8985958029', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_35'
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
    '230b29a3-e881-4818-8e24-0ed0894e1ec1',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '35' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9550129139'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '26531788-176c-45a4-aa91-ee503f3dcf2c', 'Rama Rao', '9550129139', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_39'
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
    'c58cdef4-b96e-4a8d-a243-b3bf1455224b',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '39' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8790056111'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '05c70bf8-79bd-4862-b42f-9e61bfce402c', 'A.Saroja', '8790056111', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_34'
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
    'e1513a1a-469c-497d-9459-2e96da2bf1ff',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '34' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7013009275'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e5d09044-b153-455d-b515-dfdfb0465d66', 'A.Subhashini', '7013009275', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_78'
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
    '0717a8c7-d3fc-4a12-9018-aec476db5cfd',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '78' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9959393601'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '800fa127-e663-4bd0-9404-e30cc228d65d', 'Gosukonda.Amareswar', '9959393601', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_76'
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
    '080e9c5a-1b18-4e8b-a5c6-298940be3233',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '76' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441500428'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3582b6d1-f899-4c1a-bb2d-0e206ccc34bd', 'K.UmaDevi', '9441500428', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_21'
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
    '9c5beccc-3ddc-497b-bc8c-6d97f114859a',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code = '21' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9912289622'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c307ba41-0f2b-4b3d-a5ef-3203aab2c190', 'M. Venkata Lakshmi', '9912289622', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_59'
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
    '07d4e1bd-5a04-4808-be0c-66a7167b1555',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '59' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9490304699'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '5dbf6104-6993-403d-b795-020c91553bd7', 'N.B.Rama Mohana Rao', '9490304699', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_139'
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
    'be264209-6494-4b6f-8ffe-51265dd06995',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '139' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9100862941'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '849febee-25ac-42eb-9154-3aa93f3d7616', 'E.Satya Rao', '9100862941', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_135'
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
    'e949ed3b-5662-45bb-a766-9d6fe23d0926',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '135' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441633161'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '7eb3d7bf-d6bc-443f-bcdd-bcd5a341df94', 'V Natarajan', '9441633161', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_30'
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
    '6e7ff40f-303a-4570-9b06-929346cfbb84',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code = '30' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441393381'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'cf985f25-7ad8-4078-a6a8-5a2ba36bfa81', 'N Damu', '9441393381', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_33'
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
    '26c58862-c43a-44eb-a72f-1cf082aebb2f',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code = '33' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8688947908'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f98b8eeb-31b3-43cd-a8b7-2fd9e3e4baa1', 'N.V.S. Kanaka Raju', '8688947908', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_80'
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
    'e9db2ba6-d846-4b3f-b67f-880e638b747c',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '80' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9948221945'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '3f99717b-f74b-4438-993e-318682230667', 'V.Srinivasa Rao', '9948221945', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_81'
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
    'a512ff29-e71b-4fe0-ba4d-abf4cb492476',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '81' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9966223322'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '8488bb5c-1fef-4649-b87a-16a573bf1547', 'D Srinivasa Rao', '9966223322', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_84'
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
    'b80af3d6-4138-41dc-aefa-18940ad3e4dc',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '84' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9515929914'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd58dc5f3-33d5-4f48-ad77-4eae422868ef', 'T. Rajya Manasa', '9515929914', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_47'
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
    'a53ebf19-c93e-4b82-b9b3-9adb14203586',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '47' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9640095855'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '4d359c55-9f02-43fa-8d6f-25a3082b0905', 'K. Nageswar rao', '9640095855', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_45'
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
    '2f165dcf-3d8b-45b8-9ef3-b70a291b4c73',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '45' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9948138242'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'a0e58a02-c75c-45f3-bae8-f084b7f9b0c0', 'M. Masthan', '9948138242', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_46'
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
    '7ebf6d92-6159-46f0-ba16-00157de5b1a8',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '46' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9493090554'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'c4409b5e-e734-4879-a4ad-705dbe47ec37', 'K. Padmavathi', '9493090554', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_48'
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
    'ec9003c2-0e09-4934-a88a-15e0b6a669cf',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '48' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7732006363'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f0664262-b5b7-48c8-9933-c368b20a48d2', 'M. Sandhyarani', '7732006363', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_51'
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
    'ca5b17f0-d5dc-4a5a-af18-82f419ba60db',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '51' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9866742574'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b58a3e6c-dde3-4536-9852-0f22228be219', 'MD. Jabi khan', '9866742574', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_49'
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
    '973c60bc-2a8c-4716-9a84-d083555ee860',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '49' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8096460997'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '1b5c742a-c39b-40b8-845c-9953f07099a0', 'B.V.R. Rambabu', '8096460997', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_50'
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
    '013eee7c-9ec8-4adc-b4c1-06e457e35af3',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '50' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9398096136'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '5cb45a78-f6f4-43d2-b3a2-f3369186ffc5', 'T. SAARADA', '9398096136', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_93'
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
    'fbf1d8c3-911f-4b2f-88f6-ef75bba84704',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '93' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9491756656'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '2ec2c7b7-5741-4020-80c6-5cdc6fe6c820', 'P Urmila rani', '9491756656', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_62'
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
    'bed639e2-29cd-4a12-b0a6-b45220dd03ba',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '62' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7095498020'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f5b02a9b-2aec-4cb0-a1b5-a292fa4eafd0', 'M.Valiyabi', '7095498020', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_65'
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
    '8be6fa4a-17ba-4476-bd77-03d2f9d0b36c',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '65' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9490114070'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0f65f640-e49c-4215-81a8-0480cb9f274a', 'T.Vasu Deva Rao', '9490114070', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_66'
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
    '033de1b4-0f8e-4503-9149-91c9e873b563',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '66' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9494653353'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '99ad91cb-df90-49d3-a879-1fd27dfac8ec', 'P.Nalini Kumari', '9494653353', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_64'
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
    'b2fc5105-9d21-42c1-81c7-204e02de6ff8',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '64' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8328408999'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b41d5c04-d21d-4a84-95ee-49b001908c44', 'K. SURESH', '8328408999', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_5'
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
    '027da80e-f7a2-4b54-99fa-2276e88a1680',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code = '5' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9346845400'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '054f3146-9fb8-4ef3-9dfe-e15fa3cef53f', 'C Prabhavathi', '9346845400', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_130'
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
    'e11393bf-2b87-40a1-947c-31299721b190',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '130' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7013213170'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'da7fbbc6-f6c7-46dd-ba5b-f10a44b59198', 'C Nagaraju', '7013213170', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_128'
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
    'e0648df4-f3f8-4254-86fd-c4ddc5d2c25a',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '128' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8978987262'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '95a8b3e3-3a0b-47e6-935f-3efa96e0d78f', 'P Hima Bindu', '8978987262', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_127'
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
    '63114df9-6f34-4566-990f-a976649dbd3c',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '127' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8639450037'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'eefa4fdc-fbbd-431a-baaa-462397586327', 'P Gopi Krishna', '8639450037', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_125'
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
    '06883a9c-f52f-47f0-9360-a05d088b4391',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '125' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441213134'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'fc1b1c84-3f0a-424e-9ed0-51eff38125d4', 'M Santharaj', '9441213134', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_124'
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
    '0c6cdd1b-a325-433a-a91d-79b6b1ab2919',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '124' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9963525352'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '89ab40a6-a418-4470-8963-fd5435af2846', 'Arava Guravaiah', '9963525352', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_131'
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
    '9a80092b-b8b3-469e-8e61-ffa763c91efe',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '131' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7893160977'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b4187434-7e5f-4b8b-9891-c0c1f440dc3c', 'A.Narendra Babu', '7893160977', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_114'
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
    '088a9e24-4790-47c5-88de-7ab319718f09',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code = '114' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7330789604'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f82ac4f7-5e4e-4cb4-b0e7-1d10d99d8821', 'V Srilakshmi', '7330789604', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_104'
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
    '23d0788d-238a-482f-ab4c-5d8331a029db',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '104' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9866713172'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '189c50b3-d84e-4a32-98e3-23927446160a', 'SK Nijam', '9866713172', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_107'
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
    '73f6e4eb-2c39-4b3d-a831-9119e29a133c',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '107' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8555876052'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'f0a867f6-c793-43f5-be4c-7a465ee9abc5', 'J Mallikarjuna Rao', '8555876052', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_109'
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
    'e07dac64-a6c2-45cd-b4fd-4638c5256d27',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '109' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9490817182'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'b5012802-cbd1-48a3-babe-63572663b032', 'R V Subbmma', '9490817182', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_105'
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
    'a64f12c5-8819-4c77-84c2-93536c8a78e5',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '105' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9399914007'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd49101e0-b073-4476-804d-b7a735ed6775', 'K.Krishna Priya', '9399914007', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_43'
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
    'af2bfea9-aa68-41b2-9771-5829b2bacfad',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code = '43' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9912289622'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '12f1d12c-93b8-4bb8-b76f-d0f85686a65e', 'B.Nageswara Rao', '9912289622', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_44'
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
    '9cad4dc3-26d9-4056-b311-28e80cec454a',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code = '44' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9441248094'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0d5af5e8-e42b-4165-95a9-7b8430a8e593', 'P. Sai Satyanarayana', '9441248094', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_143'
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
    '8e0dd6a6-ecbf-4164-bfb7-e6e54552a438',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '143' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '6301382378'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'ab809985-2819-421f-ba77-5853acb550c9', 'Thota Jayaranga Rajeswari', '6301382378', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_144'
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
    '069fcce8-136c-43e2-ab64-1201e70b9ebb',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '144' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9490517019'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '97979dd1-42ae-416a-8523-86f8150d0154', 'H.Adhamkhan', '9490517019', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_13'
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
    '2db56640-dc94-4be3-b073-b64e4c731d65',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '13' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9849279370'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e83463a2-159a-4da4-9430-c33962d1323c', 'M.Afshan', '9849279370', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_14'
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
    '037e920e-4769-4a7c-b926-9d397085ce57',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '14' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9959128186'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'e1d7d1e9-782c-4330-a604-eea4e4d9eee9', 'K.Srinivasa Rao', '9959128186', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_29'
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
    'efc968ae-0f9d-4f7e-872e-817945abbb6f',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '29' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '7981579350'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '0bad51d2-ebc0-427f-a537-3fdc2fc16923', 'P.Nallaiah', '7981579350', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_26'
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
    '1b047ecb-5b2d-45ba-83f0-37f29c52ccf2',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '26' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9573039696'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT 'd0652ed1-e41f-4e06-873c-35125c65f455', 'G.Venkata Ratnam', '9573039696', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_27'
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
    '79bc80c1-02b7-44ac-8678-e8703795884e',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '27' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9490572936'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '06c5b722-4eba-4b49-888f-9842123f3683', 'K.Dayasagar', '9490572936', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_28'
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
    '063ee353-bad3-40c1-91cb-81f629189dce',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '28' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '9948234360'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '62b0ba6c-b711-4cd3-bf97-3e263888a8d8', 'T Padmavathi', '9948234360', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_54'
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
    '00c5ebf2-9fab-4b42-b195-af396cc183da',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code = '54' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;

WITH existing_staff AS (
    SELECT id FROM staff WHERE mobile_number = '8919336488'
),
new_staff AS (
    INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
    SELECT '781c78ed-70d9-4aa0-b0d1-16ec4f2a501d', 'K Mohan Chowdary', '8919336488', 'OTP', 'STAFF', 'ACTIVE', 'FERTILIZERS_SOA_55'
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
    '074f791d-f9b7-4b9e-864e-fac18ab72188',
    final_staff.id,
    '83a87242-8ab0-4ad9-a854-89288a70b564',
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code = '55' AND mandal_code IS NULL LIMIT 1)
FROM final_staff;


