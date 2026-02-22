-- Disable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff NO FORCE ROW LEVEL SECURITY;
ALTER TABLE staff DISABLE ROW LEVEL SECURITY;

--create adas staff
INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'be3c5227-851f-4a2c-a2a7-98da1acfee65', 'Dhana Raju', '8331057106', NULL, 'ada.addanki@gmail.com', NULL, NULL, 'ADA_24', NULL, 'ACTIVE',
    'ada.addanki@gmail.com', 'ADA_Addanki', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '15f53b80-020c-46b0-b277-4e0be2bc6caf', 'KANKIPATI SAVITRI', '8331056484', NULL, 'agriego.adt@gmail.com', NULL, NULL, 'ADA_1', NULL, 'ACTIVE',
    'agriego.adt@gmail.com', 'ADA_Addateegala', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3749d7df-9dc1-4318-889e-35481bcc9dcb', 'B Balavardiraju', '8331057499', NULL, 'rajubalavardi@gmail.com', NULL, NULL, 'ADA_69', NULL, 'ACTIVE',
    'rajubalavardi@gmail.com', 'ADA_Adoni', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1d527072-d611-4b71-8ff0-ca44ccc55cd9', 'KASS Srinivas', '8331056650', NULL, 'adarakvd@gmail.com', NULL, NULL, 'ADA_140', NULL, 'ACTIVE',
    'adarakvd@gmail.com', 'ADA_Akiveedu', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a132fb76-5873-409f-9eea-9bbd49195dd2', 'Kaki Nageswararao', '8331056554', NULL, 'agriego.alm@gmail.com', NULL, NULL, 'ADA_55', NULL, 'ACTIVE',
    'agriego.alm@gmail.com', 'ADA_Alamuru', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '05aad4d8-8481-4dcd-aef3-b40d4ac8eb06', 'RAMAMOHANREDDY KONUDULA', '8331057479', NULL, 'adaallagaddarr@gmail.com', NULL, NULL, 'ADA_74', NULL, 'ACTIVE',
    'adaallagaddarr@gmail.com', 'ADA_Allagadda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '909f12b3-fa77-4bb2-966c-9b3f3bf6f3e9', 'MANCHALA SUNEETHA', '8331057515', NULL, 'adaalur14@gmail.com', NULL, NULL, 'ADA_70', NULL, 'ACTIVE',
    'adaalur14@gmail.com', 'ADA_Alur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '57499d92-4c99-4c3c-bbdf-59bda7f5ce24', 'MUNAWARALI SHAMSI', '8331056514', NULL, 'agriego.amp@gmail.com', NULL, NULL, 'ADA_56', NULL, 'ACTIVE',
    'agriego.amp@gmail.com', 'ADA_Amalapuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '39156094-1432-4b4d-8774-936bac66d019', 'RAMARAO MANDELA', '8331056383', NULL, 'adaakpamc@gmail.com', NULL, NULL, 'ADA_6', NULL, 'ACTIVE',
    'adaakpamc@gmail.com', 'ADA_ANAKAPALLE', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6506abe3-47cf-4f71-92fe-a48e87e0b691', 'MUDIGALLU RAVI', '8331057602', NULL, 'adaranantapur@gmail.com', NULL, NULL, 'ADA_11', NULL, 'ACTIVE',
    'adaranantapur@gmail.com', 'ADA_Anantapuramu', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a0f545c0-1685-4d8d-b9c6-a9dd7d1b4a70', 'Desabattula VenkataKrishna', '8331056569', NULL, 'krishna.vf.019@gmail.com', NULL, NULL, 'ADA_34', NULL, 'ACTIVE',
    'krishna.vf.019@gmail.com', 'ADA_ANAPARTHI', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8073911a-838a-4a98-ba0d-40cd5bfc4f16', 'MohanaRao Vangapandu', '8331056432', NULL, 'adaarakuvally@gmail.com', NULL, NULL, 'ADA_2', NULL, 'ACTIVE',
    'adaarakuvally@gmail.com', 'ADA_ARAKUVALLEY', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '667d449f-2fec-4925-8e36-15202faa2d71', 'Vatturu Devasenamma', '8331057195', NULL, 'adaatmakur1@gmail.com', NULL, NULL, 'ADA_103', NULL, 'ACTIVE',
    'adaatmakur1@gmail.com', 'ADA_Atmakur-Nlr', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1bfe8c87-74d6-447b-9873-552daf0f345c', 'B Anjaneya', '8331057463', NULL, 'adaatkknl1@gmail.com', NULL, NULL, 'ADA_75', NULL, 'ACTIVE',
    'adaatkknl1@gmail.com', 'ADA_Atmakur-Knl', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '38b3a4c8-3400-45b6-860b-cbd1c5521beb', 'SANTHI JAYAPRADA', '8331056872', NULL, 'adaavg@gmail.com', NULL, NULL, 'ADA_62', NULL, 'ACTIVE',
    'adaavg@gmail.com', 'ADA_Avanigadda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '08b0fa0d-a20b-4a7a-a34a-61ef3e86b64e', 'Marripati Nagaraja', '8331057314', NULL, 'adabdvl@gmail.com', NULL, NULL, 'ADA_147', NULL, 'ACTIVE',
    'adabdvl@gmail.com', 'ADA_Badvel', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '45f11a57-a939-4c85-b0d4-83718d4d5f77', 'GOUTHAM Bengalli', '8331056871', NULL, 'adabantumilli324@gmail.com', NULL, NULL, 'ADA_63', NULL, 'ACTIVE',
    'adabantumilli324@gmail.com', 'ADA_Bantumilli', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '07d056db-6b89-4e9c-8268-0b1915afbcaf', 'Lakshmi Addepalli', '8331056978', NULL, 'adarbapatla01@gmail.com', NULL, NULL, 'ADA_25', NULL, 'ACTIVE',
    'adarbapatla01@gmail.com', 'ADA_Bapatla', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b2d2dbce-7db2-46c8-9c1c-7597c6ec0ccd', 'vijayaprasad boddepalli', '8331056418', NULL, 'boddepallivjp@gmail.com', NULL, NULL, 'ADA_132', NULL, 'ACTIVE',
    'boddepallivjp@gmail.com', 'ADA_BHEEMILI', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7dc1c33c-774d-4bba-8716-e15b19402d4f', 'Usharajakumari pidakala', '8331056642', NULL, 'ada.bhimadole@gmail.com', NULL, NULL, 'ADA_38', NULL, 'ACTIVE',
    'ada.bhimadole@gmail.com', 'ADA_Bhimadole', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '438fc483-e099-4216-9f9c-9e76b47093f8', 'Chintala srinivas', '8331056651', NULL, 'adabvrm@gmail.com', NULL, NULL, 'ADA_141', NULL, 'ACTIVE',
    'adabvrm@gmail.com', 'ADA_Bhimavaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c934e678-630a-4d55-bcaa-b6bc2f884ffc', 'Majji Shyamsunder', '8331056269', NULL, 'adabbl@gmail.com', NULL, NULL, 'ADA_134', NULL, 'ACTIVE',
    'adabbl@gmail.com', 'ADA_Bobbili', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e30e3225-fc83-4917-8745-ede717bd87c9', 'KOTESWARARAO NAGANDLA', '8331056261', NULL, 'koteswararao944@gmail.com', NULL, NULL, 'ADA_135', NULL, 'ACTIVE',
    'koteswararao944@gmail.com', 'ADA_Cheepurupalli', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '83f7d5af-ab95-4fa5-b72e-a4036b277992', 'Nagakumar Bandaru', '8331056648', NULL, 'adagrichintalpudi@gmail.com', NULL, NULL, 'ADA_39', NULL, 'ACTIVE',
    'adagrichintalpudi@gmail.com', 'ADA_Chintalapudi', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd9c1948f-9e76-446a-8f0e-9da26465a5db', 'Jahnavi kanta', '8331056445', NULL, 'adactp2020@gmail.com', NULL, NULL, 'ADA_3', NULL, 'ACTIVE',
    'adactp2020@gmail.com', 'ADA_Chintapalli', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'aabe67a0-4b61-4962-bcdf-584f03487d24', 'Badugu Efrayim', '8331057088', NULL, 'adachirala2020@gmail.com', NULL, NULL, 'ADA_26', NULL, 'ACTIVE',
    'adachirala2020@gmail.com', 'ADA_Chirala', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7e8633d0-d9e0-4907-9010-4820fb075def', 'Uma D', '8331057748', NULL, 'adactr@gmail.com', NULL, NULL, 'ADA_30', NULL, 'ACTIVE',
    'adactr@gmail.com', 'ADA_Chittoor', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '41a50b34-37a5-48d0-b3cf-c1e85f9ce0f2', 'Ravindranath V', '8331056402', NULL, 'ravindra1968dora@gmail.com', NULL, NULL, 'ADA_7', NULL, 'ACTIVE',
    'ravindra1968dora@gmail.com', 'ADA_Chodavaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8e4ab2c9-7008-4765-9227-a44ff7aaf952', 'K BalajiNaik', '8331057115', NULL, 'gnaneswar3k@gmail.com', NULL, NULL, 'ADA_96', NULL, 'ACTIVE',
    'gnaneswar3k@gmail.com', 'ADA_Darsi', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2db2a8c0-8067-4dd8-a8f8-ac724ccf5d9d', 'Gajjala Krishnaiah', '8331057603', NULL, 'cheri280308@gmail.com', NULL, NULL, 'ADA_112', NULL, 'ACTIVE',
    'cheri280308@gmail.com', 'ADA_Dharmavaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '08a42a50-e465-4a53-af18-6d38e0ff384f', 'PALLE ASHOKAVARDHANA', '8331057445', NULL, 'adardhone@gmail.com', NULL, NULL, 'ADA_76', NULL, 'ACTIVE',
    'adardhone@gmail.com', 'ADA_Dhone', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b7742a6a-c167-47ed-afc3-9eeea0d6b34d', 'SUBBARAO YANDRAPATI', '8331056641', NULL, 'adagelrwg@yahoo.in', NULL, NULL, 'ADA_40', NULL, 'ACTIVE',
    'adagelrwg@yahoo.in', 'ADA_Eluru', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a2c3d807-ada4-4025-b7fe-313edd41515a', 'Nirmaljyothi Alajangi', '8331056266', NULL, 'glpuramada09@gmail.com', NULL, NULL, 'ADA_92', NULL, 'ACTIVE',
    'glpuramada09@gmail.com', 'ADA_G.L.puram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '78a2a100-0cbf-4863-9214-d579638e7cab', 'Maharajan Karem', '8331056264', NULL, 'adagajapathinagaram2020@gmail.com', NULL, NULL, 'ADA_136', NULL, 'ACTIVE',
    'adagajapathinagaram2020@gmail.com', 'ADA_Gajapathinagaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'df71a1ab-1e3c-420b-adf2-29ffbbee7e85', 'M Suneel', '8331056887', NULL, 'adagnvrm999@gmail.com', NULL, NULL, 'ADA_64', NULL, 'ACTIVE',
    'adagnvrm999@gmail.com', 'ADA_Gannavaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a09105b7-ac2e-4e2e-b67f-296b02953da1', 'Dumavath BalajiNaik', '8331057138', NULL, 'adagiddalur@gmail.com', NULL, NULL, 'ADA_97', NULL, 'ACTIVE',
    'adagiddalur@gmail.com', 'ADA_Giddalur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7a65d058-2788-487c-9db5-11eb2e103fa6', 'MALA VENKATARAMUDU', '8331057604', NULL, 'adargooty@gmail.com', NULL, NULL, 'ADA_12', NULL, 'ACTIVE',
    'adargooty@gmail.com', 'ADA_Gooty', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '11769bbf-e3f1-4e99-9d24-5ba6abe1fd55', 'RAMADEVI Nimmagadda', '8331056874', NULL, 'adagdv39@gmail.com', NULL, NULL, 'ADA_65', NULL, 'ACTIVE',
    'adagdv39@gmail.com', 'ADA_Gudiwada', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cb89dc2a-8d4b-4c44-9696-ddefe6ded3f9', 'Banavat GOPINAIK', '8331057199', NULL, 'adagdr@gmail.com', NULL, NULL, 'ADA_124', NULL, 'ACTIVE',
    'adagdr@gmail.com', 'ADA_Gudur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '75d7a6ed-4242-49cc-8b1a-9bc3a822f646', 'Thotakura Srinivasarao', '8331056918', NULL, 'adarguntur@gmail.com', NULL, NULL, 'ADA_45', NULL, 'ACTIVE',
    'adarguntur@gmail.com', 'ADA_Guntur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fd636602-2025-47e8-a0d8-94f6220201f7', 'Ganugamahaboob AltafAlikhan', '8331057605', NULL, 'ganugakhan@gmail.com', NULL, NULL, 'ADA_113', NULL, 'ACTIVE',
    'ganugakhan@gmail.com', 'ADA_Hindupur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '024931e3-9a26-40f7-8053-7066276dd058', 'rajkumar akkarapaka', '8331057197', NULL, 'ada.indukurpet@gmail.com', NULL, NULL, 'ADA_104', NULL, 'ACTIVE',
    'ada.indukurpet@gmail.com', 'ADA_Indukurpet', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '039a8b92-291c-4fc7-94de-25c0fe367df3', 'Gangadhar yinti', '8331056604', NULL, 'agriego.jpt@gmail.com', NULL, NULL, 'ADA_49', NULL, 'ACTIVE',
    'agriego.jpt@gmail.com', 'ADA_Jaggampeta', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bbd8e90a-1fb4-47dc-93b0-538a9cb39914', 'Bhavani C', '8331056883', NULL, 'adajpt@gmail.com', NULL, NULL, 'ADA_80', NULL, 'ACTIVE',
    'adajpt@gmail.com', 'ADA_Jaggiahpeta', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fea533b2-d266-45d8-86a1-732d0b493a80', 'YS Naik', '8331057303', NULL, 'sankarnaik1980@gmail.com', NULL, NULL, 'ADA_148', NULL, 'ACTIVE',
    'sankarnaik1980@gmail.com', 'ADA_Kadapa', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4268fa69-e2be-46b6-8bcd-c753d717a9c7', 'Sanka Satyanarayana', '8331057606', NULL, 'satyamao2010@gmail.com', NULL, NULL, 'ADA_114', NULL, 'ACTIVE',
    'satyamao2010@gmail.com', 'ADA_Kadiri', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '96695ea4-c7da-440e-8c2b-b5278e3854db', 'ranganadham gangadhararao', '8331056877', NULL, 'ranganadham65@gmail.com', NULL, NULL, 'ADA_41', NULL, 'ACTIVE',
    'ranganadham65@gmail.com', 'ADA_Kaikaluru', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '01cdf87e-7043-4ef7-a43d-cb7df6c7043a', 'Ratnaprasanthi Medabala', '8331056581', NULL, 'ratnaprashanti@gmail.com', NULL, NULL, 'ADA_50', NULL, 'ACTIVE',
    'ratnaprashanti@gmail.com', 'ADA_Kakinada', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '88ac09db-ae03-4df1-ac0c-959be58fea26', 'NP Yellappa', '8331057607', NULL, 'adakalyandurg@gmail.com', NULL, NULL, 'ADA_13', NULL, 'ACTIVE',
    'adakalyandurg@gmail.com', 'ADA_Kalyandurgam', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '22490aa9-f335-4433-92f2-3bcffec577bc', 'AV NarasimhaReddy', '8331057304', NULL, 'adakmlp@gmail.com', NULL, NULL, 'ADA_149', NULL, 'ACTIVE',
    'adakmlp@gmail.com', 'ADA_Kamalapuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1c307bd9-9533-40f5-8620-6c507ebed501', 'P Anasuya', '8331057156', NULL, 'adakandukur@gmail.com', NULL, NULL, 'ADA_105', NULL, 'ACTIVE',
    'adakandukur@gmail.com', 'ADA_Kandukur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1f16bf10-6149-486e-a483-236be659b8a1', 'Eggoni VenkataRamana', '8331057148', NULL, 'adakanigiri@gmail.com', NULL, NULL, 'ADA_98', NULL, 'ACTIVE',
    'adakanigiri@gmail.com', 'ADA_Kanigiri', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b96795d7-4525-445a-8280-456751c4120a', 'BABURAO KAKADA', '8331056588', NULL, 'baburaokakada123@gmail.com', NULL, NULL, 'ADA_51', NULL, 'ACTIVE',
    'baburaokakada123@gmail.com', 'ADA_Karapa', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c0d5e4f2-a978-4be6-8c91-2e5021280eb8', 'NagaRaju Challa', '8331057193', NULL, 'adakavalir@gmail.com', NULL, NULL, 'ADA_106', NULL, 'ACTIVE',
    'adakavalir@gmail.com', 'ADA_Kavali', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '882e265e-eaa3-4b78-90ba-b17a984ab64c', 'Sudhakar N', '8331057489', NULL, 'adarkoilkuntla@gmail.com', NULL, NULL, 'ADA_77', NULL, 'ACTIVE',
    'adarkoilkuntla@gmail.com', 'ADA_Koilakuntla', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0cc0e257-add0-420b-be41-b25fdb8f9ff2', 'BKMALLIKARJUNARAO BILLA', '8331056576', NULL, 'agriego.krk@gmail.com', NULL, NULL, 'ADA_35', NULL, 'ACTIVE',
    'agriego.krk@gmail.com', 'ADA_Korukonda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '103dbe77-1bbf-4a2e-9a75-2b0632dcff0c', 'VenkataRamaRao Madhavarapu', '8331056540', NULL, 'agriego.ktp@gmail.com', NULL, NULL, 'ADA_57', NULL, 'ACTIVE',
    'agriego.ktp@gmail.com', 'ADA_Kothapeta', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b9e937b9-2b61-4156-b01a-b100f3b08d4d', 'Vijaya Limmala', '8331056260', NULL, 'adaktv2017@gmail.com', NULL, NULL, 'ADA_137', NULL, 'ACTIVE',
    'adaktv2017@gmail.com', 'ADA_Kothavalasa', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9b2eb98c-113c-44a0-a144-ea695a4e91a0', 'Boddepalli Rajagopal', '8331056208', NULL, 'Kotturuada@gmail.com', NULL, NULL, 'ADA_117', NULL, 'ACTIVE',
    'Kotturuada@gmail.com', 'ADA_KOTHURU', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9b842100-3267-4d1e-ad13-84b11e840e54', 'Dhulipudi Sujatha', '8331057194', NULL, 'adaregularkovur@gmail.com', NULL, NULL, 'ADA_107', NULL, 'ACTIVE',
    'adaregularkovur@gmail.com', 'ADA_Kovur-Nlr', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1151a109-e770-4d1f-8c9a-0fbae6da2c63', 'CHANDRASEKHAR PYDIMARRI', '8331056647', NULL, 'pcsekharmao@gmail.com', NULL, NULL, 'ADA_36', NULL, 'ACTIVE',
    'pcsekharmao@gmail.com', 'ADA_Kovvur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '570f59ec-765a-439f-9b38-45a84d9751fe', 'Paramata GangaBujjiBabu', '8331056649', NULL, 'adakrpuram@gmail.com', NULL, NULL, 'ADA_42', NULL, 'ACTIVE',
    'adakrpuram@gmail.com', 'ADA_KRPuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0cc5df99-59d6-4d89-b4d8-ae95f0fe7a74', 'ADA Krosur', '8331056936', NULL, 'adar.krosuru@gmail.com', NULL, NULL, 'ADA_86', NULL, 'ACTIVE',
    'adar.krosuru@gmail.com', 'ADA_Krosur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '011ac93f-d4a0-45c8-9bb9-c19cbd015dff', 'salureddy nooka', '8331057433', NULL, 'adaknlagri123@gmail.com', NULL, NULL, 'ADA_71', NULL, 'ACTIVE',
    'adaknlagri123@gmail.com', 'ADA_Kurnool', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '856a283b-b14d-4405-865b-85cc28c9d6c7', 'Mesa Jayarani', '8331057307', NULL, 'adalrpalli64@gmail.com', NULL, NULL, 'ADA_17', NULL, 'ACTIVE',
    'adalrpalli64@gmail.com', 'ADA_Lakkireddypalli', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3473559f-0c41-4ac7-b61a-93da1d49e9c7', 'JagadeeswaraReddy Voddula', '8331056953', NULL, 'ada.mcl400@gmail.com', NULL, NULL, 'ADA_87', NULL, 'ACTIVE',
    'ada.mcl400@gmail.com', 'ADA_Macherla', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '71c9b76e-ae76-4eb1-9d4b-cb573f317901', 'K Srinivasarao', '8331056870', NULL, 'adagrimtm@gmail.com', NULL, NULL, 'ADA_66', NULL, 'ACTIVE',
    'adagrimtm@gmail.com', 'ADA_Machilipatnam', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5a6d3d64-c252-4458-bf88-1e0a92aa13db', 'Balapanuru KrishnaMeenan', '8331057608', NULL, 'adagrioffice1012@gmail.com', NULL, NULL, 'ADA_115', NULL, 'ACTIVE',
    'adagrioffice1012@gmail.com', 'ADA_Madakasira', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5c67233c-9d3c-4be8-9f89-cb92fdafbc9e', 'KShiva Shankar', '8331057745', NULL, 'adagrlmpl@gmail.com', NULL, NULL, 'ADA_18', NULL, 'ACTIVE',
    'adagrlmpl@gmail.com', 'ADA_Madanapalli', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8607740b-7362-4909-a5e9-1546a4fda8c6', 'VENKATAMANI GORUMUCHU', '8331056876', NULL, 'adamandavalli@gmail.com', NULL, NULL, 'ADA_43', NULL, 'ACTIVE',
    'adamandavalli@gmail.com', 'ADA_Mandavalli', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5a9fda70-a28c-4370-a1c1-8057506064f2', 'SreenivasaReddy Gayam', '8331056924', NULL, 'sgayam78@gmail.com', NULL, NULL, 'ADA_46', NULL, 'ACTIVE',
    'sgayam78@gmail.com', 'ADA_Mangalagiri', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '359cf45a-8de9-431b-8d00-ef1eaffaca8a', 'BalajiNaik D', '8331057131', NULL, 'adamrk2012@gmail.com', NULL, NULL, 'ADA_99', NULL, 'ACTIVE',
    'adamrk2012@gmail.com', 'ADA_Markapuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '192ca5af-8b98-4b41-90f9-e50b213140d4', 'kundeti venkataSrinivasara', '8331057100', NULL, 'adamartur99@gmail.com', NULL, NULL, 'ADA_27', NULL, 'ACTIVE',
    'adamartur99@gmail.com', 'ADA_Martur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '44a3dde8-bb6e-48b8-8c19-95f63cc9c0dd', 'Moka Hariprasad', '8331056646', NULL, 'ada.maruteru@gmail.com', NULL, NULL, 'ADA_142', NULL, 'ACTIVE',
    'ada.maruteru@gmail.com', 'ADA_Maruteru', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1f3f89f0-7296-4d17-a7e4-08100e3e527f', 'Syamala Surapaneni', '8331056873', NULL, 'syamalasurapaneni@gmail.com', NULL, NULL, 'ADA_67', NULL, 'ACTIVE',
    'syamalasurapaneni@gmail.com', 'ADA_Movva', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fadadc8c-873d-46fe-ac61-274dc3a3cc54', 'Vaddemanu Venkatasubbaiah', '8331057309', NULL, 'adamdnr1@gmail.com', NULL, NULL, 'ADA_150', NULL, 'ACTIVE',
    'adamdnr1@gmail.com', 'ADA_Muddanur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '05e0b685-8b06-44b7-8a3a-29568486f158', 'VENKATARAMARAO Madavarapu', '8331056521', NULL, 'agriego.mmv@gmail.com', NULL, NULL, 'ADA_58', NULL, 'ACTIVE',
    'agriego.mmv@gmail.com', 'ADA_Mummidivaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6334c6e8-ef83-47eb-bd7e-9b6b114a373b', 'Maddali krishnamurthi', '8331057311', NULL, 'adamydkr@gmail.com', NULL, NULL, 'ADA_151', NULL, 'ACTIVE',
    'adamydkr@gmail.com', 'ADA_Mydukur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '35e05184-15ef-4d76-b4db-41ca11cfa9ca', 'M Srinivasarao', '8331056880', NULL, 'mylavaramada@gmail.com', NULL, NULL, 'ADA_81', NULL, 'ACTIVE',
    'mylavaramada@gmail.com', 'ADA_Mylavaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ffb994b4-6925-4a34-9086-c0655a8024c0', 'Mallisetty Sowbhagyalakshmi', '8331057750', NULL, 'agrinagari1@gmail.com', NULL, NULL, 'ADA_31', NULL, 'ACTIVE',
    'agrinagari1@gmail.com', 'ADA_Nagari', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0cffbd29-dfe9-4c91-a3b7-803c153a29a1', 'SuchendraPrasad M', '8331057200', NULL, 'adagriculturenaidupeta@gmail.com', NULL, NULL, 'ADA_125', NULL, 'ACTIVE',
    'adagriculturenaidupeta@gmail.com', 'ADA_Naidupet', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1fb029aa-8acb-473a-88e8-85ea0904ba36', 'Srinivas IK', '8331056881', NULL, 'adandgm@gmail.com', NULL, NULL, 'ADA_82', NULL, 'ACTIVE',
    'adandgm@gmail.com', 'ADA_Nandigama', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '73bb3810-7a4a-4cfe-a9c0-257c4b4ab262', 'CHILAKA Vijayasekhar', '8331057453', NULL, 'adar-nandikotkur@rediff', NULL, NULL, 'ADA_78', NULL, 'ACTIVE',
    'adar-nandikotkur@rediff', 'ADA_Nandikotkur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '450acfcf-a64f-4505-95fc-3d17e1e66ad3', 'RAJASEKHAR DARA', '8331057469', NULL, 'adarnandyal@gmail.com', NULL, NULL, 'ADA_79', NULL, 'ACTIVE',
    'adarnandyal@gmail.com', 'ADA_Nandyal', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '357fe0c1-7f8d-4c8f-b010-19bccb5ff33d', 'RAVINDRABHARATHI Koduru', '8331056201', NULL, 'adanarasannapeta@gmail.com', NULL, NULL, 'ADA_118', NULL, 'ACTIVE',
    'adanarasannapeta@gmail.com', 'ADA_Narasannapeta', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3a121599-3cd2-4c6e-9a82-09faa7c37b40', 'ANIL KUMARI', '8331056653', NULL, 'adarnsp@gmail.com', NULL, NULL, 'ADA_143', NULL, 'ACTIVE',
    'adarnsp@gmail.com', 'ADA_Narasapuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6f12dffc-5a30-4f98-ae38-d5b09c0cc0be', 'Mastanamma Pidathala', '8331056941', NULL, 'adanrt2011@gmail.com', NULL, NULL, 'ADA_88', NULL, 'ACTIVE',
    'adanrt2011@gmail.com', 'ADA_Narasaraopet', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1aa4ff82-bb53-45a2-99cb-d3c3fceccbb9', 'SRIDEVI TEMBA', '8331056410', NULL, 'adanarsipatnam@gmail.com', NULL, NULL, 'ADA_8', NULL, 'ACTIVE',
    'adanarsipatnam@gmail.com', 'ADA_Narsipatnam', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fd39510b-17fb-4183-88af-cc976cc94d40', 'Nandam Srinivasulu', '8331057196', NULL, 'adanellore@gmail.com', NULL, NULL, 'ADA_108', NULL, 'ACTIVE',
    'adanellore@gmail.com', 'ADA_Nellore', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '56728f27-12f9-488f-a986-a7bf0f122c7b', 'G Vidyasagar', '8331056885', NULL, 'ada.nzd@gmail.com', NULL, NULL, 'ADA_44', NULL, 'ACTIVE',
    'ada.nzd@gmail.com', 'ADA_Nuzvid', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd9e7aa87-75da-4856-8c8b-f3844fd839f6', 'B Ramesh', '8331057081', NULL, 'adaongole@gmail.com', NULL, NULL, 'ADA_100', NULL, 'ACTIVE',
    'adaongole@gmail.com', 'ADA_Ongole', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3336996f-be69-4066-9418-59e8e2a96531', 'JanakiVenkataRamaMohanaRao', '8331056527', NULL, 'agriego.pgv@gmail.com', NULL, NULL, 'ADA_59', NULL, 'ACTIVE',
    'agriego.pgv@gmail.com', 'ADA_P.Gannavaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6d0690be-3191-4d2b-95c3-660f607e1662', 'RaviPrakash R', '8331056452', NULL, 'bakka.prabhakar@gmail.com', NULL, NULL, 'ADA_4', NULL, 'ACTIVE',
    'bakka.prabhakar@gmail.com', 'ADA_Paderu', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e1e05a7d-9180-4249-9aad-08f0426c2e84', 'PARVATHI ADDALA', '8331056652', NULL, 'parvathideepu2014@gmail.com', NULL, NULL, 'ADA_144', NULL, 'ACTIVE',
    'parvathideepu2014@gmail.com', 'ADA_Palakole', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c5e5577b-8fa6-4aee-aff2-d390c50b3a83', 'Ratnakumari Korada', '8331056206', NULL, 'adapalakonda@gmail.com', NULL, NULL, 'ADA_93', NULL, 'ACTIVE',
    'adapalakonda@gmail.com', 'ADA_Palakonda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '98bed783-ad22-4132-9c9b-8476e965201b', 'Yatham Annapurnadevi', '8331057747', NULL, 'adapalamner@gmail.com', NULL, NULL, 'ADA_32', NULL, 'ACTIVE',
    'adapalamner@gmail.com', 'ADA_Palamaner', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '95af7fb4-104b-4d31-a03c-6cbe9faaf691', 'VENKATAMADHU Lingala', '8331056199', NULL, 'adapalasa@gmail.com', NULL, NULL, 'ADA_119', NULL, 'ACTIVE',
    'adapalasa@gmail.com', 'ADA_Palasa', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '121613e7-70ca-4d47-9f36-4994284dea06', 'Swarnalatha Bolla', '8331056875', NULL, 'adapamarru09@gmail.com', NULL, NULL, 'ADA_68', NULL, 'ACTIVE',
    'adapamarru09@gmail.com', 'ADA_Pamarru', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e08f39ed-86e7-459c-a513-297f9fd3d5d3', 'Mohana Rao', '8331057094', NULL, 'adaparchur@gmail.com', NULL, NULL, 'ADA_28', NULL, 'ACTIVE',
    'adaparchur@gmail.com', 'ADA_Parchur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '92babc75-baa9-46ea-9a9f-c7b56f5c2cca', 'Venkatesu Tangella', '8331056268', NULL, 'adaagri.pvp@gmail.com', NULL, NULL, 'ADA_94', NULL, 'ACTIVE',
    'adaagri.pvp@gmail.com', 'ADA_Parvathipuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b51b4730-bc57-4ae0-8666-a8bfc869d634', 'Mohanvijayakumar Adindla', '8331057523', NULL, 'pattikobdaadar@gmail.com', NULL, NULL, 'ADA_72', NULL, 'ACTIVE',
    'pattikobdaadar@gmail.com', 'ADA_Pattikonda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ab32c854-db8b-4fde-8a00-fe481f237355', 'UmaPrasad K', '8331056395', NULL, 'adaregularpayakaraopeta@gmail.com', NULL, NULL, 'ADA_9', NULL, 'ACTIVE',
    'adaregularpayakaraopeta@gmail.com', 'ADA_Payakaraopeta', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b40bace9-4660-4623-8b8c-954daacc2ba0', 'Nalli DyvaKumar', '8331056598', NULL, 'agriego.pdp@gmail.com', NULL, NULL, 'ADA_52', NULL, 'ACTIVE',
    'agriego.pdp@gmail.com', 'ADA_Peddapuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b32780a6-eeb6-464c-acd7-f8239cbd0ac4', 'Kally SwayamPrabha', '8331057609', NULL, 'adapenukonda@gmail.com', NULL, NULL, 'ADA_116', NULL, 'ACTIVE',
    'adapenukonda@gmail.com', 'ADA_Penukonda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3c79008c-82e2-485d-962d-11f01c478bca', 'Srikrishnadevarayalu Battula', '8331056947', NULL, 'ada.piduguralla700@g', NULL, NULL, 'ADA_89', NULL, 'ACTIVE',
    'ada.piduguralla700@g', 'ADA_Piduguralla', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '82a6217a-bb54-4cc6-b305-0916270147f2', 'YV RamanaRao', '8331057752', NULL, 'adarpiler123@gmail.com', NULL, NULL, 'ADA_19', NULL, 'ACTIVE',
    'adarpiler123@gmail.com', 'ADA_Piler', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8c95c940-e5a9-459d-b5f7-281ba7002473', 'Peddu Swathi', '8331056592', NULL, 'agriego.ptp@gmail.com', NULL, NULL, 'ADA_53', NULL, 'ACTIVE',
    'agriego.ptp@gmail.com', 'ADA_Pithapuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a538c635-aaad-444d-be11-6954ec0339c3', 'SIVANAIK KATAVATU', '8331057198', NULL, 'adapdl@gmail.com', NULL, NULL, 'ADA_109', NULL, 'ACTIVE',
    'adapdl@gmail.com', 'ADA_Podalakur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '51efc6e7-e225-4fa3-b01c-482d0ffecd92', 'Ramakoteswari Varla', '8331056973', NULL, 'adaponnur@gmail.com', NULL, NULL, 'ADA_47', NULL, 'ACTIVE',
    'adaponnur@gmail.com', 'ADA_Ponnur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f78dc0df-1705-4d0e-b107-ef9b60207ec9', 'Mamidi MuralidharaReddy', '8331057315', NULL, 'adaprml@gmail.com', NULL, NULL, 'ADA_152', NULL, 'ACTIVE',
    'adaprml@gmail.com', 'ADA_Porumamilla', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b1b24dac-779b-43cf-8894-b16605ce502a', 'pydipati Suresh', '8331057310', NULL, 'sureshagro@yahoo.co.in', NULL, NULL, 'ADA_153', NULL, 'ACTIVE',
    'sureshagro@yahoo.co.in', 'ADA_Prodattur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9805c500-d3a4-44b1-9b2d-1222a15c1954', 'Prabhakarreddy A', '8331057308', NULL, 'adaplvd@gmail.com', NULL, NULL, 'ADA_154', NULL, 'ACTIVE',
    'adaplvd@gmail.com', 'ADA_Pulivendula', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '804ec103-b1c6-48d6-bd55-09a197c942d0', 'SIVAKUMAR CHITRAJU', '8331057746', NULL, 'shivamscag@gmail.com', NULL, NULL, 'ADA_33', NULL, 'ACTIVE',
    'shivamscag@gmail.com', 'ADA_Punganur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd5c31286-b220-4c59-afe0-2ff484241a80', 'Rudraraju Ramesh', '8331057749', NULL, 'putturadar@gmail.com', NULL, NULL, 'ADA_126', NULL, 'ACTIVE',
    'putturadar@gmail.com', 'ADA_Puttur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e75e8563-776d-407f-8048-c0a1bf405507', 'Kandula Kavitha', '8331057313', NULL, 'adakoduragri@gmail.com', NULL, NULL, 'ADA_20', NULL, 'ACTIVE',
    'adakoduragri@gmail.com', 'ADA_RailwayKodur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8d642ae2-e6ab-4e58-b117-8bf05271032f', 'SRINIVASA REDDY', '8331056547', NULL, 'agriego.rjy@gmail.com', NULL, NULL, 'ADA_37', NULL, 'ACTIVE',
    'agriego.rjy@gmail.com', 'ADA_Rajahmundry', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fa1b28fd-7818-40c8-bfa4-1c4b43feb805', 'KOLLA CHANDRARAO', '8331056204', NULL, 'adarajam@gmail.com', NULL, NULL, 'ADA_138', NULL, 'ACTIVE',
    'adarajam@gmail.com', 'ADA_Rajam', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'daec3f70-42b4-4127-a090-88aee4d5cedc', 'G Rameshbabu', '8331057312', NULL, 'rjmpt@gmail.com', NULL, NULL, 'ADA_21', NULL, 'ACTIVE',
    'rjmpt@gmail.com', 'ADA_Rajampeta', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fbf72dcc-ad88-4736-8d4b-ad0234cea467', 'ADUSUMILLI VENKATASIVARANG', '8331056562', NULL, 'agriego.rcpm@gmail.com', NULL, NULL, 'ADA_60', NULL, 'ACTIVE',
    'agriego.rcpm@gmail.com', 'ADA_Ramachandrapuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '337d0662-5bc8-4799-9595-971fa2a54861', 'KVCHOWDARY CHAPARLA', '8331056621', NULL, 'ada.rcvm@gmail.com', NULL, NULL, 'ADA_5', NULL, 'ACTIVE',
    'ada.rcvm@gmail.com', 'ADA_Rampachodavaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e7441ff4-184e-4a53-a55f-cd8579751d2b', 'SRINIVASARAO VADDADI', '8331056203', NULL, 'adaranasthalam1@gmail.com', NULL, NULL, 'ADA_120', NULL, 'ACTIVE',
    'adaranasthalam1@gmail.com', 'ADA_Ranasthalam', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9e747fc1-4686-439a-87c5-5e6d64e9399f', 'Kakularam Sreelatha', '8331057306', NULL, 'adarcty@gmail.com', NULL, NULL, 'ADA_22', NULL, 'ACTIVE',
    'adarcty@gmail.com', 'ADA_Rayachoty', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '01ef1d94-b21f-4b26-8d35-8bde2554f3ce', 'Lakshmanaik L', '8331057610', NULL, 'adarayadurg1@gmail.com', NULL, NULL, 'ADA_14', NULL, 'ACTIVE',
    'adarayadurg1@gmail.com', 'ADA_Rayadurgam', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '699ce1fc-aea4-4a4c-a886-3f2c694dc774', 'Ramamohanrao SJV', '8331056534', NULL, 'agriego.rzl@gmail.com', NULL, NULL, 'ADA_61', NULL, 'ACTIVE',
    'agriego.rzl@gmail.com', 'ADA_Razole', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '617de8bb-3b64-4a82-adcf-24c19011c64a', 'Vijayababu Ragala', '8331056984', NULL, 'adarepalle@gmail.com', NULL, NULL, 'ADA_29', NULL, 'ACTIVE',
    'adarepalle@gmail.com', 'ADA_Repalle', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2d776628-2028-41b5-911a-c05943d371b7', 'Manchikanti Madhusudhanarao', '8331056265', NULL, 'madhu.m.1969@gmail.com', NULL, NULL, 'ADA_95', NULL, 'ACTIVE',
    'madhu.m.1969@gmail.com', 'ADA_Saluru', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9bb925b9-3347-44bb-a26d-49b3b873793c', 'JETTI Subramanyam', '8331057756', NULL, 'adastvd@gmail.com', NULL, NULL, 'ADA_127', NULL, 'ACTIVE',
    'adastvd@gmail.com', 'ADA_Sathyavedu', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e095b8dd-704e-4d23-ad0d-3f35208ef226', 'Singampalli Sridharreddy', '8331056930', NULL, 'sattenapalliada2021@gmail.com', NULL, NULL, 'ADA_90', NULL, 'ACTIVE',
    'sattenapalliada2021@gmail.com', 'ADA_Sattenapalli', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a08744d4-d829-43ec-b523-d9bbeda6a27b', 'Etthamukkala Nirmalakumari', '8331057164', NULL, 'adarskonda@gmail.com', NULL, NULL, 'ADA_101', NULL, 'ACTIVE',
    'adarskonda@gmail.com', 'ADA_Singarayakonda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '312c6cde-5fb5-434e-9b60-b12f8fb37a99', 'Kodavanti Jaganmohanrao', '8331056197', NULL, 'adasompeta@gmail.com', NULL, NULL, 'ADA_121', NULL, 'ACTIVE',
    'adasompeta@gmail.com', 'ADA_Sompeta', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '36edcb65-2715-4513-bb12-186c402f36b5', 'Rajini Baggu', '8331056202', NULL, 'rajini.baggu@gmail.com', NULL, NULL, 'ADA_122', NULL, 'ACTIVE',
    'rajini.baggu@gmail.com', 'ADA_Srikakulam', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '59e0ff14-efd0-4af9-9ed4-6ab0e5a419b5', 'EERRAGUNTLA RAMESHREDDY', '8331057754', NULL, 'adarsrikalahasti@gmail.com', NULL, NULL, 'ADA_128', NULL, 'ACTIVE',
    'adarsrikalahasti@gmail.com', 'ADA_Srikalahasti', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '32bdb245-1287-4224-8104-71e1ca8db80f', 'Gummadi Anitha', '8331057201', NULL, 'spetada@gmail.com', NULL, NULL, 'ADA_129', NULL, 'ACTIVE',
    'spetada@gmail.com', 'ADA_Sullurpet', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '67b9b6e9-822e-4140-9b06-39c28b45508a', 'MURALIKRISHNA PALIVELA', '8331056643', NULL, 'adartpgudem@gmail.com', NULL, NULL, 'ADA_145', NULL, 'ACTIVE',
    'adartpgudem@gmail.com', 'ADA_Tadepalligudem', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '433660d5-b017-4e05-8726-da3064d06fa8', 'Mekala Changalarayudu', '8331057613', NULL, 'adatadipatri@gmail.com', NULL, NULL, 'ADA_15', NULL, 'ACTIVE',
    'adatadipatri@gmail.com', 'ADA_Tadipatri', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '14c451ec-a1da-498d-9a52-43fd133e4ed4', 'VenkataRamesh Mattapalli', '8331056645', NULL, 'ada.tanuku@gmail.com', NULL, NULL, 'ADA_146', NULL, 'ACTIVE',
    'ada.tanuku@gmail.com', 'ADA_Tanuku', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '56790832-471d-49e5-b90f-48b5ffc09d77', 'BUDUMURU VENKATATIRUMALA', '8331056200', NULL, 'adatekkali@gmail.com', NULL, NULL, 'ADA_123', NULL, 'ACTIVE',
    'adatekkali@gmail.com', 'ADA_Tekkali', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'efcfefba-f5e2-4dbd-a232-8f8b244da559', 'Usharani Nalukurthi', '8331056965', NULL, 'adatenali2011@gmail.com', NULL, NULL, 'ADA_48', NULL, 'ACTIVE',
    'adatenali2011@gmail.com', 'ADA_Tenali', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'aefd4f06-1816-486e-bd31-5e88d65e19cc', 'dodda manoharbabu', '8331057753', NULL, 'adartpt@gmail.com', NULL, NULL, 'ADA_130', NULL, 'ACTIVE',
    'adartpt@gmail.com', 'ADA_Tirupathi', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a3dc1050-53ba-4702-ab4c-006808ff7cd8', 'KENNEDY G', '8331056890', NULL, 'adatiruvuru@gmail.com', NULL, NULL, 'ADA_83', NULL, 'ACTIVE',
    'adatiruvuru@gmail.com', 'ADA_Tiruvuru', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '439f049a-dd4f-4fe8-b37b-bb15e64bd903', 'BULLIBABU SUNKARA', '8331056613', NULL, 'bullibabusunkara@gmail.com', NULL, NULL, 'ADA_54', NULL, 'ACTIVE',
    'bullibabusunkara@gmail.com', 'ADA_Tuni', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f65083d9-b6d1-4c78-ac9c-acccc95b364f', 'Parlapalli ChennaReddy', '8331057191', NULL, 'ada.udayagiri@gmail.com', NULL, NULL, 'ADA_110', NULL, 'ACTIVE',
    'ada.udayagiri@gmail.com', 'ADA_Udayagiri', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9cece5ac-2515-43c7-b4a7-bed4c2d1abbc', 'Sunnapuralla Padmaja', '8331057614', NULL, 'sunnapurallapadmaja@gmail.com', NULL, NULL, 'ADA_16', NULL, 'ACTIVE',
    'sunnapurallapadmaja@gmail.com', 'ADA_Uravakonda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '40950aa7-b8b0-4a30-888e-581e6f30903c', 'Kota Vanisree', '8331057751', NULL, 'adarvpd@gmail.com', NULL, NULL, 'ADA_23', NULL, 'ACTIVE',
    'adarvpd@gmail.com', 'ADA_Valmikipuram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a0be044f-8132-4a6f-a42e-d6c86b66259a', 'Nagarjuna Sagar', '8331057202', NULL, 'adavenkatagiri@gmail.com', NULL, NULL, 'ADA_131', NULL, 'ACTIVE',
    'adavenkatagiri@gmail.com', 'ADA_Venkatagiri', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '59d71ebd-20a1-44e6-bd25-bc6487b952e7', 'Venkateswararao B', '8331056879', NULL, 'adavijayawada@gmail.com', NULL, NULL, 'ADA_84', NULL, 'ACTIVE',
    'adavijayawada@gmail.com', 'ADA_Vijayawada', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '237d5958-63fe-493c-a177-f50289b8fb88', 'RAMIREDDY NARAPAREDDY', '8331057192', NULL, 'adavinjamur007@gmail.com', NULL, NULL, 'ADA_111', NULL, 'ACTIVE',
    'adavinjamur007@gmail.com', 'ADA_Vinjamur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6dcdf30c-0381-46ae-aac0-694c417388c6', 'RaviBabu Boyapati', '8331056959', NULL, 'adavinukonda@gmail.com', NULL, NULL, 'ADA_91', NULL, 'ACTIVE',
    'adavinukonda@gmail.com', 'ADA_Vinukonda', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1324afb6-5761-465b-96db-163faf4750d4', 'Manikyambica Gudapati', '8331056425', NULL, 'adarvisakhapatnam@gmail.com', NULL, NULL, 'ADA_133', NULL, 'ACTIVE',
    'adarvisakhapatnam@gmail.com', 'ADA_Visakhapatnam', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ba86bdc4-adf3-4bfb-81ce-f2ad818d41fa', 'Sasikala K', '8331056889', NULL, 'ada.vissannapet@gmail', NULL, NULL, 'ADA_85', NULL, 'ACTIVE',
    'ada.vissannapet@gmail', 'ADA_Visannapeta', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'aeabaf1f-13a4-4a57-9298-e4b72725c88c', 'Nagabhushana Rao', '8331056259', NULL, 'adavizianagaram2020@gmail.com', NULL, NULL, 'ADA_139', NULL, 'ACTIVE',
    'adavizianagaram2020@gmail.com', 'ADA_Vizianagaram', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'eddca70b-50bb-4e67-a9d7-d461f05d6279', 'Prabhakar Bakka', '8331056389', NULL, 'ada.yelamanchilli@gma', NULL, NULL, 'ADA_10', NULL, 'ACTIVE',
    'ada.yelamanchilli@gma', 'ADA_YELAMANCHILI', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'dfdb3211-9dec-4ab7-a2eb-b07692f4564a', 'SHAIK MAHAMMADKHADR', '8331057506', NULL, 'adaryemmiganur@gmail.com', NULL, NULL, 'ADA_73', NULL, 'ACTIVE',
    'adaryemmiganur@gmail.com', 'ADA_Yemmiganur', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);


INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ba43271d-383e-4d0a-a4fb-69da47262ba4', 'k Neeraja', '8331057143', NULL, 'ypalemada@gmail.com', NULL, NULL, 'ADA_102', NULL, 'ACTIVE',
    'ypalemada@gmail.com', 'ADA_Yerragondapalem', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T13:57:20.703750', '2025-04-17T13:57:20.703750'
);

-- create daos staff
INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2f2e9f6d-e09e-455c-b5ad-210ca44e792e', 'Trinadha swamy', '8331056165', NULL, 'jdasklm@gmail.com', NULL, NULL, 'DAO_519', NULL, 'ACTIVE',
    'jdasklm@gmail.com', 'DAO_519', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cfbd629c-5fa4-41aa-96bb-cf0de100669e', 'V.T.Rama Rao', '8331056251', NULL, 'jdavzm16@gmail.com', NULL, NULL, 'DAO_521', NULL, 'ACTIVE',
    'jdavzm16@gmail.com', 'DAO_521', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd3306d0b-d368-4687-9a79-725d6bd56f24', 'K.Robert Paul', '8331056166', NULL, 'manyamdao@gmail.com', NULL, NULL, 'DAO_743', NULL, 'ACTIVE',
    'manyamdao@gmail.com', 'DAO_743', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1953e82a-9e97-4e71-9693-8c1dc2b6a9ca', 'K.Appala Swamy', '8331056253', NULL, 'vspdao1@gmail.com', NULL, NULL, 'DAO_520', NULL, 'ACTIVE',
    'vspdao1@gmail.com', 'DAO_520', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '73befea0-d9de-409a-a453-cbb08f532852', 'B Mohan Rao', '8331056469', NULL, 'akpdao@gmail.com', NULL, NULL, 'DAO_744', NULL, 'ACTIVE',
    'akpdao@gmail.com', 'DAO_744', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3611fa6a-1f92-49d9-b108-2883e276f27d', 'S.B.S.Nandh', '8331056252', NULL, 'daoagriasr@gmail.com', NULL, NULL, 'DAO_745', NULL, 'ACTIVE',
    'daoagriasr@gmail.com', 'DAO_745', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a2c43a84-a120-4359-ab4e-004e4b276879', 'S.Madhava Rao', '8331056502', NULL, 'daoego2022@gmail.com', NULL, NULL, 'DAO_505', NULL, 'ACTIVE',
    'daoego2022@gmail.com', 'DAO_505', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '43b4683e-6bfe-47f2-9ab2-fb2c33e4cdc1', 'N.Vijaya Kumar', '8331056483', NULL, 'jdanccell@gmail.com', NULL, NULL, 'DAO_746', NULL, 'ACTIVE',
    'jdanccell@gmail.com', 'DAO_746', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '88628a0f-4e9c-42a4-a959-d0e9739e10ab', 'V Bose Babu', '8331056501', NULL, 'daokonaseema@gmail.com', NULL, NULL, 'DAO_747', NULL, 'ACTIVE',
    'daokonaseema@gmail.com', 'DAO_747', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e2438879-5b6f-4f9f-885f-5f9cfbf39d4a', 'Z.Venkateswara Rao', '8331056015', NULL, 'daowg.0404@gmail.com', NULL, NULL, 'DAO_523', NULL, 'ACTIVE',
    'daowg.0404@gmail.com', 'DAO_523', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '337a72a7-487d-4596-97a6-326a18160582', 'Habeeb basha', '8331056634', NULL, 'daoeluru@gmail.com', NULL, NULL, 'DAO_748', NULL, 'ACTIVE',
    'daoeluru@gmail.com', 'DAO_748', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2b34b02c-5f1c-49bc-9b53-0a71b0a9b25d', 'SYVS manhara rao', '8331056857', NULL, 'agrikri@gmail.com', NULL, NULL, 'DAO_510', NULL, 'ACTIVE',
    'agrikri@gmail.com', 'DAO_510', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '38e46c0e-a879-417c-97e1-de9a8beb6368', 'DFM vijayakumari', '8331056859', NULL, 'daontrdistrict@gmail.com', NULL, NULL, 'DAO_749', NULL, 'ACTIVE',
    'daontrdistrict@gmail.com', 'DAO_749', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bb66afd9-db1e-4f31-bad4-ab25f8aaaa9d', 'N.Venkateswarlu', '8331056901', NULL, 'jda_guntur007@yahoo.com', NULL, NULL, 'DAO_506', NULL, 'ACTIVE',
    'jda_guntur007@yahoo.com', 'DAO_506', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '83da5e22-edec-4e46-8b7b-a7dd174b6320', 'Ramakrishna', '8331057062', NULL, 'daobapatla@gmail.com', NULL, NULL, 'DAO_750', NULL, 'ACTIVE',
    'daobapatla@gmail.com', 'DAO_750', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1af7101f-994e-4ffe-8617-d761ded87820', 'I.Murali', '8331056902', NULL, 'daopalnadu4422@gmail.com', NULL, NULL, 'DAO_751', NULL, 'ACTIVE',
    'daopalnadu4422@gmail.com', 'DAO_751', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4583c401-001f-47c7-b929-09c8d038bd14', 'S.Srinivasa Rao', '8331057046', NULL, 'jdaprk-ap@nic.in', NULL, NULL, 'DAO_517', NULL, 'ACTIVE',
    'jdaprk-ap@nic.in', 'DAO_517', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ac3fb801-a43e-4c91-8cd1-99d6cdb8b401', 'P Satyavani', '8331057174', NULL, 'jdanellore@gmail.com', NULL, NULL, 'DAO_515', NULL, 'ACTIVE',
    'jdanellore@gmail.com', 'DAO_515', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c22f610c-6873-41e9-a615-8e07ef55133f', 'S.Prasada Rao', '8331057884', NULL, 'agri.daotpt@gmail.com', NULL, NULL, 'DAO_752', NULL, 'ACTIVE',
    'agri.daotpt@gmail.com', 'DAO_752', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '24865688-487b-446a-a8ac-84ecf81a8668', 'J. Muralikrishna', '8331057730', NULL, 'jdactr@rediffmail.com', NULL, NULL, 'DAO_503', NULL, 'ACTIVE',
    'jdactr@rediffmail.com', 'DAO_503', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b623218e-1065-429d-871e-b677654e25fd', 'A.Nageswara Rao', '8331057286', NULL, 'jdakadapa99@gmail.com', NULL, NULL, 'DAO_504', NULL, 'ACTIVE',
    'jdakadapa99@gmail.com', 'DAO_504', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b6b63ba2-c92e-4ee6-a94b-a4ef60e31b3c', 'B.Chandra Naik', '8331057428', NULL, 'daoannamayya@gmail.com', NULL, NULL, 'DAO_753', NULL, 'ACTIVE',
    'daoannamayya@gmail.com', 'DAO_753', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a2bba805-1a3d-4008-84f0-9262034aedac', 'P.L.Vara Lakshmi', '8331057415', NULL, 'kurnooljda@gmail.com', NULL, NULL, 'DAO_511', NULL, 'ACTIVE',
    'kurnooljda@gmail.com', 'DAO_511', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'db272deb-894c-4e15-9e42-fa1c9c05f765', 'T.Mohana Rao', '8331057582', NULL, 'daonandyal@gmail.com', NULL, NULL, 'DAO_755', NULL, 'ACTIVE',
    'daonandyal@gmail.com', 'DAO_755', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '45a26c9b-4c79-4861-98cf-dcdab3e2b331', 'U.Uma Maheswaramma', '8331057599', NULL, 'jdagrioffice@gmail.com', NULL, NULL, 'DAO_502', NULL, 'ACTIVE',
    'jdagrioffice@gmail.com', 'DAO_502', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9e80b523-12b2-4f79-9da9-d2b8bbc87b99', 'Y.V.Subba Rao', '8331057187', NULL, 'daosathyasai@gmail.com', NULL, NULL, 'DAO_754', NULL, 'ACTIVE',
    'daosathyasai@gmail.com', 'DAO_754', NULL, 'STAFF', ARRAY['LEGACY_READ']::"Privilege"[], 'OTP',
    false, '2025-04-17T14:10:31.167329', '2025-04-17T14:10:31.167329'
);


-- Enable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff FORCE ROW LEVEL SECURITY;