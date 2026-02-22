-- Disable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff NO FORCE ROW LEVEL SECURITY;
ALTER TABLE staff DISABLE ROW LEVEL SECURITY;

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '02f989cb-cef0-4af1-a46e-f13a9bcef033', 'Suvarnakumari M', '8331056485', NULL, 'agriegomao.addateegala@gm', NULL, NULL, 'MAO_4887', NULL, 'ACTIVE',
    'agriegomao.addateegala@gm', 'MAO_4887', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f9251794-a308-41d7-8b3b-858120090b8c', 'Karri Umamaheswari', '8331056437', NULL, 'maoananthagiri@gmail.com', NULL, NULL, 'MAO_4845', NULL, 'ACTIVE',
    'maoananthagiri@gmail.com', 'MAO_4845', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2a97b5d5-11ea-49ee-a8aa-fa6595a0ca83', 'Phaniraj Varma', '8331056453', NULL, 'maoarakuvalley160@gmail.com', NULL, NULL, 'MAO_4844', NULL, 'ACTIVE',
    'maoarakuvalley160@gmail.com', 'MAO_4844', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3d286c8b-cb01-4cdb-b4f8-4deed7f780eb', 'BONDAPALLI SREENIVASARAO', '8331056448', NULL, 'maochp2022@gmail.com', NULL, NULL, 'MAO_4849', NULL, 'ACTIVE',
    'maochp2022@gmail.com', 'MAO_4849', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '30ff8322-ee9b-4c8b-824c-426b87314e06', 'Devarakonda Srinivasarao', '8331056629', NULL, 'srinivasaraodevarakonda126@g.', NULL, NULL, 'MAO_4732', NULL, 'ACTIVE',
    'srinivasaraodevarakonda126@g.', 'MAO_4732', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '20e783fc-6acd-4a41-a29c-f96c08fb23e5', 'R Prashanthi', '8331056624', NULL, 'maodevipatnam@gmail.com', NULL, NULL, 'MAO_4885', NULL, 'ACTIVE',
    'maodevipatnam@gmail.com', 'MAO_4885', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '01e9f0b7-e0ab-4fe6-875d-e150204d80cb', 'Chukka Neelaveni', '8331056436', NULL, 'maodumbriguda21@gmail.com', NULL, NULL, 'MAO_4843', NULL, 'ACTIVE',
    'maodumbriguda21@gmail.com', 'MAO_4843', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1de6c5ef-967c-47fe-a897-08bfcb3d5d55', 'Thuccha Madhusudhanara', '8331056449', NULL, 'tmsraoao@gmail.com', NULL, NULL, 'MAO_4850', NULL, 'ACTIVE',
    'tmsraoao@gmail.com', 'MAO_4850', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd0d158a7-28fc-4ab2-8051-3e265351f461', 'LRB Patrudu', '8331056457', NULL, 'atlarameshsri@gmail.com', NULL, NULL, 'MAO_4848', NULL, 'ACTIVE',
    'atlarameshsri@gmail.com', 'MAO_4848', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '51b19ab0-ab04-4930-9609-72dcec053ffc', 'Viswanadham Karanam', '8331056486', NULL, 'agriegomao.gangavaram@gm', NULL, NULL, 'MAO_4894', NULL, 'ACTIVE',
    'agriegomao.gangavaram@gm', 'MAO_4894', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '50f9c7ae-874f-4c7d-a268-09ac685ed6df', 'MACHETTI LEELAVATHI', '8331056443', NULL, 'maohukumpeta@gmail.com', NULL, NULL, 'MAO_4846', NULL, 'ACTIVE',
    'maohukumpeta@gmail.com', 'MAO_4846', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'be623b03-f2ce-42c4-b7b6-a6c0b8feefde', 'uma devi', '8331056450', NULL, 'mymailuma@gmail.com', NULL, NULL, 'MAO_4851', NULL, 'ACTIVE',
    'mymailuma@gmail.com', 'MAO_4851', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9bd9e174-0c21-426b-b762-ffa5198283d8', 'Srilakshmi perumalla', '8331056627', NULL, 'sribap@gmail.com', NULL, NULL, 'MAO_4731', NULL, 'ACTIVE',
    'sribap@gmail.com', 'MAO_4731', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9f48ce5b-46d1-43a1-9503-d3c513d83489', 'Komarapati Venkateswarlu', '8331056625', NULL, 'kvenkateswarlu1984@gmail.com', NULL, NULL, 'MAO_4884', NULL, 'ACTIVE',
    'kvenkateswarlu1984@gmail.com', 'MAO_4884', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '446ade11-8cce-485a-af1d-b575c134abd8', 'Mojjada SrinivasaBabu', '8331056458', NULL, 'agri.mput123@gmail.', NULL, NULL, 'MAO_4841', NULL, 'ACTIVE',
    'agri.mput123@gmail.', 'MAO_4841', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '140a1e57-ffac-4a72-afbc-15531de03ec7', 'sornapudi suryakumari', '8331056454', NULL, 'aopaderu@gmail.com', NULL, NULL, 'MAO_4847', NULL, 'ACTIVE',
    'aopaderu@gmail.com', 'MAO_4847', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '665a6ce3-6cd0-4bf5-baeb-94c56441f8da', 'Srinivas Adduru', '8331056455', NULL, 'adduru.srinivas@gmail.', NULL, NULL, 'MAO_4842', NULL, 'ACTIVE',
    'adduru.srinivas@gmail.', 'MAO_4842', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e9ca15fc-fd6c-4b17-9936-788382a72324', 'Pediredla Chakradhar', '8331056487', NULL, 'chakri.ram99@gmail.', NULL, NULL, 'MAO_4888', NULL, 'ACTIVE',
    'chakri.ram99@gmail.', 'MAO_4888', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7c50d07f-118a-444c-8263-a23d4887f185', 'kintukuri Rao', '8331056623', NULL, 'maorampachodavaram123@gmail', NULL, NULL, 'MAO_4895', NULL, 'ACTIVE',
    'maorampachodavaram123@gmail', 'MAO_4895', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'deb70fdf-c7c3-4721-a12c-43ab1f5e9168', 'N RaghuKumar', '8331056628', NULL, 'agriego.vrpuram@gmail.', NULL, NULL, 'MAO_4733', NULL, 'ACTIVE',
    'agriego.vrpuram@gmail.', 'MAO_4733', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '78521800-511b-4230-b6b8-3d4428b223ff', 'Usha v', '8331056546', NULL, 'usha.velivela@ap.gov.', NULL, NULL, 'MAO_4886', NULL, 'ACTIVE',
    'usha.velivela@ap.gov.', 'MAO_4886', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '98a3d31f-ad87-44d4-a829-f812d38e95a6', 'robin Sudarshan', '8331056630', NULL, 'robinsudhrshany@gmail.com', NULL, NULL, 'MAO_6063', NULL, 'ACTIVE',
    'robinsudhrshany@gmail.com', 'MAO_6063', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '48bfce04-81bb-4a01-9ad7-ebf68aa69d01', 'PUBP Rangachary', '8331056385', NULL, 'rangachary.pubp@gmail.com', NULL, NULL, 'MAO_4871', NULL, 'ACTIVE',
    'rangachary.pubp@gmail.com', 'MAO_4871', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd4fa9820-b0fb-43a2-9a11-bd273cfca0c0', 'Bandaru sankargovind', '8331056392', NULL, 'govindgreens@gmail.com', NULL, NULL, 'MAO_4878', NULL, 'ACTIVE',
    'govindgreens@gmail.com', 'MAO_4878', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '63223043-e0db-4b92-b8a2-23e085f90150', 'B Bhaskararao', '8331056408', NULL, 'rp98ento@gmail.com', NULL, NULL, 'MAO_4873', NULL, 'ACTIVE',
    'rp98ento@gmail.com', 'MAO_4873', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f5b98a46-737f-4afd-b8a9-abbd69db4a84', 'Krushnaveni Alanka', '8331056407', NULL, 'maocheedikada@gmail.com', NULL, NULL, 'MAO_4858', NULL, 'ACTIVE',
    'maocheedikada@gmail.com', 'MAO_4858', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1f36a227-1726-4f39-a49a-f5a13d1e5783', 'Edulakanti Pavani', '8331056404', NULL, 'tanukupavani@gmail.com', NULL, NULL, 'MAO_4872', NULL, 'ACTIVE',
    'tanukupavani@gmail.com', 'MAO_4872', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '90011bdd-9cc2-4cfb-8743-1433b2bb4a6f', 'YERNIKANTAMMA Lekkala', '8331056406', NULL, 'devaeapallimao@gmail.cm', NULL, NULL, 'MAO_4859', NULL, 'ACTIVE',
    'devaeapallimao@gmail.cm', 'MAO_4859', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '882fbd98-8a9e-45c3-b75c-ba4cb373d2d8', 'Sudharani K', '8331056415', NULL, 'maogolugonda2013@gmail.com', NULL, NULL, 'MAO_4853', NULL, 'ACTIVE',
    'maogolugonda2013@gmail.com', 'MAO_4853', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '227fe6ac-de9d-4abb-b8dd-4ae068cb25e3', 'Majji VSSekhar', '8331056405', NULL, 'maokotapadu@gmail.com', NULL, NULL, 'MAO_4860', NULL, 'ACTIVE',
    'maokotapadu@gmail.com', 'MAO_4860', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b460a2c0-3ffe-4e54-9876-8e8152ea7759', 'M Swapna', '8331056386', NULL, 'maokasimkota@gmail.com', NULL, NULL, 'MAO_4876', NULL, 'ACTIVE',
    'maokasimkota@gmail.com', 'MAO_4876', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bc4ed73c-46ca-412d-8556-01cca1aa7d14', 'Sarojini Bheemireddy', '8331056397', NULL, 'maonakkapalli@gmail.com', NULL, NULL, 'MAO_4874', NULL, 'ACTIVE',
    'maonakkapalli@gmail.com', 'MAO_4874', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '97d2a98f-618e-431e-ae10-d9256f1df037', 'Chaduvula Chiranjeevirao', '8331056398', NULL, 'chchiranjivi2014@gmail.com', NULL, NULL, 'MAO_4875', NULL, 'ACTIVE',
    'chchiranjivi2014@gmail.com', 'MAO_4875', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '91c25cb0-64bc-49d6-9be3-606b49f48fa3', 'joshnakumari chetty', '8331056387', NULL, 'joshnakumari.ao@gmail.com', NULL, NULL, 'MAO_4877', NULL, 'ACTIVE',
    'joshnakumari.ao@gmail.com', 'MAO_4877', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '84dbfd06-7d72-4c8f-b9a9-3a6ac3636d54', 'Umaprasad K', '8331056401', NULL, 'maonakapalli@gmail.com', NULL, NULL, 'MAO_4880', NULL, 'ACTIVE',
    'maonakapalli@gmail.com', 'MAO_4880', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3dd62ebb-e7e6-42be-8f24-d34968808c74', 'Duripalli Apparao', '8331056413', NULL, 'apparao.mao@gmail.com', NULL, NULL, 'MAO_4854', NULL, 'ACTIVE',
    'apparao.mao@gmail.com', 'MAO_4854', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '57265cba-dfc6-4a76-aa85-73bd59562e91', 'Challakonda Sailaja', '8331056399', NULL, 'sailajac.agri@gmail.com', NULL, NULL, 'MAO_4852', NULL, 'ACTIVE',
    'sailajac.agri@gmail.com', 'MAO_4852', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b4278a9c-8016-4aa5-8d57-8c3db9fda524', 'Chandravathi chitikela', '8331056429', NULL, 'chandravathi1972@gmail.com', NULL, NULL, 'MAO_4870', NULL, 'ACTIVE',
    'chandravathi1972@gmail.com', 'MAO_4870', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5573f919-01aa-4db3-9cdb-b7592697876c', 'Potnuri Adinaryana', '8331056396', NULL, 'adhi.potnuri123@gma', NULL, NULL, 'MAO_4881', NULL, 'ACTIVE',
    'adhi.potnuri123@gma', 'MAO_4881', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5ab1d248-fa96-411d-9d2a-5bd1ca6358c3', 'Chinta Sumantha', '8331056393', NULL, 'mao.rambilli1@gmail.', NULL, NULL, 'MAO_4883', NULL, 'ACTIVE',
    'mao.rambilli1@gmail.', 'MAO_4883', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b4475be5-8d08-4fc8-8d81-0db798803c92', 'Roopa D', '8331056414', NULL, 'roopaadari80@gmail.com', NULL, NULL, 'MAO_4856', NULL, 'ACTIVE',
    'roopaadari80@gmail.com', 'MAO_4856', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fa264469-fd3b-4933-8acc-394519545dd6', 'Suddapalli VijayaLakshmi', '8331056416', NULL, 'roluguntamao2019@mail.com', NULL, NULL, 'MAO_4855', NULL, 'ACTIVE',
    'roluguntamao2019@mail.com', 'MAO_4855', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '71f06122-c779-4ca9-a6a0-86cb706d09eb', 'Sowjanya D', '8331056394', NULL, 'soujichandrathota@gmail.com', NULL, NULL, 'MAO_4882', NULL, 'ACTIVE',
    'soujichandrathota@gmail.com', 'MAO_4882', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '426f329a-d636-43d3-863b-3af348d1681b', 'Potala Satyanarayna', '8331056428', NULL, 'satyanarayanapotala@gmail.com', NULL, NULL, 'MAO_4861', NULL, 'ACTIVE',
    'satyanarayanapotala@gmail.com', 'MAO_4861', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f64ee2b7-5b44-46b2-a3d5-9b1f2448b66f', 'mopuri vasudevarao', '8331056417', NULL, 'maovmadugula@gmail.com', NULL, NULL, 'MAO_4857', NULL, 'ACTIVE',
    'maovmadugula@gmail.com', 'MAO_4857', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b2553e0c-3538-441b-af60-ef484431708f', 'MohanRao Polimera', '8331056391', NULL, 'mohanaraopolimera@gmail.com', NULL, NULL, 'MAO_4879', NULL, 'ACTIVE',
    'mohanaraopolimera@gmail.com', 'MAO_4879', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '149888bf-4661-47ef-8671-ff5e1d3cf0b2', 'Jenne Sasikala', '8331057634', NULL, 'maoanantapuram@gmail.com', NULL, NULL, 'MAO_5330', NULL, 'ACTIVE',
    'maoanantapuram@gmail.com', 'MAO_5330', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5e0304ee-026b-462a-b09f-9495ad25d084', 'sucharita galam', '8331057638', NULL, 'maoatmakur1234@gmail.com', NULL, NULL, 'MAO_5322', NULL, 'ACTIVE',
    'maoatmakur1234@gmail.com', 'MAO_5322', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '34b391ae-85c1-49cf-add7-786bca469804', 'Prudhvisagar S', '8331057633', NULL, 'mao.beluguppa@gmai', NULL, NULL, 'MAO_5318', NULL, 'ACTIVE',
    'mao.beluguppa@gmai', 'MAO_5318', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e544eb82-ea0e-4f15-9162-c188c19062f2', 'PULICHERLA SAIKUMAR', '8331057703', NULL, 'maobommanahal@gmail.com', NULL, NULL, 'MAO_5307', NULL, 'ACTIVE',
    'maobommanahal@gmail.com', 'MAO_5307', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'eeee2263-9108-4e8c-b440-392928c859f3', 'Saritha S', '8331057632', NULL, 'saritha.punith@gmail.', NULL, NULL, 'MAO_5320', NULL, 'ACTIVE',
    'saritha.punith@gmail.', 'MAO_5320', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd5e5c062-d91b-471c-9883-a0312f3339d5', 'Midde SamsunderReddy', '8331057637', NULL, 'maobksamudram@gmail.com', NULL, NULL, 'MAO_5329', NULL, 'ACTIVE',
    'maobksamudram@gmail.com', 'MAO_5329', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '99a467f8-ace2-4f9a-af57-f1293569c1a4', 'Krishnakishore Reddy', '8331057701', NULL, 'nirmal.1060@gmail.com', NULL, NULL, 'MAO_5304', NULL, 'ACTIVE',
    'nirmal.1060@gmail.com', 'MAO_5304', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ab65b807-6157-422b-8867-63f279145d12', 'Somasekhar P', '8331057641', NULL, 'maogarladinne@gmail.com', NULL, NULL, 'MAO_5324', NULL, 'ACTIVE',
    'maogarladinne@gmail.com', 'MAO_5324', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0304e3bb-2a60-4e43-8be4-cb5893860ff6', 'Pathan MusthaqAhamad', '8331057650', NULL, 'maogooty@gmail.com', NULL, NULL, 'MAO_5310', NULL, 'ACTIVE',
    'maogooty@gmail.com', 'MAO_5310', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '24bf0a76-830e-48ea-9c04-2c3f4758b19f', 'NirmalKumar M', '8331057704', NULL, 'maogummagatta@gmail.com', NULL, NULL, 'MAO_5319', NULL, 'ACTIVE',
    'maogummagatta@gmail.com', 'MAO_5319', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0e34a0e8-ace8-4e94-96d6-9d25d18331bf', 'Talari EliaVijayaKumar', '8331057688', NULL, 'gtlmao348@gmail.com', NULL, NULL, 'MAO_5309', NULL, 'ACTIVE',
    'gtlmao348@gmail.com', 'MAO_5309', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '71921660-bfe4-4526-b7ad-5eeeba563664', 'JagadeeshBabu RD', '8331057630', NULL, 'rdjbabu@gmail.com', NULL, NULL, 'MAO_5321', NULL, 'ACTIVE',
    'rdjbabu@gmail.com', 'MAO_5321', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bd2a1aab-72f7-45e0-96ef-cc338206eea8', 'S Jaffer', '8331057625', NULL, 'maokambadur@gmail.com', NULL, NULL, 'MAO_5334', NULL, 'ACTIVE',
    'maokambadur@gmail.com', 'MAO_5334', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5f548a88-5791-4051-9c0b-557c3c82b218', 'SravanKumar Adavani', '8331057702', NULL, 'aadavano@gmail.com', NULL, NULL, 'MAO_5306', NULL, 'ACTIVE',
    'aadavano@gmail.com', 'MAO_5306', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'abe6736f-f7ee-4ca0-9036-338c0558e633', 'BATTINI VIJAYAKUMAR', '8331057639', NULL, 'bvijayakumar8684@gmail.com', NULL, NULL, 'MAO_5323', NULL, 'ACTIVE',
    'bvijayakumar8684@gmail.com', 'MAO_5323', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2b0d75a7-9ae8-436d-9751-3c9b82395880', 'A Mahesh', '8331057628', NULL, 'mao.kundurpi@gmail.', NULL, NULL, 'MAO_5333', NULL, 'ACTIVE',
    'mao.kundurpi@gmail.', 'MAO_5333', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '17da6c37-1509-4e23-8cce-c2b3dddf3ae8', 'Chunchula Channaveeraswa', '8331057684', NULL, 'maonarpala@gmail.com', NULL, NULL, 'MAO_5328', NULL, 'ACTIVE',
    'maonarpala@gmail.com', 'MAO_5328', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '42d32c44-f13a-4ae2-9d42-a598ab98e91f', 'Diyya LeenaVasundhar', '8331057651', NULL, 'pamidimao13@gmail.com', NULL, NULL, 'MAO_5315', NULL, 'ACTIVE',
    'pamidimao13@gmail.com', 'MAO_5315', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fb881c43-6fc6-4e68-9ec2-d2f22e1c1701', 'Madasari Anjaneyulu', '8331057685', NULL, 'maopeddapappur@gmail.com', NULL, NULL, 'MAO_5314', NULL, 'ACTIVE',
    'maopeddapappur@gmail.com', 'MAO_5314', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '78093298-847d-494b-8bf0-3ccffb30b627', 'Malleswari Chinnasati', '8331057653', NULL, 'maopeddavdugur@gmail.com', NULL, NULL, 'MAO_5311', NULL, 'ACTIVE',
    'maopeddavdugur@gmail.com', 'MAO_5311', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0a465839-84c8-456f-8a68-994fc0970105', 'Kaathyaayani R', '8331057683', NULL, 'maoputlur@gmail.com', NULL, NULL, 'MAO_5326', NULL, 'ACTIVE',
    'maoputlur@gmail.com', 'MAO_5326', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a7290963-00fd-48a7-83a5-9f9de1cfd5e9', 'PAPPUR SREEVANI', '8331057642', NULL, 'rapthadumao8@gmail.com', NULL, NULL, 'MAO_5331', NULL, 'ACTIVE',
    'rapthadumao8@gmail.com', 'MAO_5331', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2b954334-4bf1-4692-a0a7-8078ead529a0', 'KOTHURU MAHENDRA', '8331057699', NULL, 'maorayadurg123@gmail.com', NULL, NULL, 'MAO_5305', NULL, 'ACTIVE',
    'maorayadurg123@gmail.com', 'MAO_5305', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0828ee6c-7c41-45ac-be48-77906e205545', 'Vasuki Rani', '8331057629', NULL, 'maosettur@gmail.com', NULL, NULL, 'MAO_5332', NULL, 'ACTIVE',
    'maosettur@gmail.com', 'MAO_5332', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e219534d-15b5-4f41-b34a-d510360822a0', 'AnveshKumar Nandyala', '8331057652', NULL, 'singanamalamao@gmail.com', NULL, NULL, 'MAO_5325', NULL, 'ACTIVE',
    'singanamalamao@gmail.com', 'MAO_5325', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '73c958e7-1e1a-416f-8d0f-a8d1b8791055', 's mahitha', '8331057680', NULL, 'mahikiran4479@gmail.com', NULL, NULL, 'MAO_5313', NULL, 'ACTIVE',
    'mahikiran4479@gmail.com', 'MAO_5313', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2746fd43-2383-4b4b-b7ee-9b9f352109ee', 'Subhakar Gantepogu', '8331057687', NULL, 'maouravakonda@gmail.com', NULL, NULL, 'MAO_5317', NULL, 'ACTIVE',
    'maouravakonda@gmail.com', 'MAO_5317', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6e036edd-6a28-4c9a-8060-63400cb2c3b7', 'Beesu Madhukar', '8331057689', NULL, 'mao.vajrakarur@gmail', NULL, NULL, 'MAO_5316', NULL, 'ACTIVE',
    'mao.vajrakarur@gmail', 'MAO_5316', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5823b9b3-382a-4820-8c5c-4def434846bf', 'H Pennaiah', '8331057690', NULL, 'maovidapanakal@gmail.com', NULL, NULL, 'MAO_5308', NULL, 'ACTIVE',
    'maovidapanakal@gmail.com', 'MAO_5308', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '63e0f394-b2f5-41b4-a435-5aa1c0d1c31b', 'MahaboobBasha Shaik', '8331057655', NULL, 'maoyadiki@gmail.com', NULL, NULL, 'MAO_5312', NULL, 'ACTIVE',
    'maoyadiki@gmail.com', 'MAO_5312', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c7c52503-5903-43dd-97a0-637edf929eae', 'Ramakrishnudu B', '8331057681', NULL, 'maoyellanur@gmail.com', NULL, NULL, 'MAO_5327', NULL, 'ACTIVE',
    'maoyellanur@gmail.com', 'MAO_5327', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '31808377-4a5b-458e-a581-af264e6683e1', 'U Muralimohan', '8331057793', NULL, 'bkothakotamao@gmail.com', NULL, NULL, 'MAO_5391', NULL, 'ACTIVE',
    'bkothakotamao@gmail.com', 'MAO_5391', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'aef74b72-4136-4fd7-bac8-91b798c09707', 'Bellam Geetha', '8331057331', NULL, 'maochinnamandem@gmail.com', NULL, NULL, 'MAO_5236', NULL, 'ACTIVE',
    'maochinnamandem@gmail.com', 'MAO_5236', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '232d6b50-1397-444d-8ce6-8e42b7a4d2af', 'Sandeep P', '8331057370', NULL, 'maochitvel99@gmail.com', NULL, NULL, 'MAO_5245', NULL, 'ACTIVE',
    'maochitvel99@gmail.com', 'MAO_5245', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b3b5df4e-1c73-4324-b0f3-4f7c45758fe0', 'K Gouthami', '8331057336', NULL, 'maogaliveedu2023@gmail.com', NULL, NULL, 'MAO_5235', NULL, 'ACTIVE',
    'maogaliveedu2023@gmail.com', 'MAO_5235', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bcbecaf9-ddaa-40c1-84db-a23b183e3713', 'Rathnamma Talari', '8331057803', NULL, 'rathnatalari111@gmail.com', NULL, NULL, 'MAO_5370', NULL, 'ACTIVE',
    'rathnatalari111@gmail.com', 'MAO_5370', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e0305874-ce2a-4129-aa8c-f0f47e23fee8', 'M Lavanya', '8331057805', NULL, 'maokalkada@gmail.com', NULL, NULL, 'MAO_5371', NULL, 'ACTIVE',
    'maokalkada@gmail.com', 'MAO_5371', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1fa0ab2e-83c6-4fbc-975e-085fc76242bb', 'MAMATHAREDDY Gantlareddy', '8331057804', NULL, 'mamathareddy627@gmail.com', NULL, NULL, 'MAO_5387', NULL, 'ACTIVE',
    'mamathareddy627@gmail.com', 'MAO_5387', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c990761a-ea59-44c4-96ed-87ea9e7830fc', 'G Sudhakar', '8331057369', NULL, 'maorlykodur@gmail.com', NULL, NULL, 'MAO_5249', NULL, 'ACTIVE',
    'maorlykodur@gmail.com', 'MAO_5249', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '80d3c45b-b4a7-4fee-8870-e8a213b4a239', 'S Radha', '8331057792', NULL, 'maokurabalakota@gmail.com', NULL, NULL, 'MAO_5389', NULL, 'ACTIVE',
    'maokurabalakota@gmail.com', 'MAO_5389', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '76b7ef08-2eb9-461e-824a-4ea46f7cf9e9', 'UOOTUPALLI SRAVANI', '8331057827', NULL, 'sravanipilerta@gmail.com', NULL, NULL, 'MAO_5372', NULL, 'ACTIVE',
    'sravanipilerta@gmail.com', 'MAO_5372', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ddb81404-9de9-4c03-a745-321c6b58f73c', 'Rameshbaburao Rao', '8331057332', NULL, 'sureshbabubukke77@gmail.com', NULL, NULL, 'MAO_5240', NULL, 'ACTIVE',
    'sureshbabubukke77@gmail.com', 'MAO_5240', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '32088537-b746-46d2-bfec-8446ea2af409', 'nagaprasad GN', '8331057791', NULL, 'suji.chinna10@gmail.', NULL, NULL, 'MAO_5392', NULL, 'ACTIVE',
    'suji.chinna10@gmail.', 'MAO_5392', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '22865127-e591-4129-b54b-fa0863c67d6a', 'D leelakumari', '8331057795', NULL, 'leela.ao76@gmail.com', NULL, NULL, 'MAO_5367', NULL, 'ACTIVE',
    'leela.ao76@gmail.com', 'MAO_5367', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e1e985d0-12b0-4b92-952b-eeb3cd8981de', 'Gajula Mallikarjun', '8331057365', NULL, 'mallikarjun.mao@gmail.com', NULL, NULL, 'MAO_5243', NULL, 'ACTIVE',
    'mallikarjun.mao@gmail.com', 'MAO_5243', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd87d027a-8580-43d1-af61-88bd20ebf92e', 'muralimohan u', '8331057798', NULL, 'muralimohanuppu@gmail.com', NULL, NULL, 'MAO_5393', NULL, 'ACTIVE',
    'muralimohanuppu@gmail.com', 'MAO_5393', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6b9796d8-a3b0-414c-9e39-a00f50446bad', 'Bhumireddy Mallika', '8331057372', NULL, 'Obulavaripallimao@gmail.com', NULL, NULL, 'MAO_5248', NULL, 'ACTIVE',
    'Obulavaripallimao@gmail.com', 'MAO_5248', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7c1e2fc8-ed2b-41a4-9024-796fd5d37a87', 'B SureshBabu', '8331057802', NULL, 'mao.peddamandyam1', NULL, NULL, 'MAO_5369', NULL, 'ACTIVE',
    'mao.peddamandyam1', 'MAO_5369', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f960a421-fa86-49fb-a76a-f8fe3311581f', 'NKV SUBRAMANYAM', '8331057366', NULL, 'maopenagalur@gmail.com', NULL, NULL, 'MAO_5244', NULL, 'ACTIVE',
    'maopenagalur@gmail.com', 'MAO_5244', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '64c70264-b486-47a0-a90e-cb1345c1880b', 'Ramadevi Obisetty', '8331057823', NULL, 'Chowdamrama@gmail.com', NULL, NULL, 'MAO_5386', NULL, 'ACTIVE',
    'Chowdamrama@gmail.com', 'MAO_5386', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'abd83e09-12ef-41ad-94eb-538dd225a67d', 'Premalatha Ramilla', '8331057797', NULL, 'premalatha.r9985@gmail.', NULL, NULL, 'MAO_5390', NULL, 'ACTIVE',
    'premalatha.r9985@gmail.', 'MAO_5390', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ea0b3626-bc30-4557-a09b-90d675cc48fb', 'Srikar K', '8331057371', NULL, 'maopullampeta@gmail.com', NULL, NULL, 'MAO_5247', NULL, 'ACTIVE',
    'maopullampeta@gmail.com', 'MAO_5247', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ecf002d6-b287-4858-94ae-13bb346e27c8', 'B Sagarika', '8331057364', NULL, 'maorajampet23@gmail.com', NULL, NULL, 'MAO_5246', NULL, 'ACTIVE',
    'maorajampet23@gmail.com', 'MAO_5246', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd4c134fa-82f0-4f72-868d-d39fd2bf1d7c', 'Yeligoti Nagamani', '8331057334', NULL, 'maoramapuram@gmail.com', NULL, NULL, 'MAO_5241', NULL, 'ACTIVE',
    'maoramapuram@gmail.com', 'MAO_5241', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'eb77c375-c241-4b3a-b33f-da7fa8205ecf', 'Mohan Kumar', '8331057848', NULL, 'maoramasamudram@gmail.com', NULL, NULL, 'MAO_5414', NULL, 'ACTIVE',
    'maoramasamudram@gmail.com', 'MAO_5414', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '266897cf-3036-4bb8-9d3d-a843ef4f12f7', 'V Divakar', '8331057328', NULL, 'maoraichoti@gmail.com', NULL, NULL, 'MAO_5239', NULL, 'ACTIVE',
    'maoraichoti@gmail.com', 'MAO_5239', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1afa5c4b-5ccf-4442-85c5-78323168ce17', 'BUKKE Kishorenaik', '8331057329', NULL, 'maosambepalli@gmail.com', NULL, NULL, 'MAO_5237', NULL, 'ACTIVE',
    'maosambepalli@gmail.com', 'MAO_5237', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0ea46c2d-c051-4174-ab0e-e75e99f8356b', 'MAHABOOB BASHA', '8331057330', NULL, 'maotsp@gmail.com', NULL, NULL, 'MAO_5238', NULL, 'ACTIVE',
    'maotsp@gmail.com', 'MAO_5238', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e86e2c7d-7294-451b-a0b5-86abf9fd3beb', 'RamanaKumar KV', '8331057796', NULL, 'venkyrama@yahoo.com', NULL, NULL, 'MAO_5368', NULL, 'ACTIVE',
    'venkyrama@yahoo.com', 'MAO_5368', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '255e9181-eeb8-4d6c-90c9-d611555196bd', 'Hemalatha Muddala', '8331057801', NULL, 'hemalatha.muddula@gmail.', NULL, NULL, 'MAO_5388', NULL, 'ACTIVE',
    'hemalatha.muddula@gmail.', 'MAO_5388', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '00c41549-caee-477b-8b42-2b8a0975d232', 'yenugamandi Swathi', '8331057338', NULL, 'maoveerablli1@gmial.com', NULL, NULL, 'MAO_5242', NULL, 'ACTIVE',
    'maoveerablli1@gmial.com', 'MAO_5242', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fa341de2-ccc7-40b1-9946-17f2d79cf72c', 'Venkatakrishna Korrapati', '8331057109', NULL, 'korrapativenkatakrishna@gmail.', NULL, NULL, 'MAO_5112', NULL, 'ACTIVE',
    'korrapativenkatakrishna@gmail.', 'MAO_5112', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3d2dfa1b-ae32-4a47-8219-2d9a64027819', 'Lokeswari Vuyyuru', '8331056977', NULL, 'maoamarthaluru@gmail.com', NULL, NULL, 'MAO_5086', NULL, 'ACTIVE',
    'maoamarthaluru@gmail.com', 'MAO_5086', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e87b5f7c-e7fc-4659-a448-0eafc50ac3cf', 'SVP Kumari', '8331057105', NULL, 'maojpangulur@gmail.com', NULL, NULL, 'MAO_5105', NULL, 'ACTIVE',
    'maojpangulur@gmail.com', 'MAO_5105', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '316b21d1-1221-4c1b-8c71-72f09dee7e44', 'Rameswaram Chandrasekhar', '8331056980', NULL, 'maobapatla980@gmail.com', NULL, NULL, 'MAO_5093', NULL, 'ACTIVE',
    'maobapatla980@gmail.com', 'MAO_5093', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4b7ec609-d1af-4d5f-9ba7-b492239a8067', 'Meeraiah Gollapothu', '8331056988', NULL, 'maobhattiprolu@gmail.com', NULL, NULL, 'MAO_5089', NULL, 'ACTIVE',
    'maobhattiprolu@gmail.com', 'MAO_5089', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '841028a7-2045-4b83-b8ce-0bf6499a6548', 'Thadiboina BalajiGangadhar', '8331056989', NULL, 'maocherukupalli@gmail.com', NULL, NULL, 'MAO_5090', NULL, 'ACTIVE',
    'maocherukupalli@gmail.com', 'MAO_5090', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3cfd6e17-dd0a-42c7-a5a4-a2b853d20ce7', 'Bhaskararao Katteboyana', '8331057092', NULL, 'kbr8297171789@gmail.com', NULL, NULL, 'MAO_5125', NULL, 'ACTIVE',
    'kbr8297171789@gmail.com', 'MAO_5125', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '21fc30ae-702a-45a6-a237-13a2644051c9', 'Ittyal Sumathi', '8331057090', NULL, 'sumaittyal@gmail.com', NULL, NULL, 'MAO_5123', NULL, 'ACTIVE',
    'sumaittyal@gmail.com', 'MAO_5123', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a186940e-f3c4-4281-a5e8-ff7cfd5b0da8', 'P Venugopal', '8331057099', NULL, 'venugopal.pothineni@gmail.', NULL, NULL, 'MAO_5110', NULL, 'ACTIVE',
    'venugopal.pothineni@gmail.', 'MAO_5110', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3ea13d5b-5090-46e0-8daf-798f46632ceb', 'Subbareddy Devarapalli', '8331057103', NULL, 'ds4reddy@gmail.com', NULL, NULL, 'MAO_5111', NULL, 'ACTIVE',
    'ds4reddy@gmail.com', 'MAO_5111', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5dd46058-1045-4b89-ac53-5ec1042714df', 'kallagunta SudheerBabu', '8331057097', NULL, 'maokaramchedu8@gamil.com', NULL, NULL, 'MAO_5109', NULL, 'ACTIVE',
    'maokaramchedu8@gamil.com', 'MAO_5109', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4aca1bed-238f-4a28-83cb-0c35c25374cd', 'Sumanthkumar M', '8331056983', NULL, 'maokarlapalem1@gmail.com', NULL, NULL, 'MAO_5092', NULL, 'ACTIVE',
    'maokarlapalem1@gmail.com', 'MAO_5092', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2a09f1d1-d8d7-42d8-b77d-abd5f914df6a', 'Rajuvarapu venkateswararao', '8331056972', NULL, 'venkatmao@gmail.com', NULL, NULL, 'MAO_5088', NULL, 'ACTIVE',
    'venkatmao@gmail.com', 'MAO_5088', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3d1b53e4-6806-416a-b460-37438a75dfcf', 'PALAPARTHI SRINIVASARAO', '8331057110', NULL, 'palaparthi711@gmail.com', NULL, NULL, 'MAO_5122', NULL, 'ACTIVE',
    'palaparthi711@gmail.com', 'MAO_5122', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '813e56cc-63cc-415c-ab91-31190d2a7043', 'Bhavanam Anjireddy', '8331057102', NULL, 'kiranhorti@gmail.com', NULL, NULL, 'MAO_5106', NULL, 'ACTIVE',
    'kiranhorti@gmail.com', 'MAO_5106', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6a5aa941-b717-40a1-935a-9aaa90323b47', 'Vemuri Rameshbabu', '8331056987', NULL, 'maonagaram@gmail.com', NULL, NULL, 'MAO_5095', NULL, 'ACTIVE',
    'maonagaram@gmail.com', 'MAO_5095', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c52f50bc-c15d-499b-b2d0-83705d9ed9b3', 'kethavath sarada', '8331056990', NULL, 'saradaagrico@gmail.com', NULL, NULL, 'MAO_5094', NULL, 'ACTIVE',
    'saradaagrico@gmail.com', 'MAO_5094', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0c2af282-b9ab-4f16-b62b-8a210a1e61dd', 'Sannapareddy Ramamohanredd', '8331057096', NULL, 'maoparchur20@gmail.com', NULL, NULL, 'MAO_5108', NULL, 'ACTIVE',
    'maoparchur20@gmail.com', 'MAO_5108', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ae16404e-0981-4283-92bd-7eda781d817e', 'CHIRRAVURI SATYANANDU', '8331056982', NULL, 'maopvpalem2015@gmail.com', NULL, NULL, 'MAO_5091', NULL, 'ACTIVE',
    'maopvpalem2015@gmail.com', 'MAO_5091', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7fb22225-8136-405c-adb8-eecda0a236de', 'Ragala Vijaybabu', '8331056986', NULL, 'aorepalle@gmail.com', NULL, NULL, 'MAO_5096', NULL, 'ACTIVE',
    'aorepalle@gmail.com', 'MAO_5096', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7c665ae1-c732-4277-b2f8-12ec6a2a6502', 'R Lavanya', '8331057104', NULL, 'maosmaguluru@gmail.com', NULL, NULL, 'MAO_5104', NULL, 'ACTIVE',
    'maosmaguluru@gmail.com', 'MAO_5104', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '26e30f03-1bd1-49c2-a7c9-e10d235b9ae4', 'B AdamBabu', '8331056975', NULL, 'tsundurumao@gmail.com', NULL, NULL, 'MAO_5085', NULL, 'ACTIVE',
    'tsundurumao@gmail.com', 'MAO_5085', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '184699bb-9b8e-4912-b2ec-8cd843244037', 'suneetha chandavolu', '8331056968', NULL, 'mao.vemuru@gmail.', NULL, NULL, 'MAO_5087', NULL, 'ACTIVE',
    'mao.vemuru@gmail.', 'MAO_5087', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '59a7a38c-290c-4cea-99ba-f8d8294ef6ba', 'IJJIGIRI KASIVISWANATH', '8331057091', NULL, 'maovetapalem20@gmail.com', NULL, NULL, 'MAO_5124', NULL, 'ACTIVE',
    'maovetapalem20@gmail.com', 'MAO_5124', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4564bf2f-5263-4346-8a68-ec3c931e9cd4', 'Ch Audinarayana', '8331057098', NULL, 'maoyaddanapudi1978@gmail.com', NULL, NULL, 'MAO_5107', NULL, 'ACTIVE',
    'maoyaddanapudi1978@gmail.com', 'MAO_5107', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '95fa6710-a47e-4985-8679-418009892308', 'V GeethaKumari', '8331057780', NULL, 'geetha.laali@gmail.com', NULL, NULL, 'MAO_5423', NULL, 'ACTIVE',
    'geetha.laali@gmail.com', 'MAO_5423', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f4d9bbb1-a70c-4f40-94e5-c05adb6b25b8', 'K Chittibabu', '8331057761', NULL, 'chittikalapati@gmail.com', NULL, NULL, 'MAO_5429', NULL, 'ACTIVE',
    'chittikalapati@gmail.com', 'MAO_5429', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bcc13a1f-115f-429a-a104-0588a9c90623', 'BS VENUGOPAL', '8331057758', NULL, 'maoctr1@gmail.com', NULL, NULL, 'MAO_5421', NULL, 'ACTIVE',
    'maoctr1@gmail.com', 'MAO_5421', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '70b42a38-78bf-4200-8c90-fc457cac2df1', 'Jyothamma V', '8331057850', NULL, 'maochowdepalli@gmail.com', NULL, NULL, 'MAO_5413', NULL, 'ACTIVE',
    'maochowdepalli@gmail.com', 'MAO_5413', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e17678c4-eaa5-4d8b-ba07-acfb2d3bd0c8', 'Hemalatha NR', '8331057852', NULL, 'hemalathamao@gmail.com', NULL, NULL, 'MAO_5417', NULL, 'ACTIVE',
    'hemalathamao@gmail.com', 'MAO_5417', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '21109dec-86df-4974-9d08-24d9c08f84bb', 'P Bhavani', '8331057813', NULL, 'maogdnellore25@gmail.com', NULL, NULL, 'MAO_5420', NULL, 'ACTIVE',
    'maogdnellore25@gmail.com', 'MAO_5420', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4fd31bca-4be6-4eeb-a4e7-1b1607d4a529', 'Madhavi V', '8331057759', NULL, 'vmadhaviagri@gmail.com', NULL, NULL, 'MAO_5431', NULL, 'ACTIVE',
    'vmadhaviagri@gmail.com', 'MAO_5431', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c3b09e8b-b82d-4a70-a684-f7881c7ad998', 'Nagaraju Mulinti', '8331057785', NULL, 'maogudupalli@gmail.com', NULL, NULL, 'MAO_5426', NULL, 'ACTIVE',
    'maogudupalli@gmail.com', 'MAO_5426', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '291c8f36-3660-4d33-9ecd-31cb091a39db', 'Ravuri Varalakshmi', '8331057764', NULL, 'jayanthmikki@gmail.com', NULL, NULL, 'MAO_5411', NULL, 'ACTIVE',
    'jayanthmikki@gmail.com', 'MAO_5411', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5f0050f8-e20a-4314-858e-340c735d6964', 'R Hemalatha', '8331057817', NULL, 'maokarvetinagar@gmail.com', NULL, NULL, 'MAO_5408', NULL, 'ACTIVE',
    'maokarvetinagar@gmail.com', 'MAO_5408', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fffea6b1-c8fb-401e-aaec-74cf4ce1212c', 'Mulinti Nagaraju', '8331057784', NULL, 'mao.kpm@gmail.com', NULL, NULL, 'MAO_5427', NULL, 'ACTIVE',
    'mao.kpm@gmail.com', 'MAO_5427', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3ed5c25d-4cd6-415b-83fb-9f34fee96955', 'Raghavendrayadav Malem', '8331057807', NULL, 'Yadu284@gmail.com', NULL, NULL, 'MAO_5406', NULL, 'ACTIVE',
    'Yadu284@gmail.com', 'MAO_5406', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1b6bfaee-a623-4e1e-bb55-87d6bdd4d95a', 'K Thulasiram', '8331057808', NULL, 'thulasiram.ag@gmail.com', NULL, NULL, 'MAO_5404', NULL, 'ACTIVE',
    'thulasiram.ag@gmail.com', 'MAO_5404', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '070d8408-83d7-481b-b420-6bff710a83c4', 'c sandya', '8331057779', NULL, 'maopalamaner@gmail.com', NULL, NULL, 'MAO_5422', NULL, 'ACTIVE',
    'maopalamaner@gmail.com', 'MAO_5422', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fafd0687-7d48-43d5-abf6-a97aabb22cf5', 'K Dilliprasad', '8331057811', NULL, 'aopalasamudram@gmail.com', NULL, NULL, 'MAO_5432', NULL, 'ACTIVE',
    'aopalasamudram@gmail.com', 'MAO_5432', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd23dca40-0039-4dc1-9a74-09ed7e596d42', 'Raqueeba M', '8331057849', NULL, 'mraqueeba@gmail.com', NULL, NULL, 'MAO_5416', NULL, 'ACTIVE',
    'mraqueeba@gmail.com', 'MAO_5416', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3d620c8e-d466-4dc2-8a96-5ab013db6218', 'latha kareti', '8331057767', NULL, 'mao.penumur@gmail.', NULL, NULL, 'MAO_5409', NULL, 'ACTIVE',
    'mao.penumur@gmail.', 'MAO_5409', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '53ffca74-ce31-4a6d-b09e-394663452c12', 'Hariprasad Neella', '8331057845', NULL, 'maoatpulicherla@gmail.com', NULL, NULL, 'MAO_5395', NULL, 'ACTIVE',
    'maoatpulicherla@gmail.com', 'MAO_5395', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4fbe3a2a-55d3-44ea-b412-21a859267b49', 'RAJESH GADDAM', '8331057847', NULL, 'aopunganur@gmail.com', NULL, NULL, 'MAO_5415', NULL, 'ACTIVE',
    'aopunganur@gmail.com', 'MAO_5415', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a2c5d332-aed2-4e03-81c6-67900daf8c94', 'G Madhuravani', '8331057765', NULL, 'keepsmil02@gmail.com', NULL, NULL, 'MAO_5410', NULL, 'ACTIVE',
    'keepsmil02@gmail.com', 'MAO_5410', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5b459b65-1fab-4aa8-ac07-7b2036db228e', 'KOLATA AMRUTHA', '8331057782', NULL, 'ramakuppammao@gmail.com', NULL, NULL, 'MAO_5428', NULL, 'ACTIVE',
    'ramakuppammao@gmail.com', 'MAO_5428', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '18ae8c0f-c87b-4695-8817-4bd558ec3de7', 'Padmaja G', '8331057824', NULL, 'sudharanigudugu@gmail.com', NULL, NULL, 'MAO_5373', NULL, 'ACTIVE',
    'sudharanigudugu@gmail.com', 'MAO_5373', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f8946568-1ef8-4b10-85b2-769329b05d42', 'I Narmada', '8331057810', NULL, 'narmadairala@gmail.com', NULL, NULL, 'MAO_5419', NULL, 'ACTIVE',
    'narmadairala@gmail.com', 'MAO_5419', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ce46c180-c7be-47ab-9d2f-e0ce70df4364', 'APPOJI G', '8331057783', NULL, 'maosanthipuram@gmail.com', NULL, NULL, 'MAO_5425', NULL, 'ACTIVE',
    'maosanthipuram@gmail.com', 'MAO_5425', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3dc204d2-2186-4407-b688-08f80251a722', 'HARIPRASAD NEELLA', '8331057828', NULL, 'neellahari@gmail.com', NULL, NULL, 'MAO_5394', NULL, 'ACTIVE',
    'neellahari@gmail.com', 'MAO_5394', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6d9c465a-f721-4e7e-954b-82ae9c0f47a8', 'SUDHAKAR YARRABALLI', '8331057851', NULL, 'maosomala@gmail.com', NULL, NULL, 'MAO_5412', NULL, 'ACTIVE',
    'maosomala@gmail.com', 'MAO_5412', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'af746f14-f7da-4d66-a635-8c2364eb084d', 'Praveen Ganesh', '8331057762', NULL, 'praveen48ao@gmail.com', NULL, NULL, 'MAO_5418', NULL, 'ACTIVE',
    'praveen48ao@gmail.com', 'MAO_5418', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '61461248-864e-44f7-97b3-aa355317dc2b', 'MUDDUBALA RAJYALAKSHMI', '8331057781', NULL, 'rajayalakshmi.mb@gmail.com', NULL, NULL, 'MAO_5424', NULL, 'ACTIVE',
    'rajayalakshmi.mb@gmail.com', 'MAO_5424', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8942f026-3f31-4238-bda9-030447a70f5d', 'Cherukula Vanitha', '8331057816', NULL, 'maovedurukuppam@Gmail.cm', NULL, NULL, 'MAO_5397', NULL, 'ACTIVE',
    'maovedurukuppam@Gmail.cm', 'MAO_5397', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9d93c634-12ee-4262-83de-0bd6f46a5369', 'Rajanikumari TVS', '8331057809', NULL, 'rajanitvs@gmail.com', NULL, NULL, 'MAO_5405', NULL, 'ACTIVE',
    'rajanitvs@gmail.com', 'MAO_5405', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1ffe3be8-ced6-48e2-be9f-4ebeef6b4e23', 'Charitha P', '8331057760', NULL, 'aoyadamari@gmail.com', NULL, NULL, 'MAO_5430', NULL, 'ACTIVE',
    'aoyadamari@gmail.com', 'MAO_5430', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b49e79c9-7079-4525-89ca-475d85712cc7', 'Suresh Bole', '8331056570', NULL, 'sureshkumarbole@gmail.com', NULL, NULL, 'MAO_4917', NULL, 'ACTIVE',
    'sureshkumarbole@gmail.com', 'MAO_4917', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '79cb96aa-8eb3-48fe-8b13-361e60561de7', 'Nalli Samuel', '8331056572', NULL, 'maobiccavolu@gmail.com', NULL, NULL, 'MAO_4916', NULL, 'ACTIVE',
    'maobiccavolu@gmail.com', 'MAO_4916', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7dabd9e1-625c-441c-ba32-46c0f4ea4199', 'KOYYALAMUDI VENUGOPALAKRI', '8331056700', NULL, 'mao.chagallu@gmail.', NULL, NULL, 'MAO_4959', NULL, 'ACTIVE',
    'mao.chagallu@gmail.', 'MAO_4959', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1eb0ad04-fd08-41ca-ad61-b0425230cd54', 'KADALI VIJAY', '8331056702', NULL, 'mao.devarapalli@gma', NULL, NULL, 'MAO_4957', NULL, 'ACTIVE',
    'mao.devarapalli@gma', 'MAO_4957', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '089f8581-bc98-4198-8a22-5a4d7615e148', 'P Rajeswari', '8331056578', NULL, 'agriegomao.gokavaram@gma', NULL, NULL, 'MAO_4897', NULL, 'ACTIVE',
    'agriegomao.gokavaram@gma', 'MAO_4897', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cf293183-4d4f-425b-b235-7f645b0c8d05', 'BOTLA RAJARAO', '8331056704', NULL, 'rajaraobotla@gmail.com', NULL, NULL, 'MAO_4951', NULL, 'ACTIVE',
    'rajaraobotla@gmail.com', 'MAO_4951', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b257b422-664b-4156-8b77-4a70566d392b', 'Dwaraka kolli', '8331056549', NULL, 'maokdm09@gmail.com', NULL, NULL, 'MAO_4918', NULL, 'ACTIVE',
    'maokdm09@gmail.com', 'MAO_4918', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9b7f2f2c-0d3a-4c8e-9789-6de1d7b1116a', 'AttavaGowri Devi', '8331056577', NULL, 'gowridevi.atava@gmail.', NULL, NULL, 'MAO_4905', NULL, 'ACTIVE',
    'gowridevi.atava@gmail.', 'MAO_4905', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7f441544-599d-484c-bf3e-15749d468d4d', 'AO Gangadhar', '8331056698', NULL, 'maokovvur@gmail.com', NULL, NULL, 'MAO_4958', NULL, 'ACTIVE',
    'maokovvur@gmail.com', 'MAO_4958', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd622f228-dcfb-48c6-8295-366eb40012f6', 'KARUTURI KAMALRAJ', '8331056682', NULL, 'kamal.agri24@gmail.', NULL, NULL, 'MAO_4956', NULL, 'ACTIVE',
    'kamal.agri24@gmail.', 'MAO_4956', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a8926f2d-b34e-4157-aa47-e8077597d296', 'GUTTULA SATYANARAYANA', '8331056691', NULL, 'mao.nidadavole@gma', NULL, NULL, 'MAO_4960', NULL, 'ACTIVE',
    'mao.nidadavole@gma', 'MAO_4960', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'eacf213e-f4f0-44d2-8474-0e49f21f45cf', 'Aalaga Marykiran', '8331056692', NULL, 'mao.peravali1@gmail.', NULL, NULL, 'MAO_4971', NULL, 'ACTIVE',
    'mao.peravali1@gmail.', 'MAO_4971', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4108ad73-a31b-4f43-82cc-267ddc595e88', 'Bheemaraju Abbireddi', '8331056548', NULL, 'agriegomao.rjy@gmail.com', NULL, NULL, 'MAO_4907', NULL, 'ACTIVE',
    'agriegomao.rjy@gmail.com', 'MAO_4907', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '04c86e50-eb73-4dc0-b66b-82a56fa2faa2', 'Shaik Imamikhasim', '8331056550', NULL, 'imamikhasimshaik@gmail.com', NULL, NULL, 'MAO_4908', NULL, 'ACTIVE',
    'imamikhasimshaik@gmail.com', 'MAO_4908', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '539d9c33-77ac-480e-a135-7396f5b07e7c', 'Sreenivas Kurakula', '8331056602', NULL, 'srinu11aug@gmail.com', NULL, NULL, 'MAO_4909', NULL, 'ACTIVE',
    'srinu11aug@gmail.com', 'MAO_4909', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f00e8948-98dc-4d09-8117-670e5e0c1558', 'SURYA Ramesh', '8331056579', NULL, 'agriegomao.sithanagaram@g', NULL, NULL, 'MAO_4896', NULL, 'ACTIVE',
    'agriegomao.sithanagaram@g', 'MAO_4896', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '32d93ef8-d77e-4437-8f5c-15738fca1924', 'GOVINDAVAJHALA RUCHITA', '8331056701', NULL, 'mao.tlpd@gmail.com', NULL, NULL, 'MAO_4950', NULL, 'ACTIVE',
    'mao.tlpd@gmail.com', 'MAO_4950', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '792beda2-d985-498d-a8a6-02524cf414c6', 'meesala viswasarao', '8331056690', NULL, 'mao.undrajavaram29', NULL, NULL, 'MAO_4970', NULL, 'ACTIVE',
    'mao.undrajavaram29', 'MAO_4970', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd4ae5a8a-f724-4e52-9c79-befea788ef2e', 'P ChennaRao', '8331056842', NULL, 'maoagiripall@gmail.com', NULL, NULL, 'MAO_5005', NULL, 'ACTIVE',
    'maoagiripall@gmail.com', 'MAO_5005', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '454082a7-f685-4431-abbb-fc09efbb0db7', 'surisetty usha', '8331056680', NULL, 'maobhimadole123@gmail.com', NULL, NULL, 'MAO_4963', NULL, 'ACTIVE',
    'maobhimadole123@gmail.com', 'MAO_4963', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '692c4480-cad8-41b6-8294-8a1509038817', 'DARABOYINA MUTYALARAO', '8331056714', NULL, 'maobtg@gmail.com', NULL, NULL, 'MAO_4948', NULL, 'ACTIVE',
    'maobtg@gmail.com', 'MAO_4948', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c79711c5-edc7-4ac8-84ee-6edd114746b8', 'Bandaru Sivasankar', '8331056851', NULL, 'maochatrai1@gmail.com', NULL, NULL, 'MAO_5001', NULL, 'ACTIVE',
    'maochatrai1@gmail.com', 'MAO_5001', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd9178ac1-76c8-451a-bfce-b06b293bfabb', 'KODALI MEENAKUMARI', '8331056705', NULL, 'maochintalapudi@gmail.com', NULL, NULL, 'MAO_4944', NULL, 'ACTIVE',
    'maochintalapudi@gmail.com', 'MAO_4944', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f0c6995f-6586-4462-8404-00abd3c0277b', 'Gadde Ramesh', '8331056675', NULL, 'ramanaseenu8@gmail.com', NULL, NULL, 'MAO_4967', NULL, 'ACTIVE',
    'ramanaseenu8@gmail.com', 'MAO_4967', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5658cf63-7df8-492f-b9f4-2aa09cc17c54', 'AYYANKI RAMESH', '8331056681', NULL, 'maodtirumala@gmail.com', NULL, NULL, 'MAO_4955', NULL, 'ACTIVE',
    'maodtirumala@gmail.com', 'MAO_4955', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '669e7b43-01de-45fa-9deb-5ba92cfaedce', 'JeevanSandhya A', '8331056672', NULL, 'elurumao@gmail.com', NULL, NULL, 'MAO_4966', NULL, 'ACTIVE',
    'elurumao@gmail.com', 'MAO_4966', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6d1ceb34-7692-4221-a313-24bd6f0e4a20', 'KROVVIDI VEERANAGAPOSE', '8331056712', NULL, 'aojrg1@gmail.com', NULL, NULL, 'MAO_4953', NULL, 'ACTIVE',
    'aojrg1@gmail.com', 'MAO_4953', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e2a2e591-ba27-47f3-a649-5c3a403ca66d', 'Kalingi Gangadharam', '8331056711', NULL, 'maojeelugumilli@gmail.com', NULL, NULL, 'MAO_4947', NULL, 'ACTIVE',
    'maojeelugumilli@gmail.com', 'MAO_4947', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f2cbf137-7035-45b1-8d13-020f0d7a1b57', 'R Divya', '8331056824', NULL, 'aokaikalur@gmail.com', NULL, NULL, 'MAO_5016', NULL, 'ACTIVE',
    'aokaikalur@gmail.com', 'MAO_5016', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7d03d4e9-9679-427d-9793-1630b814e41a', 'KAPUDASI VIDYASAGAR', '8331056825', NULL, 'maokld48@gmail.com', NULL, NULL, 'MAO_5017', NULL, 'ACTIVE',
    'maokld48@gmail.com', 'MAO_5017', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ed31b201-4a13-4eee-a882-01bde18c9cbf', 'CHOWLAM PAVANKUMAR', '8331056709', NULL, 'maokkota1234@gmail.com', NULL, NULL, 'MAO_4954', NULL, 'ACTIVE',
    'maokkota1234@gmail.com', 'MAO_4954', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5d2c3d97-c4b6-49c1-9bcb-f0959e567dd8', 'SUGALI CHENNAKESAVUL', '8331056710', NULL, 'aokoyyalagudem@gmail.com', NULL, NULL, 'MAO_4952', NULL, 'ACTIVE',
    'aokoyyalagudem@gmail.com', 'MAO_4952', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '66dc6d27-2ce4-427f-b9e1-85f033556fa5', 'RENTAPALLI BALAJI', '8331056715', NULL, 'maokukunoor7@gmail.com', NULL, NULL, 'MAO_4735', NULL, 'ACTIVE',
    'maokukunoor7@gmail.com', 'MAO_4735', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a6ed7678-d55e-4ad8-9d44-6f365a0ab3ac', 'murali krishna', '8331056708', NULL, 'aoagri.lingapalem@gma', NULL, NULL, 'MAO_4945', NULL, 'ACTIVE',
    'aoagri.lingapalem@gma', 'MAO_4945', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3e729e7a-86a6-4bb5-be36-d4b846c44ad8', 'JAREENA SHAIK', '8331056822', NULL, 'maomandavalli@gmail.com', NULL, NULL, 'MAO_5015', NULL, 'ACTIVE',
    'maomandavalli@gmail.com', 'MAO_5015', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'df1f2f12-d86a-4144-9f0e-8a545750555e', 'Balagani Venumadhav', '8331056823', NULL, 'venumadhav.balagani@gmail.', NULL, NULL, 'MAO_5020', NULL, 'ACTIVE',
    'venumadhav.balagani@gmail.', 'MAO_5020', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '75a3d321-2763-43d5-9b7c-c56fb157638b', 'S madhumohan', '8331056844', NULL, 'maomusunuru@gmail.com', NULL, NULL, 'MAO_5002', NULL, 'ACTIVE',
    'maomusunuru@gmail.com', 'MAO_5002', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'eb2d5654-82b0-4537-89a4-83b0c7d9a45e', 'Geetha Sadamalla', '8331056686', NULL, 'mao.nidamarru60@g', NULL, NULL, 'MAO_4968', NULL, 'ACTIVE',
    'mao.nidamarru60@g', 'MAO_4968', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6ac2c14b-0f00-4129-a86d-eefa4a60309a', 'A Chamundeswari', '8331056841', NULL, 'ao.nuzvid@gmail.com', NULL, NULL, 'MAO_5003', NULL, 'ACTIVE',
    'ao.nuzvid@gmail.com', 'MAO_5003', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '743d5efb-362b-4045-8aa7-d95dc35989ee', 'PRADEEPKUMAR VANAPALLI', '8331056673', NULL, 'pradeepvanapalli@gmail.com', NULL, NULL, 'MAO_4965', NULL, 'ACTIVE',
    'pradeepvanapalli@gmail.com', 'MAO_4965', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ff7ee06d-db07-46dd-be66-622840cef176', 'MUTYALA PRIYANKA', '8331056674', NULL, 'mao.pedavegi1@gmai', NULL, NULL, 'MAO_4964', NULL, 'ACTIVE',
    'mao.pedavegi1@gmai', 'MAO_4964', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3ac6b0a8-5c5c-4a7d-9464-f1a08715a0a6', 'KOLAMURI RAMBABU', '8331056713', NULL, 'maopolavaram1@gmail.com', NULL, NULL, 'MAO_4949', NULL, 'ACTIVE',
    'maopolavaram1@gmail.com', 'MAO_4949', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6720f9dc-7442-42fe-b4ed-52675f17ae0b', 'Beera Sumalatha', '8331056706', NULL, 'maotnsp@gmail.com', NULL, NULL, 'MAO_4946', NULL, 'ACTIVE',
    'maotnsp@gmail.com', 'MAO_4946', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd19f088d-9ed1-45dc-8e3b-c7f6c9fdf9e7', 'DrPraveenkumar Nutangi', '8331056683', NULL, 'praveen.raj58@gmail.com', NULL, NULL, 'MAO_4962', NULL, 'ACTIVE',
    'praveen.raj58@gmail.com', 'MAO_4962', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '77b507e4-a7c7-4aa5-a3e7-09fe1b7f45d5', 'penumala sameeraja', '8331056716', NULL, 'valairpadu@gmail.com', NULL, NULL, 'MAO_4734', NULL, 'ACTIVE',
    'valairpadu@gmail.com', 'MAO_4734', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '70044105-761b-403b-a268-749e71e30792', 'Sreenivasa Naik', '8331056976', NULL, 'maochebrole@gmail.com', NULL, NULL, 'MAO_5079', NULL, 'ACTIVE',
    'maochebrole@gmail.com', 'MAO_5079', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '32adff45-cc80-4e3c-afaf-d34a35e17cda', 'Sirisha Pothakamuri', '8331056967', NULL, 'mao.duggirala@gmail.', NULL, NULL, 'MAO_5076', NULL, 'ACTIVE',
    'mao.duggirala@gmail.', 'MAO_5076', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '49afec5f-f627-4ccd-a4e1-4a43a2d94cce', 'Subramanyam Ingilala', '8331056919', NULL, 'maoguntur@gmail.com', NULL, NULL, 'MAO_5074', NULL, 'ACTIVE',
    'maoguntur@gmail.com', 'MAO_5074', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b11212a3-612e-4582-a54a-f229a6e82567', 'Kiranmoy Kondru', '8331056981', NULL, 'maokkmgnt@gmail.com', NULL, NULL, 'MAO_5083', NULL, 'ACTIVE',
    'maokkmgnt@gmail.com', 'MAO_5083', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e4d118e2-c89b-472c-8ea1-0fc83b9517ef', 'VenkataRao Kodavaluri', '8331056971', NULL, 'kolliparamao@gmail.com', NULL, NULL, 'MAO_5077', NULL, 'ACTIVE',
    'kolliparamao@gmail.com', 'MAO_5077', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9d75d491-1373-435e-b798-bbadcb99d90f', 'Sailaja zampani', '8331056925', NULL, 'mao.mangalagiri2022', NULL, NULL, 'MAO_5055', NULL, 'ACTIVE',
    'mao.mangalagiri2022', 'MAO_5055', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd766f24c-e07d-43cf-b1a2-aa1d252f7211', 'MANNAVA NAGARAJU', '8331056933', NULL, 'maomedikonduru@gmail.com', NULL, NULL, 'MAO_5073', NULL, 'ACTIVE',
    'maomedikonduru@gmail.com', 'MAO_5073', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cfe0c642-f155-4998-9dc4-97c407b35ae6', 'Sandhya Rani', '8331056920', NULL, 'maokakani@gmail.com', NULL, NULL, 'MAO_5075', NULL, 'ACTIVE',
    'maokakani@gmail.com', 'MAO_5075', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e5bc0a49-6ba7-45d2-90f9-559888477f83', 'Bethala Sudharani', '8331056923', NULL, 'maopedanandipadu@gmail.com', NULL, NULL, 'MAO_5082', NULL, 'ACTIVE',
    'maopedanandipadu@gmail.com', 'MAO_5082', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c89f9cdd-0bd1-4fbd-ba77-bd7d0fc95596', 'Vasanthi J', '8331056935', NULL, 'mao.phirangipuram@', NULL, NULL, 'MAO_5072', NULL, 'ACTIVE',
    'mao.phirangipuram@', 'MAO_5072', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2d269ba3-94c9-4b13-a4ff-cba72bc1b1f9', 'Degala Venkataramaiah', '8331056974', NULL, 'mao.ponnur@gmail.', NULL, NULL, 'MAO_5084', NULL, 'ACTIVE',
    'mao.ponnur@gmail.', 'MAO_5084', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0de45660-c788-45a0-acd5-e8fe64d50bb1', 'Arunakumari kammela', '8331056922', NULL, 'maopedanandipadu@gmail.com', NULL, NULL, 'MAO_5081', NULL, 'ACTIVE',
    'maopedanandipadu@gmail.com', 'MAO_5081', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '04eeac23-f008-4c2d-9c33-f83e07ff7169', 'Srinivasulu Atmakuri', '8331056926', NULL, 'maotadepalli@gmail.com', NULL, NULL, 'MAO_5054', NULL, 'ACTIVE',
    'maotadepalli@gmail.com', 'MAO_5054', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '25991aa3-79e9-47db-af61-cf413281ce9d', 'Narasimha Potla', '8331056928', NULL, 'maotadikonda@gmail.com', NULL, NULL, 'MAO_5056', NULL, 'ACTIVE',
    'maotadikonda@gmail.com', 'MAO_5056', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fb04bad3-999f-4bf6-8dc2-25d11992c9b7', 'premasagar Galla', '8331056966', NULL, 'gallapremasagar108@gmail.com', NULL, NULL, 'MAO_5078', NULL, 'ACTIVE',
    'gallapremasagar108@gmail.com', 'MAO_5078', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bdf2f108-c6a4-45fa-8e24-5b77bbb697db', 'Sriranjani Kondameda', '8331056927', NULL, 'sriranjani9258@gmail.com', NULL, NULL, 'MAO_5053', NULL, 'ACTIVE',
    'sriranjani9258@gmail.com', 'MAO_5053', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd9f6b1db-3c5f-48e0-9dbe-14e9ea99257c', 'lakshmi Kasaragadda', '8331056921', NULL, 'maovatticherukuru@gmail.com', NULL, NULL, 'MAO_5080', NULL, 'ACTIVE',
    'maovatticherukuru@gmail.com', 'MAO_5080', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7b411157-c1a5-4246-a872-d649fa151bf5', 'anusuri sadgurumurthy', '8331056610', NULL, 'agriegomao.gandepalli@gmail', NULL, NULL, 'MAO_4904', NULL, 'ACTIVE',
    'agriegomao.gandepalli@gmail', 'MAO_4904', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c9ff05cc-5a8d-4d60-ad2d-c12da0bea430', 'KadaliVV Satyanarayana', '8331056595', NULL, 'Aogollaprolu1@gmail.com', NULL, NULL, 'MAO_4902', NULL, 'ACTIVE',
    'Aogollaprolu1@gmail.com', 'MAO_4902', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a7df1074-3063-4d51-84b2-0a121161dc98', 'Redla Sriram', '8331056605', NULL, 'maojaggampeta@gmail.com', NULL, NULL, 'MAO_4898', NULL, 'ACTIVE',
    'maojaggampeta@gmail.com', 'MAO_4898', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a7cdafae-7f68-4a0c-ae06-e6aa24257983', 'ASHOK V', '8331056590', NULL, 'agriegomao.kajuluru@gmail.', NULL, NULL, 'MAO_4923', NULL, 'ACTIVE',
    'agriegomao.kajuluru@gmail.', 'MAO_4923', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fff6ee93-957c-40ac-a193-b1ff5009dc07', 'Satyanarayana ch', '8331056582', NULL, 'agriegomao.kakinada@gmail.', NULL, NULL, 'MAO_4913', NULL, 'ACTIVE',
    'agriegomao.kakinada@gmail.', 'MAO_4913', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '36eca940-57fa-4626-bdf2-0f6aa92e9c3b', 'Rajesh AV', '8331056589', NULL, 'agriegomao.karapa@gmail.', NULL, NULL, 'MAO_4922', NULL, 'ACTIVE',
    'agriegomao.karapa@gmail.', 'MAO_4922', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'be147c5e-ac52-457d-93ad-d4e78a177323', 'Amrutha Joka', '8331056601', NULL, 'agripdp.maokirlampudi@', NULL, NULL, 'MAO_4899', NULL, 'ACTIVE',
    'agripdp.maokirlampudi@', 'MAO_4899', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '09cc8f4c-28f9-4c5b-8e96-373c8df1f8c2', 'ChandraSekhar KT', '8331056617', NULL, 'maokotananduru@gmail.com', NULL, NULL, 'MAO_4889', NULL, 'ACTIVE',
    'maokotananduru@gmail.com', 'MAO_4889', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '20e904ee-fcac-4990-95ac-31b1bfe6d25b', 'Manideep T', '8331056584', NULL, 'agriegomao.pedapudi@gmail.', NULL, NULL, 'MAO_4915', NULL, 'ACTIVE',
    'agriegomao.pedapudi@gmail.', 'MAO_4915', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '01145651-0fc1-496e-8aa5-6b644bac7413', 'sanjaykumar kommoju', '8331056599', NULL, 'sanjaykumarkommoju@gmail.com', NULL, NULL, 'MAO_4903', NULL, 'ACTIVE',
    'sanjaykumarkommoju@gmail.com', 'MAO_4903', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '76333bb6-77eb-456e-b45a-8a049d286bea', 'Atcha Atchutarao', '8331056593', NULL, 'maopithapuram@gmail.com', NULL, NULL, 'MAO_4911', NULL, 'ACTIVE',
    'maopithapuram@gmail.com', 'MAO_4911', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c195d951-92ca-43ad-a397-7895711d7269', 'YINTI VeeraGANGADHA', '8331056608', NULL, 'maogangadhar1@gmail.com', NULL, NULL, 'MAO_4900', NULL, 'ACTIVE',
    'maogangadhar1@gmail.com', 'MAO_4900', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5317f74f-b755-4221-8005-89ae44a0332a', 'Eswar RAO', '8331056616', NULL, 'agriegomao.rowthulapudi@g', NULL, NULL, 'MAO_4891', NULL, 'ACTIVE',
    'agriegomao.rowthulapudi@g', 'MAO_4891', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '366b29e9-d0dd-45b8-9dac-83edf7cef883', 'Satya Immidisetty', '8331056583', NULL, 'agriegomao.samalkot@gmail.', NULL, NULL, 'MAO_4910', NULL, 'ACTIVE',
    'agriegomao.samalkot@gmail.', 'MAO_4910', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7373839e-c060-4a68-b6ef-c2b62c633a73', 'Padala Gandhi', '8331056615', NULL, 'agriegomao.sankhavaram@g', NULL, NULL, 'MAO_4892', NULL, 'ACTIVE',
    'agriegomao.sankhavaram@g', 'MAO_4892', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3db2ed96-fa67-4ca2-bab7-c4de1c4144fb', 'N Prasanthi', '8331056591', NULL, 'maothallarevu@gmail.com', NULL, NULL, 'MAO_4930', NULL, 'ACTIVE',
    'maothallarevu@gmail.com', 'MAO_4930', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '316867c7-c62d-4a3b-a259-b3821f738aa4', 'Lakshmi MV', '8331056618', NULL, 'agriego.thondangi@gmail', NULL, NULL, 'MAO_4901', NULL, 'ACTIVE',
    'agriego.thondangi@gmail', 'MAO_4901', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8d1ab669-5459-4cde-995c-aaab89a2f9f5', 'Ashok Kumar', '8331056614', NULL, 'agriegomao.tuni@gmail.com', NULL, NULL, 'MAO_4890', NULL, 'ACTIVE',
    'agriegomao.tuni@gmail.com', 'MAO_4890', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '87d8233d-ba62-44ce-8433-de31bb7440c7', 'jogiraju V', '8331056594', NULL, 'vattij@gmail.com', NULL, NULL, 'MAO_4912', NULL, 'ACTIVE',
    'vattij@gmail.com', 'MAO_4912', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5404db53-22be-4051-b0ba-6c0609e971f0', 'B jyothi', '8331056609', NULL, 'maoyeleswaram1@gmail.com', NULL, NULL, 'MAO_4893', NULL, 'ACTIVE',
    'maoyeleswaram1@gmail.com', 'MAO_4893', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3caf45c6-4162-4972-8615-38940beb4fa0', 'SHOBHA YEEDA', '8331056517', NULL, 'maoainavilli@gmail.com', NULL, NULL, 'MAO_4933', NULL, 'ACTIVE',
    'maoainavilli@gmail.com', 'MAO_4933', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '53519040-800d-4110-ad8e-dbf3f0ff7a95', 'LakshmiLavanya somireddi', '8331056557', NULL, 'agriegomao.alamuru@gmail.', NULL, NULL, 'MAO_4925', NULL, 'ACTIVE',
    'agriegomao.alamuru@gmail.', 'MAO_4925', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7b010fff-a50d-41d1-8039-2a473ae052da', 'Nandepu VVSatyanarayana', '8331056516', NULL, 'satya.maoabj@gmail.', NULL, NULL, 'MAO_4940', NULL, 'ACTIVE',
    'satya.maoabj@gmail.', 'MAO_4940', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '847ff9eb-4479-40ee-ac28-50d5515d5379', 'Kadali DharmaPrasad', '8331056515', NULL, 'agriegomao.amalapuram@gm', NULL, NULL, 'MAO_4941', NULL, 'ACTIVE',
    'agriegomao.amalapuram@gm', 'MAO_4941', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '069ce27a-740d-4003-baca-56fdb94914ee', 'Vijaya Kumar', '8331056529', NULL, 'agriegomao.ambajipeta@gma', NULL, NULL, 'MAO_4935', NULL, 'ACTIVE',
    'agriegomao.ambajipeta@gma', 'MAO_4935', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a76f065b-bcab-48d6-96bc-a5c6ef2d6403', 'Bhargav Mahesh', '8331056542', NULL, 'agriegomao.atreyapuram@g', NULL, NULL, 'MAO_4919', NULL, 'ACTIVE',
    'agriegomao.atreyapuram@g', 'MAO_4919', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd94b4420-2984-4afc-8d38-005b322d6226', 'Vani Moka', '8331056525', NULL, 'vanimoka5@gmail.com', NULL, NULL, 'MAO_4931', NULL, 'ACTIVE',
    'vanimoka5@gmail.com', 'MAO_4931', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '150897fc-b2f9-4c7f-903d-08ecad050b4b', 'Ravi b', '8331056564', NULL, 'agriegomao.kgangavaram@g', NULL, NULL, 'MAO_4929', NULL, 'ACTIVE',
    'agriegomao.kgangavaram@g', 'MAO_4929', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '289db28f-a736-4187-b650-f8b16da3919e', 'KVN RAMESHKUMAR', '8331056560', NULL, 'agriegomao.kppuram@gmail.', NULL, NULL, 'MAO_4928', NULL, 'ACTIVE',
    'agriegomao.kppuram@gmail.', 'MAO_4928', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4590b068-e830-4667-b3ee-87c3ff5a435e', 'PRAVEEN KUSUMA', '8331056523', NULL, 'katrenikona1@gmail.com', NULL, NULL, 'MAO_4943', NULL, 'ACTIVE',
    'katrenikona1@gmail.com', 'MAO_4943', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bada8cb3-6f0f-4dd2-b907-890d5db23b4e', 'pendruthi padmalatha', '8331056541', NULL, 'padmalathaag@gmail.com', NULL, NULL, 'MAO_4927', NULL, 'ACTIVE',
    'padmalathaag@gmail.com', 'MAO_4927', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '30cc6c9a-6591-4533-a921-0e91e8deb970', 'Rakesh Saripalli', '8331056538', NULL, 'saripallirakesh@gmail.com', NULL, NULL, 'MAO_4938', NULL, 'ACTIVE',
    'saripallirakesh@gmail.com', 'MAO_4938', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ae69bd33-bbb6-4e3c-83aa-a5107d44e312', 'Mrudula B', '8331056530', NULL, 'agriegomao.mamidikuduru@g', NULL, NULL, 'MAO_4936', NULL, 'ACTIVE',
    'agriegomao.mamidikuduru@g', 'MAO_4936', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '051609e3-58e1-4a61-841b-99a09523664e', 'Kuchipudi Yesubabu', '8331056558', NULL, 'agriegomao.mandapeta@gma', NULL, NULL, 'MAO_4920', NULL, 'ACTIVE',
    'agriegomao.mandapeta@gma', 'MAO_4920', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2233cbd5-17c9-4ca8-afb5-20232be1c82b', 'PRASANTH Kumar', '8331056522', NULL, 'agrisego.maorzl@gmail.', NULL, NULL, 'MAO_4932', NULL, 'ACTIVE',
    'agrisego.maorzl@gmail.', 'MAO_4932', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7c662ab5-8e41-4ca9-8923-c745b8d22f32', 'Kalyan Annamraju', '8331056528', NULL, 'maopgannavaram@gmail.com', NULL, NULL, 'MAO_4934', NULL, 'ACTIVE',
    'maopgannavaram@gmail.com', 'MAO_4934', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'deb94749-235d-453a-bb24-26007bae35fc', 'SATYA PRASAD', '8331056563', NULL, 'nsatyaprasad3@gmail.com', NULL, NULL, 'MAO_4924', NULL, 'ACTIVE',
    'nsatyaprasad3@gmail.com', 'MAO_4924', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fe07b7cf-d1d3-471c-89f5-69246ece424a', 'Meena Buduri', '8331056544', NULL, 'meenajvn@gmail.com', NULL, NULL, 'MAO_4926', NULL, 'ACTIVE',
    'meenajvn@gmail.com', 'MAO_4926', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bc3cf3a3-63bd-4982-b234-1f84ec7178dc', 'Prabhakar KOPPISETTI', '8331056574', NULL, 'prabhakarba0761@gmail.com', NULL, NULL, 'MAO_4921', NULL, 'ACTIVE',
    'prabhakarba0761@gmail.com', 'MAO_4921', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '47fbd5b5-5565-433c-a423-6f23c947481e', 'Madhu Kumar', '8331056535', NULL, 'mad.yedla@gmail.com', NULL, NULL, 'MAO_4937', NULL, 'ACTIVE',
    'mad.yedla@gmail.com', 'MAO_4937', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9cb20ab7-47bf-4ab9-8c55-c7858a706c16', 'VENKATANARASIMHARAO PITTALA', '8331056536', NULL, 'narasimhaa0skp@gmail.com', NULL, NULL, 'MAO_4939', NULL, 'ACTIVE',
    'narasimhaa0skp@gmail.com', 'MAO_4939', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4cde437f-6d6e-4a68-a41c-6cfa90c6d090', 'Kumarbabu Guthula', '8331056518', NULL, 'maoupg.13542@gmail.', NULL, NULL, 'MAO_4942', NULL, 'ACTIVE',
    'maoupg.13542@gmail.', 'MAO_4942', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ee0d913a-fd4d-4edd-854e-ecdd90b13eb5', 'V Souramma', '8331056810', NULL, 'Souramma@gmail.com', NULL, NULL, 'MAO_5037', NULL, 'ACTIVE',
    'Souramma@gmail.com', 'MAO_5037', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '07f4f77d-cf0e-4b75-8bc2-460aa208a708', 'siva Ramakrishna', '8331056808', NULL, 'gsivaramakrishnaaeo@gmail.com', NULL, NULL, 'MAO_5019', NULL, 'ACTIVE',
    'gsivaramakrishnaaeo@gmail.com', 'MAO_5019', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e3a8e61f-7a6c-4b18-bd2b-58c5e8eddefb', 'jonnalagadda Bhavani', '8331056845', NULL, 'mao.bapulapadu89@g', NULL, NULL, 'MAO_5004', NULL, 'ACTIVE',
    'mao.bapulapadu89@g', 'MAO_5004', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'be732ff1-ff72-4755-b811-35ce2ea74b45', 'SaiSindhu Gavarraju', '8331056816', NULL, 'saisindhu077@gmail.com', NULL, NULL, 'MAO_5035', NULL, 'ACTIVE',
    'saisindhu077@gmail.com', 'MAO_5035', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4e545eb4-8510-40c7-93d3-cdb4d9245778', 'Y Rajani', '8331056846', NULL, 'agrigvrm@gmail.com', NULL, NULL, 'MAO_5012', NULL, 'ACTIVE',
    'agrigvrm@gmail.com', 'MAO_5012', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '79d68501-b982-49cc-a735-d5e5cd4fbdf7', 'Muralikrishna Kumbha', '8331056815', NULL, 'kumbhamurali@gmail.com', NULL, NULL, 'MAO_5033', NULL, 'ACTIVE',
    'kumbhamurali@gmail.com', 'MAO_5033', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ad44fb14-c39b-42cf-a3eb-aeae127f8482', 'AnanthaLakshmi Bolem', '8331056817', NULL, 'hanvithamani@gmail.com', NULL, NULL, 'MAO_5021', NULL, 'ACTIVE',
    'hanvithamani@gmail.com', 'MAO_5021', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '33595f3f-2e17-40b7-8588-6a664e9740f3', 'Sunil Loya', '8331056821', NULL, 'gudlavalleruao@gmail.com', NULL, NULL, 'MAO_5029', NULL, 'ACTIVE',
    'gudlavalleruao@gmail.com', 'MAO_5029', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '46daa541-0703-40b5-b23f-755c80d18663', 'Anjaneya Kumar', '8331056806', NULL, 'maoguduru123@gmail.com', NULL, NULL, 'MAO_5031', NULL, 'ACTIVE',
    'maoguduru123@gmail.com', 'MAO_5031', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0cf0fdde-4b8f-42af-ac4c-67b5f301d4ce', 'Kiran Pallekonda', '8331056829', NULL, 'kankipadu.ao@gmail.com', NULL, NULL, 'MAO_5023', NULL, 'ACTIVE',
    'kankipadu.ao@gmail.com', 'MAO_5023', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9751ac60-0852-4d8d-a575-9584a815a100', 'Sreedhar Moparthy', '8331056812', NULL, 'maokoduru91@gmail.com', NULL, NULL, 'MAO_5039', NULL, 'ACTIVE',
    'maokoduru91@gmail.com', 'MAO_5039', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1274bdea-4e55-494f-b377-86dd55e4b93e', 'Jenny Sajja', '8331056809', NULL, 'jenny.june10@gmail.', NULL, NULL, 'MAO_5018', NULL, 'ACTIVE',
    'jenny.june10@gmail.', 'MAO_5018', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'dfed0068-e654-4e76-90dc-9763c8db9fcc', 'Harika D', '8331056805', NULL, 'agriofficemtm@gmail.com', NULL, NULL, 'MAO_5034', NULL, 'ACTIVE',
    'agriofficemtm@gmail.com', 'MAO_5034', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fb4098f7-c59d-465b-908f-c512301211db', 'Kokkiligadda HepsybaRani', '8331056811', NULL, 'maomopidevi@gmail.com', NULL, NULL, 'MAO_5036', NULL, 'ACTIVE',
    'maomopidevi@gmail.com', 'MAO_5036', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '28321a33-6b6c-414a-8a0c-d91873b4a721', 'SivaPrasad Kancherla', '8331056814', NULL, 'agroco2002@gmail.com', NULL, NULL, 'MAO_5032', NULL, 'ACTIVE',
    'agroco2002@gmail.com', 'MAO_5032', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2faf759d-7003-45aa-aab9-142ef72168f2', 'SanjeevaKumar Annaluru', '8331056813', NULL, 'sanjeevkumar.annaluru@gmail.', NULL, NULL, 'MAO_5038', NULL, 'ACTIVE',
    'sanjeevkumar.annaluru@gmail.', 'MAO_5038', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3086a8cc-5c8a-49ea-a6bb-18e986264c6c', 'BhanuPrakash Nandam', '8331056819', NULL, 'mao.nandiwada@gmai', NULL, NULL, 'MAO_5014', NULL, 'ACTIVE',
    'mao.nandiwada@gmai', 'MAO_5014', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f702acc1-e776-4020-8dc3-617f9c29642f', 'Viswanadhapalli SivaNaagaRani', '8331056820', NULL, 'snrani.vvr@gmail.com', NULL, NULL, 'MAO_5028', NULL, 'ACTIVE',
    'snrani.vvr@gmail.com', 'MAO_5028', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6e7f6444-8a39-4abc-92b5-2b3f2786edfd', 'Sankuru GaneshReddy', '8331056849', NULL, 'maopamidimukkala@gmail.com', NULL, NULL, 'MAO_5026', NULL, 'ACTIVE',
    'maopamidimukkala@gmail.com', 'MAO_5026', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a3fb27e5-a993-430f-adbe-a39d1dd3349f', 'SmtNoorunnisa Md', '8331056807', NULL, 'mao.pedana24@gmail', NULL, NULL, 'MAO_5030', NULL, 'ACTIVE',
    'mao.pedana24@gmail', 'MAO_5030', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1aacc458-0ad3-4f8a-bb2e-5b1cb210f8ce', 'ST AnjaneyaRao', '8331056818', NULL, 'strinadh1971@gmail.com', NULL, NULL, 'MAO_5022', NULL, 'ACTIVE',
    'strinadh1971@gmail.com', 'MAO_5022', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '955ba41a-4c60-44db-84d3-3d9f444a8e4b', 'sailaja kanakamedala', '8331056828', NULL, 'maopenamaluru@gmail.com', NULL, NULL, 'MAO_5024', NULL, 'ACTIVE',
    'maopenamaluru@gmail.com', 'MAO_5024', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7c489943-1a69-4599-9760-18fc6de0495f', 'Ginjupalli Nageswararao', '8331056830', NULL, 'ginjupalli.nageswararao3@', NULL, NULL, 'MAO_5025', NULL, 'ACTIVE',
    'ginjupalli.nageswararao3@', 'MAO_5025', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '517c67cb-0707-4469-a75b-e83e3dbf9855', 'VVSRS HARISHKUMAR', '8331056847', NULL, 'agriunguturumao@gmail.com', NULL, NULL, 'MAO_5013', NULL, 'ACTIVE',
    'agriunguturumao@gmail.com', 'MAO_5013', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '45b7420c-3930-4db3-a032-283a05e2ca1f', 'Bisa NissiGrace', '8331056848', NULL, 'maovuyyuru2019@gmail.com', NULL, NULL, 'MAO_5027', NULL, 'ACTIVE',
    'maovuyyuru2019@gmail.com', 'MAO_5027', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5710e274-6174-4371-8f2e-7aa45575ca31', 'Chilukala AshokKumarredd', '8331057502', NULL, 'ashok.reddyagri@gmail.', NULL, NULL, 'MAO_5271', NULL, 'ACTIVE',
    'ashok.reddyagri@gmail.', 'MAO_5271', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5d72e7a1-9811-4131-887a-74d87c13589e', 'venkateswara goud', '8331057517', NULL, 'maoalur951@gmail.com', NULL, NULL, 'MAO_5274', NULL, 'ACTIVE',
    'maoalur951@gmail.com', 'MAO_5274', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '235ab34e-29a6-43c2-9926-9afcc8e006fb', 'Racharlaseetharama', '8331057519', NULL, 'narendr.racharla@gmail.', NULL, NULL, 'MAO_5275', NULL, 'ACTIVE',
    'narendr.racharla@gmail.', 'MAO_5275', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '84c941c6-66f7-48ae-8c72-daed5e9dfb70', 'GOLLA MALLESHKUMAR', '8331057441', NULL, 'malleshkumar.golla@gmail.com', NULL, NULL, 'MAO_5256', NULL, 'ACTIVE',
    'malleshkumar.golla@gmail.com', 'MAO_5256', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1753fada-00b6-4f11-9090-658bbbefbb52', 'Jayalakshmi C', '8331057518', NULL, 'maochippagirialr@gmail.com', NULL, NULL, 'MAO_5291', NULL, 'ACTIVE',
    'maochippagirialr@gmail.com', 'MAO_5291', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fec559a7-dcfe-4ef8-b0b9-979ad67ed04a', 'CH SURESHBABU', '8331057526', NULL, 'maodevanakonda@gmail.com', NULL, NULL, 'MAO_5276', NULL, 'ACTIVE',
    'maodevanakonda@gmail.com', 'MAO_5276', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9ee60433-71e4-4ac7-9a68-dc76e1c5e0b5', 'Gadwala Hemalatha', '8331057514', NULL, 'hema.dathu@gmail.', NULL, NULL, 'MAO_5270', NULL, 'ACTIVE',
    'hema.dathu@gmail.', 'MAO_5270', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '92f6b387-0f2a-48f0-8b45-58530f71b7e6', 'LukkiReddy SREEVARDHANRE', '8331057440', NULL, 'maogudurknl@gmail.com', NULL, NULL, 'MAO_5257', NULL, 'ACTIVE',
    'maogudurknl@gmail.com', 'MAO_5257', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3085c208-a577-44c0-a662-9eae57f6e9ec', 'Madirepalli SivaSankar', '8331057521', NULL, 'madirepallishiva@gmail.com', NULL, NULL, 'MAO_5273', NULL, 'ACTIVE',
    'madirepallishiva@gmail.com', 'MAO_5273', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd321595a-27d7-47a2-8093-cf82ba25434d', 'Anand Lokadal', '8331057520', NULL, 'maoholagunda@gmail.com', NULL, NULL, 'MAO_5272', NULL, 'ACTIVE',
    'maoholagunda@gmail.com', 'MAO_5272', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8883c2ca-ec87-4d4b-9465-61023f793c67', 'Balamkari SRINIVASAREDDY', '8331057436', NULL, 'maokallur@gmail.com', NULL, NULL, 'MAO_5258', NULL, 'ACTIVE',
    'maokallur@gmail.com', 'MAO_5258', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2e92a859-75c6-4393-bffb-532528421b98', 'Ravi Prakash', '8331057438', NULL, 'maokodumur19@gmail.com', NULL, NULL, 'MAO_5269', NULL, 'ACTIVE',
    'maokodumur19@gmail.com', 'MAO_5269', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9647f1b2-601c-4845-933d-7646dddb587e', 'Korchanapalli Raju', '8331057504', NULL, 'kosigimao@gmail.com', NULL, NULL, 'MAO_5251', NULL, 'ACTIVE',
    'kosigimao@gmail.com', 'MAO_5251', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2db9aa89-f4d5-4d9a-a7c4-ac16da62bbf3', 'Kakarla Seshadri', '8331057503', NULL, 'maokowtalam@gmail.com', NULL, NULL, 'MAO_5252', NULL, 'ACTIVE',
    'maokowtalam@gmail.com', 'MAO_5252', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2765d6d6-687f-4b61-9855-b28755f18986', 'Swarankari Venkateswarlu', '8331057451', NULL, 'maokrishnagiri100@gmail.com', NULL, NULL, 'MAO_5277', NULL, 'ACTIVE',
    'maokrishnagiri100@gmail.com', 'MAO_5277', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fc7739fd-98cf-4c9b-8d87-5f9095d33601', 'Siddirajugari VISWANATH', '8331057435', NULL, 'maokurnool19@gmail.com', NULL, NULL, 'MAO_7183', NULL, 'ACTIVE',
    'maokurnool19@gmail.com', 'MAO_7183', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0d597396-0068-49d1-8f85-4f37be3fc07e', 'U Ravi', '8331057529', NULL, 'raviuppara1269@gmail.com', NULL, NULL, 'MAO_5292', NULL, 'ACTIVE',
    'raviuppara1269@gmail.com', 'MAO_5292', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4b6eaea8-022a-4d4d-a0e6-3c3fcf4b2854', 'Jeera Ganesh', '8331057513', NULL, 'jeeraganesh@gmail.com', NULL, NULL, 'MAO_5250', NULL, 'ACTIVE',
    'jeeraganesh@gmail.com', 'MAO_5250', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f22af692-c716-4116-96cf-af9ef4fca79a', 'MARRI SRAVANTHI', '8331057512', NULL, 'maonandavaram@gmail.com', NULL, NULL, 'MAO_5255', NULL, 'ACTIVE',
    'maonandavaram@gmail.com', 'MAO_5255', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '77fcd0e5-0945-49f6-bf47-07021fe2ef89', 'Boyaveerappagari Sudhakar', '8331057462', NULL, 'bvgsudhakar@gmail.com', NULL, NULL, 'MAO_5268', NULL, 'ACTIVE',
    'bvgsudhakar@gmail.com', 'MAO_5268', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5b5ee21e-e77d-4f05-9b5a-34fa1162ec58', 'AKKALA VENKATRAMUDU', '8331057525', NULL, 'maopattikonda2@gmail.com', NULL, NULL, 'MAO_5290', NULL, 'ACTIVE',
    'maopattikonda2@gmail.com', 'MAO_5290', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b472f557-41cf-446c-a50d-2423778dcdae', 'Mallepogu Varaprasad', '8331057505', NULL, 'peddakaduburmao@gmail.com', NULL, NULL, 'MAO_5253', NULL, 'ACTIVE',
    'peddakaduburmao@gmail.com', 'MAO_5253', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '62d49757-5243-4141-8e05-13d0a4b7731f', 'GK Pavankumar', '8331057528', NULL, 'maotuggali@gmail.com', NULL, NULL, 'MAO_5293', NULL, 'ACTIVE',
    'maotuggali@gmail.com', 'MAO_5293', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4ab659d9-be98-430d-b8c7-3049c15e4b36', 'Remata AkbarBasha', '8331057450', NULL, 'akbarmao@gmail.com', NULL, NULL, 'MAO_5278', NULL, 'ACTIVE',
    'akbarmao@gmail.com', 'MAO_5278', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '07453a54-7ec6-49c1-98b5-3d5b9e0500da', 'MAHESHWAR REDDY', '8331057511', NULL, 'maoyemmiganur2022@gmail.com', NULL, NULL, 'MAO_5254', NULL, 'ACTIVE',
    'maoyemmiganur2022@gmail.com', 'MAO_5254', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6a331a1e-6548-4adf-9c73-112effabeceb', 'WUDARU KISHOREKUMARR', '8331057481', NULL, 'maoallagadda123@gmail.com', NULL, NULL, 'MAO_5298', NULL, 'ACTIVE',
    'maoallagadda123@gmail.com', 'MAO_5298', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a89e1d39-63a5-4fde-ab59-4fde0c534b7e', 'Deebaguntla VishnuvardhanRe', '8331057465', NULL, 'maoatmakurknl@gmail.com', NULL, NULL, 'MAO_5265', NULL, 'ACTIVE',
    'maoatmakurknl@gmail.com', 'MAO_5265', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1cc52102-32ac-4982-912e-9dbd11a1a8b1', 'SUBBAREDDY CHILUKALA', '8331057478', NULL, 'maobanaganapalli.knl@gmail.com', NULL, NULL, 'MAO_5288', NULL, 'ACTIVE',
    'maobanaganapalli.knl@gmail.com', 'MAO_5288', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1d12c815-7810-408d-ac5e-2994b1230922', 'Sana Swathi', '8331057473', NULL, 'maobandiatmakur.ndl@gmail.com', NULL, NULL, 'MAO_5283', NULL, 'ACTIVE',
    'maobandiatmakur.ndl@gmail.com', 'MAO_5283', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '82232709-8bab-4ca8-8319-703996e32691', 'Gurram kiran', '8331057449', NULL, 'gkk8515@gmail.com', NULL, NULL, 'MAO_5279', NULL, 'ACTIVE',
    'gkk8515@gmail.com', 'MAO_5279', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd1013516-a786-465f-b19b-83c6e2a5914d', 'Ranga Nethaji', '8331057487', NULL, 'maochagalamarri@gmail.com', NULL, NULL, 'MAO_5303', NULL, 'ACTIVE',
    'maochagalamarri@gmail.com', 'MAO_5303', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ae6e188a-0229-4eb6-8690-6ce1e95e3b31', 'Shaik AbdulShafi', '8331057448', NULL, 'shafithemaster@gmail.com', NULL, NULL, 'MAO_5289', NULL, 'ACTIVE',
    'shafithemaster@gmail.com', 'MAO_5289', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a24dcc54-8b26-4ad5-91f7-7b9bbf54f5a3', 'Sunitha Kurakula', '8331057493', NULL, 'maodornipadu8@gmail.com', NULL, NULL, 'MAO_5299', NULL, 'ACTIVE',
    'maodornipadu8@gmail.com', 'MAO_5299', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '64c629e3-d268-42d0-a696-bb9abf028456', 'Edulapalle Hemasundarredd', '8331057477', NULL, 'maogadivemula.knl@gmail.com', NULL, NULL, 'MAO_5281', NULL, 'ACTIVE',
    'maogadivemula.knl@gmail.com', 'MAO_5281', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ce3dde38-a785-40fb-86a5-addabae7cb1e', 'Jolapuram Swapnika', '8331057488', NULL, 'maogospadu@gmail.com', NULL, NULL, 'MAO_5287', NULL, 'ACTIVE',
    'maogospadu@gmail.com', 'MAO_5287', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3eaf98bd-dd7b-4bee-90b7-60daa5dee079', 'Krishna Reddy', '8331057461', NULL, 'maojupadubunglow@gmail.com', NULL, NULL, 'MAO_5262', NULL, 'ACTIVE',
    'maojupadubunglow@gmail.com', 'MAO_5262', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '053b7de7-973a-43b7-b82a-af9bd35ba77b', 'Doni Niranjan', '8331057491', NULL, 'maokoilkuntla@gmail.com', NULL, NULL, 'MAO_5296', NULL, 'ACTIVE',
    'maokoilkuntla@gmail.com', 'MAO_5296', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6c0df147-87e0-4dc8-b3d8-f073a0ecbf41', 'Bhuma Jyothi', '8331057496', NULL, 'maokolimigundla@gmail.com', NULL, NULL, 'MAO_5301', NULL, 'ACTIVE',
    'maokolimigundla@gmail.com', 'MAO_5301', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fe0089e9-0c61-454d-8f96-a538e4b3ce8d', 'Kallakuntla Mahesh', '8331057468', NULL, 'Maoktpl98@gmail.com', NULL, NULL, 'MAO_5263', NULL, 'ACTIVE',
    'Maoktpl98@gmail.com', 'MAO_5263', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9fc6d6e7-23c4-4d60-85f7-d376fe540861', 'Bhujuti Nageswarareddy', '8331057472', NULL, 'maomahanandi@gmail.com', NULL, NULL, 'MAO_5285', NULL, 'ACTIVE',
    'maomahanandi@gmail.com', 'MAO_5285', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6d057f34-32d4-4ba8-945f-532e2d22fd37', 'Mude PeeruNaik', '8331057459', NULL, 'maomidthur@gmail.com', NULL, NULL, 'MAO_5267', NULL, 'ACTIVE',
    'maomidthur@gmail.com', 'MAO_5267', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9b1f649e-5af2-4329-be96-0cbb34315a2d', 'Panivale Shaikshavali', '8331057458', NULL, 'maonandikotkur@gmail.com', NULL, NULL, 'MAO_5260', NULL, 'ACTIVE',
    'maonandikotkur@gmail.com', 'MAO_5260', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c0bbf54f-9804-4ff0-8ee1-f0a177dfc2a5', 'Erla PrasadaRao', '8331057471', NULL, 'maonandyal.knl@gmail.com', NULL, NULL, 'MAO_5284', NULL, 'ACTIVE',
    'maonandyal.knl@gmail.com', 'MAO_5284', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'df7dc6e4-30b8-4ad0-ab02-3612b23a501e', 'V HAQ', '8331057498', NULL, 'maoowk2@gmail.com', NULL, NULL, 'MAO_5295', NULL, 'ACTIVE',
    'maoowk2@gmail.com', 'MAO_5295', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1a40a357-21b8-4f65-81b8-466f8e5d9faa', 'Vijaya jyothukumar', '8331057460', NULL, 'pagidyalamao@gmail.com', NULL, NULL, 'MAO_5261', NULL, 'ACTIVE',
    'pagidyalamao@gmail.com', 'MAO_5261', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'dd19e11d-4edd-45d7-b0cd-5e7d055c84ac', 'Paneeswar Reddy', '8331057467', NULL, 'maopamulapadu@gmail.com', NULL, NULL, 'MAO_5266', NULL, 'ACTIVE',
    'maopamulapadu@gmail.com', 'MAO_5266', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8f5ef632-18b4-42ee-af85-2379289fd5da', 'GUNDREDDY JAYAPRAKASHRE', '8331057476', NULL, 'maopanyam.knl@gmail.com', NULL, NULL, 'MAO_5280', NULL, 'ACTIVE',
    'maopanyam.knl@gmail.com', 'MAO_5280', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b7cc6506-83fe-43c9-bbd2-1db6a40e3f76', 'Amadaguntla Rajesh', '8331057452', NULL, 'mao.peapuly2021@g', NULL, NULL, 'MAO_5294', NULL, 'ACTIVE',
    'mao.peapuly2021@g', 'MAO_5294', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'af6efb7c-efbd-42f0-b3de-ddd1594ceb1e', 'Sreekrishna Bollipalli', '8331057483', NULL, 'maorudravaram123@gmail.com', NULL, NULL, 'MAO_5297', NULL, 'ACTIVE',
    'maorudravaram123@gmail.com', 'MAO_5297', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd97ff439-6ea9-4838-a361-ad5a1daf9f87', 'Yallala Sudhakarareddy', '8331057495', NULL, 'reddysudhakar492@gmail.com', NULL, NULL, 'MAO_5300', NULL, 'ACTIVE',
    'reddysudhakar492@gmail.com', 'MAO_5300', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fdfce34c-67c0-436b-907f-842686c8d446', 'Ediga Sudhakar', '8331057485', NULL, 'kamparajuedigasudhakar@gmail.', NULL, NULL, 'MAO_5286', NULL, 'ACTIVE',
    'kamparajuedigasudhakar@gmail.', 'MAO_5286', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '31dd496d-5c5e-405e-addc-d728b432a326', 'Rajendrakumar B', '8331057494', NULL, 'maouyyalawada@gmail.com', NULL, NULL, 'MAO_5302', NULL, 'ACTIVE',
    'maouyyalawada@gmail.com', 'MAO_5302', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '86e486c0-a8eb-45c4-b5ab-444788dcdfb1', 'RAGIRI PAWANKUMAR', '8331057466', NULL, 'maovelgode@gmail.com', NULL, NULL, 'MAO_5282', NULL, 'ACTIVE',
    'maovelgode@gmail.com', 'MAO_5282', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3b3c87d5-ae11-4ad0-a74c-7b3fa453138e', 'Tippusultan Shaik', '8331056854', NULL, 'maoakonduru@gmail.com', NULL, NULL, 'MAO_4998', NULL, 'ACTIVE',
    'maoakonduru@gmail.com', 'MAO_4998', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '889eacaf-8ea0-40c4-a270-1dddf6f4f82b', 'GRamesh G', '8331056837', NULL, 'suvarnakumai.meda@gmail.', NULL, NULL, 'MAO_5008', NULL, 'ACTIVE',
    'suvarnakumai.meda@gmail.', 'MAO_5008', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '87b44103-2c81-44b6-8214-7a5fb00c1cae', 'M Ramakumar', '8331056832', NULL, 'maogkonduru@gmail.com', NULL, NULL, 'MAO_5006', NULL, 'ACTIVE',
    'maogkonduru@gmail.com', 'MAO_5006', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b1405fc4-8229-441c-a2c2-c83e17258297', 'B SAISRI', '8331056855', NULL, 'maogampalagudem@gmail.com', NULL, NULL, 'MAO_4996', NULL, 'ACTIVE',
    'maogampalagudem@gmail.com', 'MAO_4996', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '67b860a8-5538-444c-91ff-a1011e29a860', 'D Sailaja', '8331056833', NULL, 'sailajamuraliduddempudi@gmail.', NULL, NULL, 'MAO_5009', NULL, 'ACTIVE',
    'sailajamuraliduddempudi@gmail.', 'MAO_5009', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5b111474-8c68-43eb-b10e-20596ec84853', 'Vallamkonda Varalakshmi', '8331056838', NULL, 'maojpt123@gmail.com', NULL, NULL, 'MAO_4991', NULL, 'ACTIVE',
    'maojpt123@gmail.com', 'MAO_4991', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8d7bf7ec-05b9-4773-b276-2af5c09138e7', 'KATLA VIJAYAKUMAR', '8331056835', NULL, 'vijayakumarkatla@gmail.com', NULL, NULL, 'MAO_5007', NULL, 'ACTIVE',
    'vijayakumarkatla@gmail.com', 'MAO_5007', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ce43e84a-4f15-41b9-a369-dd9f241fe0ab', 'Koppula Sandhyarani', '8331056831', NULL, 'maomylavaram13372@gmail.com', NULL, NULL, 'MAO_4995', NULL, 'ACTIVE',
    'maomylavaram13372@gmail.com', 'MAO_4995', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b78ed85d-2c3a-4549-bd88-74b1bdb069fb', 'SNI Khasim', '8331056834', NULL, 'snikhasim@gmail.com', NULL, NULL, 'MAO_4993', NULL, 'ACTIVE',
    'snikhasim@gmail.com', 'MAO_4993', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c0d8c231-cf8c-46b5-b46d-4f4acbf0ef5e', 'Boilla Ramasubbareddy', '8331056840', NULL, 'subbareddy1598@gmail.com', NULL, NULL, 'MAO_4992', NULL, 'ACTIVE',
    'subbareddy1598@gmail.com', 'MAO_4992', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fee8fd35-e8f5-4402-9496-bf2e3884c433', 'SURESH RENTAPALLI', '8331056852', NULL, 'sureshrentapalli.ao@gmail.com', NULL, NULL, 'MAO_4999', NULL, 'ACTIVE',
    'sureshrentapalli.ao@gmail.com', 'MAO_4999', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '813a9ee3-34d6-4e12-9305-c30928dc876d', 'padma pittala', '8331056853', NULL, 'tiruvurumao@gmail.com', NULL, NULL, 'MAO_4997', NULL, 'ACTIVE',
    'tiruvurumao@gmail.com', 'MAO_4997', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '04b411fd-5370-428b-931a-411fc2b418c8', 'V Ravikumar', '8331056839', NULL, 'maovatsavai@gmail.com', NULL, NULL, 'MAO_4990', NULL, 'ACTIVE',
    'maovatsavai@gmail.com', 'MAO_4990', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '98f6b36e-2745-4a0b-bc20-86e9710ad90c', 'Jogendhra Prasad', '8331056836', NULL, 'mao.veerullapadu@g', NULL, NULL, 'MAO_4994', NULL, 'ACTIVE',
    'mao.veerullapadu@g', 'MAO_4994', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fbf6e45e-7be4-430f-a7e8-de8ecc4f116b', 'Battina RanganathBabu', '8331056827', NULL, 'maovajr@gmail.com', NULL, NULL, 'MAO_5011', NULL, 'ACTIVE',
    'maovajr@gmail.com', 'MAO_5011', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a7e17137-1f49-4636-811e-d7cfb3b91ac5', 'G RajyaLakshmi', '8331056850', NULL, 'maovissannapeta@gmail.com', NULL, NULL, 'MAO_5000', NULL, 'ACTIVE',
    'maovissannapeta@gmail.com', 'MAO_5000', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '794f953a-0cae-4094-973e-7b392c964cc0', 'Ahamad Shaik', '8331056929', NULL, 'mao.amaravathi@gma', NULL, NULL, 'MAO_5052', NULL, 'ACTIVE',
    'mao.amaravathi@gma', 'MAO_5052', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2e1a095e-a00d-4e1a-894a-1c8a24bbd571', 'Venkateswarlu Pothuri', '8331056938', NULL, 'maoachampet17@gmail.com', NULL, NULL, 'MAO_5050', NULL, 'ACTIVE',
    'maoachampet17@gmail.com', 'MAO_5050', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3d552768-3ab3-4eeb-94f5-bdfb580a8356', 'Krishnaiah Devanapalli', '8331056939', NULL, 'bellamkondamao123@gmail.com', NULL, NULL, 'MAO_5049', NULL, 'ACTIVE',
    'bellamkondamao123@gmail.com', 'MAO_5049', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6d1a7de6-e7eb-4ed9-8c49-4da974d731cb', 'Ankarao Abburi', '8331056963', NULL, 'maobllapalli@gmail.com', NULL, NULL, 'MAO_5061', NULL, 'ACTIVE',
    'maobllapalli@gmail.com', 'MAO_5061', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '60781f9f-0b0d-498a-ae92-10c8f9715737', 'Srilatha Thubati', '8331056944', NULL, 'mao.cpt@gmail.com', NULL, NULL, 'MAO_5070', NULL, 'ACTIVE',
    'mao.cpt@gmail.com', 'MAO_5070', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '97a6def3-8721-45f7-b49f-8fd0da946252', 'Papakumari Dondeti', '8331056950', NULL, 'maodachepalli2019@gmail.com', NULL, NULL, 'MAO_5045', NULL, 'ACTIVE',
    'maodachepalli2019@gmail.com', 'MAO_5045', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ac9899d9-7eb9-4e0d-a96b-1c7371f5dd3d', 'AmirReddy Yerramreddy', '8331056956', NULL, 'mao.durgi2017@gmail', NULL, NULL, 'MAO_5042', NULL, 'ACTIVE',
    'mao.durgi2017@gmail', 'MAO_5042', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fadc565e-7be1-4ffe-9e6b-e11f41dc5641', 'Saritha Chennupati', '8331056946', NULL, 'sarithachennupati@gmail.com', NULL, NULL, 'MAO_5071', NULL, 'ACTIVE',
    'sarithachennupati@gmail.com', 'MAO_5071', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '46e84451-6a2e-4aca-afe9-ff7d39d4f752', 'Sandhyarani Maddineni', '8331056958', NULL, 'gurazalamao@gmail.com', NULL, NULL, 'MAO_5044', NULL, 'ACTIVE',
    'gurazalamao@gmail.com', 'MAO_5044', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4919a46f-e95f-4a4c-ba1c-cce1a14d7cde', 'RAMARAO RAMINEDI', '8331056962', NULL, 'maoipuru@gmail.com', NULL, NULL, 'MAO_5065', NULL, 'ACTIVE',
    'maoipuru@gmail.com', 'MAO_5065', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '930323cb-a33b-42cb-8e29-994b77cfabd1', 'YellamandaReddy Bathula', '8331056951', NULL, 'maokarempudi@gmail.com', NULL, NULL, 'MAO_5046', NULL, 'ACTIVE',
    'maokarempudi@gmail.com', 'MAO_5046', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2c017ca2-f374-4a8f-9213-0e0de728bc86', 'Venugopal Vukyam', '8331056937', NULL, 'maokrosuru937@gmail.com', NULL, NULL, 'MAO_5051', NULL, 'ACTIVE',
    'maokrosuru937@gmail.com', 'MAO_5051', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '565a3a97-b5df-426a-917c-bf40d820ade3', 'Ramamma K', '8331056949', NULL, 'savianji2@gmail.com', NULL, NULL, 'MAO_5048', NULL, 'ACTIVE',
    'savianji2@gmail.com', 'MAO_5048', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a41b522e-2447-4a86-92d0-53c711d66de9', 'LakshmaReddy Katla', '8331056954', NULL, 'maomacherla1@gmail.com', NULL, NULL, 'MAO_5040', NULL, 'ACTIVE',
    'maomacherla1@gmail.com', 'MAO_5040', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '628c8cee-ed55-48b9-a744-cd127d4b98ec', 'Aruna Madathil', '8331056934', NULL, 'maomuppalla1@gmail.com', NULL, NULL, 'MAO_5068', NULL, 'ACTIVE',
    'maomuppalla1@gmail.com', 'MAO_5068', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '961303bd-83ec-4cda-b12c-235abc0a6c1e', 'HariPrasad Ande', '8331056945', NULL, 'mao.nadendla@gmail.', NULL, NULL, 'MAO_5069', NULL, 'ACTIVE',
    'mao.nadendla@gmail.', 'MAO_5069', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c215113e-8c86-44b9-a388-3cf8bb2c5b93', 'Narendrababu Vallamreddy', '8331056942', NULL, 'maonarasaraopet@gmail.com', NULL, NULL, 'MAO_5067', NULL, 'ACTIVE',
    'maonarasaraopet@gmail.com', 'MAO_5067', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd21e3119-649f-4a92-97f7-78da512226bd', 'Kandragunta Devadasu', '8331056952', NULL, 'maonekarikallu@gmail.com', NULL, NULL, 'MAO_5060', NULL, 'ACTIVE',
    'maonekarikallu@gmail.com', 'MAO_5060', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'dbcdaec2-a23c-4334-bbd9-546c16e12571', 'Sugunabegum shaik', '8331056961', NULL, 'mao.nuzendla@gmail.', NULL, NULL, 'MAO_5063', NULL, 'ACTIVE',
    'mao.nuzendla@gmail.', 'MAO_5063', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '42f1b9b9-f72b-46d0-883e-c4ab8dc43575', 'Santhi Injam', '8331056932', NULL, 'santhikomati@gmail.com', NULL, NULL, 'MAO_5057', NULL, 'ACTIVE',
    'santhikomati@gmail.com', 'MAO_5057', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '84a2e5c6-a951-4cf6-8c26-96aa82b4ace3', 'N Srinivasareddy', '8331056948', NULL, 'pidugurallamao@gmail.com', NULL, NULL, 'MAO_5047', NULL, 'ACTIVE',
    'pidugurallamao@gmail.com', 'MAO_5047', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6a384929-7066-4d5c-96ae-0a0e4dbcbd50', 'Venkata Narasaiah', '8331056940', NULL, 'mao.rajupalem22@gm', NULL, NULL, 'MAO_5059', NULL, 'ACTIVE',
    'mao.rajupalem22@gm', 'MAO_5059', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fcf2a8fb-e278-4113-b92b-c87c3a430619', 'BrahmaReddy Boyapati', '8331056957', NULL, 'maorentchintala@gmail.com', NULL, NULL, 'MAO_5043', NULL, 'ACTIVE',
    'maorentchintala@gmail.com', 'MAO_5043', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd3b3b177-2993-4eb7-89f2-ac3bbee113c0', 'Sivalalitha P', '8331056943', NULL, 'maorompicherla2@gmail.com', NULL, NULL, 'MAO_5066', NULL, 'ACTIVE',
    'maorompicherla2@gmail.com', 'MAO_5066', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'de011c9b-c812-483c-a6e6-d4fd0fd90944', 'Sridharreddy Singampalli', '8331056931', NULL, 'aosattenapalli@gmail.com', NULL, NULL, 'MAO_5058', NULL, 'ACTIVE',
    'aosattenapalli@gmail.com', 'MAO_5058', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e5f22ebf-3c22-4b18-bb2d-6798feb50921', 'RAMINEDI RAMARAO', '8331056964', NULL, 'maosavalyapuram@gmail.com', NULL, NULL, 'MAO_5064', NULL, 'ACTIVE',
    'maosavalyapuram@gmail.com', 'MAO_5064', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e2275c0d-5886-4e28-95af-ad604830d926', 'PullaReddy Yaraveda', '8331056955', NULL, 'pullareddy.yaraveda@gmail.', NULL, NULL, 'MAO_5041', NULL, 'ACTIVE',
    'pullareddy.yaraveda@gmail.', 'MAO_5041', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fd2bfad9-ec8a-4462-858b-68b290ad23f4', 'Gorantla Varalakshmamm', '8331056960', NULL, 'vinukondamao@gmail.com', NULL, NULL, 'MAO_5062', NULL, 'ACTIVE',
    'vinukondamao@gmail.com', 'MAO_5062', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '73669f65-e726-42c9-a9b1-e15688a62a22', 'sravankumarnaidu Mudadla', '8331056319', NULL, 'maobalijipeta2022@gmail.com', NULL, NULL, 'MAO_4815', NULL, 'ACTIVE',
    'maobalijipeta2022@gmail.com', 'MAO_4815', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6bb16eec-fe19-436a-a2bc-4618a5546d00', 'Simhachalam K', '8331056247', NULL, 'maobhamini@gmail.com', NULL, NULL, 'MAO_4771', NULL, 'ACTIVE',
    'maobhamini@gmail.com', 'MAO_4771', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '41123cdb-c1f6-43df-980d-b26ae2403127', 'Vijaya Bharathi', '8331056325', NULL, 'maogbl@gmail.com', NULL, NULL, 'MAO_4811', NULL, 'ACTIVE',
    'maogbl@gmail.com', 'MAO_4811', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4e6fa848-8938-4d23-8f87-8f3f221592d9', 'Prasad Chintada', '8331056327', NULL, 'maoglpuram@gmail.com', NULL, NULL, 'MAO_4808', NULL, 'ACTIVE',
    'maoglpuram@gmail.com', 'MAO_4808', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '95273c52-f0ea-43e4-9db1-c84526eae45d', 'Jyotsna T', '8331056329', NULL, 'maogantyada@gmail.com', NULL, NULL, 'MAO_4810', NULL, 'ACTIVE',
    'maogantyada@gmail.com', 'MAO_4810', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'dc8f4d96-ac0e-410b-b615-f6c0b38722a8', 'sankararo Pallerika', '8331056326', NULL, 'maokmd@gmail.com', NULL, NULL, 'MAO_4807', NULL, 'ACTIVE',
    'maokmd@gmail.com', 'MAO_4807', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '42d2902c-e48b-423d-93cd-884ffa7733cb', 'nageswarrav puvvala', '8331056328', NULL, 'agriculturekurupam@gmail.com', NULL, NULL, 'MAO_4809', NULL, 'ACTIVE',
    'agriculturekurupam@gmail.com', 'MAO_4809', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f8488d27-f79f-48f2-ae09-89c0c3cd8c7a', 'srinivasarao botsa', '8331056324', NULL, 'mao.makkuva@gmail.', NULL, NULL, 'MAO_4813', NULL, 'ACTIVE',
    'mao.makkuva@gmail.', 'MAO_4813', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '49f4ea70-36dd-4a95-b01d-21f8c495c3de', 'Kolli Tirupathirao', '8331056314', NULL, 'maopachipenta17@gmail.com', NULL, NULL, 'MAO_4818', NULL, 'ACTIVE',
    'maopachipenta17@gmail.com', 'MAO_4818', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3ff5d416-13f0-47b9-85ea-8a05f60524ec', 'Yenni Vahini', '8331056241', NULL, 'maopalakonda@gmail.com', NULL, NULL, 'MAO_4784', NULL, 'ACTIVE',
    'maopalakonda@gmail.com', 'MAO_4784', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '98590193-e0e7-4735-8bd8-a24f7353f265', 'Marri Ashok', '8331056323', NULL, 'maoparvathipuram@gmail.com', NULL, NULL, 'MAO_4812', NULL, 'ACTIVE',
    'maoparvathipuram@gmail.com', 'MAO_4812', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '78d4b9d2-14e0-4d4e-89eb-bb0675b72b22', 'ANURADHA panda', '8331056313', NULL, 'maosalur24@gmail.com', NULL, NULL, 'MAO_4817', NULL, 'ACTIVE',
    'maosalur24@gmail.com', 'MAO_4817', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fdb819bc-975f-4230-b9a7-3bb1d546feef', 'Priya Sridevi', '8331056244', NULL, 'maoseethampeta20202@gmail.', NULL, NULL, 'MAO_4770', NULL, 'ACTIVE',
    'maoseethampeta20202@gmail.', 'MAO_4770', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2a7e3473-fec7-4beb-aced-ee35c45581b7', 'Avinash Savarapu', '8331056320', NULL, 'maoseethanagaram@gmail.com', NULL, NULL, 'MAO_4814', NULL, 'ACTIVE',
    'maoseethanagaram@gmail.com', 'MAO_4814', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'aa0cf961-b944-4255-8b17-1b892a2bc7e6', 'Sowjanya J', '8331056243', NULL, 'maoveeraghattam@gmail.com', NULL, NULL, 'MAO_4769', NULL, 'ACTIVE',
    'maoveeraghattam@gmail.com', 'MAO_4769', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '89fc9324-200c-485d-9c1d-b2725f635c25', 'Shaik Mahammad', '8331057137', NULL, 'pra.mao.ardhaveedu@gm', NULL, NULL, 'MAO_5116', NULL, 'ACTIVE',
    'pra.mao.ardhaveedu@gm', 'MAO_5116', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '73dd84ad-92fb-4b2b-ad1c-6cfd83914984', 'ZAKKAM MERCY', '8331057142', NULL, 'mercy.zakkam@gmail.', NULL, NULL, 'MAO_5131', NULL, 'ACTIVE',
    'mercy.zakkam@gmail.', 'MAO_5131', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a43e109f-1976-4069-afb7-b06d28dcfa1c', 'Dama Venkatabhaskar', '8331057086', NULL, 'damavenkata@gmail.com', NULL, NULL, 'MAO_5128', NULL, 'ACTIVE',
    'damavenkata@gmail.com', 'MAO_5128', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2391e1ca-7fe6-4bb4-b28c-ae0dfaba91a0', 'Balabathini Sampathkumar', '8331057154', NULL, 'sampathkumarb33@gmail.com', NULL, NULL, 'MAO_5145', NULL, 'ACTIVE',
    'sampathkumarb33@gmail.com', 'MAO_5145', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e1828d8e-009b-468f-940c-cae6b38d2e78', 'D Swaroopa', '8331057136', NULL, 'pra.mao.cumbum@gmail.', NULL, NULL, 'MAO_5117', NULL, 'ACTIVE',
    'pra.mao.cumbum@gmail.', 'MAO_5117', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f1c60c72-1572-4abc-ac76-390a04b91d6d', 'BalakrishnaNaik Vadithe', '8331057118', NULL, 'balakrishna0412@gmail.com', NULL, NULL, 'MAO_5114', NULL, 'ACTIVE',
    'balakrishna0412@gmail.com', 'MAO_5114', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e574d59b-6395-4efa-b1c4-7e0d0aa06836', 'n lakshminarayana', '8331057119', NULL, 'pra.mao.donakonda@gma', NULL, NULL, 'MAO_5102', NULL, 'ACTIVE',
    'pra.mao.donakonda@gma', 'MAO_5102', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '00c37d75-0036-438f-8cd5-9b6e15560b0a', 'Desavath JavaharLalNayak', '8331057145', NULL, 'maodornala@gmail.com', NULL, NULL, 'MAO_5100', NULL, 'ACTIVE',
    'maodornala@gmail.com', 'MAO_5100', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b691dc4a-ceff-47b9-8900-6f3c0a31f0fb', 'YERUVA VIJAYABHASKARR', '8331057139', NULL, 'maogiddalur1@gmail.con', NULL, NULL, 'MAO_5133', NULL, 'ACTIVE',
    'maogiddalur1@gmail.con', 'MAO_5133', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd68ddd1b-2a0a-44ad-b669-aee4b0e2d459', 'K VenkataRamana', '8331057153', NULL, 'kswathiramans@gmail.com', NULL, NULL, 'MAO_5130', NULL, 'ACTIVE',
    'kswathiramans@gmail.com', 'MAO_5130', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cbd92d24-109f-4312-b1f1-b29713b0d914', 'Patra Jyoshna', '8331057150', NULL, 'kanigirimao@gmail.com', NULL, NULL, 'MAO_5136', NULL, 'ACTIVE',
    'kanigirimao@gmail.com', 'MAO_5136', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bc997b32-8f9c-48fb-a01d-fc23d772d022', 'RAJASREE KALEPUREDDY', '8331057141', NULL, 'agriofficekml@gmail.com', NULL, NULL, 'MAO_5134', NULL, 'ACTIVE',
    'agriofficekml@gmail.com', 'MAO_5134', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cc4079a8-e2b7-425a-92d5-3c6145905618', 'prasanna Rangalakshmi', '8331057130', NULL, 'maokkmitla@gmail.com', NULL, NULL, 'MAO_5119', NULL, 'ACTIVE',
    'maokkmitla@gmail.com', 'MAO_5119', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '07a312d9-a7d5-4b70-9f3d-3c37896436fc', 'D VijayaKumar', '8331057173', NULL, 'vijaydeekala389@gmail.com', NULL, NULL, 'MAO_5137', NULL, 'ACTIVE',
    'vijaydeekala389@gmail.com', 'MAO_5137', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '24ad4607-fb98-4135-becf-e7b1fd0665ca', 'TVBJ MOHANREDDY', '8331057084', NULL, 'maokothapatnam1@gmail.com', NULL, NULL, 'MAO_5140', NULL, 'ACTIVE',
    'maokothapatnam1@gmail.com', 'MAO_5140', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '22e6ba0d-2151-4e25-8c3c-4ed78caf4e2a', 'P MADHUBABU', '8331057121', NULL, 'mpasala.PM@gmail.com', NULL, NULL, 'MAO_5103', NULL, 'ACTIVE',
    'mpasala.PM@gmail.com', 'MAO_5103', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'df10b1a5-fe75-4c32-9eae-de8a2a1a155c', 'RAMESH BABU', '8331057112', NULL, 'kotapatiramesh@gmail.com', NULL, NULL, 'MAO_5127', NULL, 'ACTIVE',
    'kotapatiramesh@gmail.com', 'MAO_5127', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3a433241-167a-498b-b3ea-080274f3f2d0', 'Devireddy Srinivasulu', '8331057132', NULL, 'pra.mao.markapur@gmail.', NULL, NULL, 'MAO_5115', NULL, 'ACTIVE',
    'pra.mao.markapur@gmail.', 'MAO_5115', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd46fd942-0036-4216-8b33-df47a0acb52d', 'Ch Venkatesh', '8331057127', NULL, 'maomarripudi@gmail.com', NULL, NULL, 'MAO_5129', NULL, 'ACTIVE',
    'maomarripudi@gmail.com', 'MAO_5129', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f011e5aa-bd05-448d-a083-433d62451086', 'Mohammed Farukh', '8331057114', NULL, 'maomundlamur2023@gmail.com', NULL, NULL, 'MAO_5113', NULL, 'ACTIVE',
    'maomundlamur2023@gmail.com', 'MAO_5113', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '73a819d1-ac97-4443-9221-4dae94708058', 'Pothineni Venkatarao', '8331057093', NULL, 'agrivenki7@gmail.com', NULL, NULL, 'MAO_5126', NULL, 'ACTIVE',
    'agrivenki7@gmail.com', 'MAO_5126', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6c03a496-f0f0-4d1c-9191-ff1082b49885', 'G KishoreBabu', '8331057083', NULL, 'kishorg29@gmail.com', NULL, NULL, 'MAO_5139', NULL, 'ACTIVE',
    'kishorg29@gmail.com', 'MAO_5139', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2262cc89-4d7e-4f75-ba43-59ee7e90376b', 'Kamcham Radha', '8331057151', NULL, 'radhamao27@gmail.com', NULL, NULL, 'MAO_5146', NULL, 'ACTIVE',
    'radhamao27@gmail.com', 'MAO_5146', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5ece5a21-1780-4a5d-95bd-89f3d4460be9', 'kompala prakash', '8331057155', NULL, 'maopcpalli@gmail.com', NULL, NULL, 'MAO_5144', NULL, 'ACTIVE',
    'maopcpalli@gmail.com', 'MAO_5144', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b75fa2ee-a245-4697-9835-776a035932c7', 'Bujji bai', '8331057134', NULL, 'BujjiBaiaeo@gmail.com', NULL, NULL, 'MAO_5101', NULL, 'ACTIVE',
    'BujjiBaiaeo@gmail.com', 'MAO_5101', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9adc8432-f49e-4181-b51a-41b7dab0dddb', 'shaik jainulabdeen', '8331057126', NULL, 'zainu.ento76@gmail.', NULL, NULL, 'MAO_5120', NULL, 'ACTIVE',
    'zainu.ento76@gmail.', 'MAO_5120', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '65aec175-8db5-4529-852f-f8bafd48d8a2', 'Purnachandrarao T', '8331057162', NULL, 'tpuruna55@gamil.com', NULL, NULL, 'MAO_5143', NULL, 'ACTIVE',
    'tpuruna55@gamil.com', 'MAO_5143', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '18fca9ed-efdf-4c02-8356-4e91b389c2bf', 'K SUDHEERBABU', '8331057147', NULL, 'tsr.mao.131@gmail.com', NULL, NULL, 'MAO_5098', NULL, 'ACTIVE',
    'tsr.mao.131@gmail.com', 'MAO_5098', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5037996f-2af8-4d9e-8fa2-f3bcce5f7fa7', 'Rafeeq ShaikAbdul', '8331057140', NULL, 'maoracharla@gmail.com', NULL, NULL, 'MAO_5132', NULL, 'ACTIVE',
    'maoracharla@gmail.com', 'MAO_5132', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4cddbfd6-020f-4ce3-a393-2b16043a778b', 'P Pavani', '8331057085', NULL, 'ppavani.ao@gmail.com', NULL, NULL, 'MAO_5138', NULL, 'ACTIVE',
    'ppavani.ao@gmail.com', 'MAO_5138', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7d0f78be-3568-42d1-9492-a88732eda76b', 'V SUDHAKAR', '8331057167', NULL, 'seshareddykv1@gmail.com', NULL, NULL, 'MAO_5149', NULL, 'ACTIVE',
    'seshareddykv1@gmail.com', 'MAO_5149', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a92b5d8e-ca02-48d2-a2c9-5e7944d4eef0', 'Buraga Prasadarao', '8331057113', NULL, 'bmprao7@gmail.com', NULL, NULL, 'MAO_5121', NULL, 'ACTIVE',
    'bmprao7@gmail.com', 'MAO_5121', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3eb2da7b-ef9e-45f5-9da8-300477f6a9ef', 'G Swarnalatha', '8331057087', NULL, 'Maotangutur@gmail.com', NULL, NULL, 'MAO_5141', NULL, 'ACTIVE',
    'Maotangutur@gmail.com', 'MAO_5141', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c3db278e-9071-4df3-b9b0-65edfc7c02ff', 'T Venkateswarlu', '8331057133', NULL, 'pra.mao.tarlupadu@gmail.', NULL, NULL, 'MAO_5118', NULL, 'ACTIVE',
    'pra.mao.tarlupadu@gmail.', 'MAO_5118', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '18bb5af2-f604-4089-9b1b-1f6ea9ccff92', 'K Neeraja', '8331057144', NULL, 'maotpkm@gmail.com', NULL, NULL, 'MAO_5099', NULL, 'ACTIVE',
    'maotpkm@gmail.com', 'MAO_5099', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1d986885-1fba-48c5-bf07-1e65f34a2ab6', 'Rangakrishna N', '8331057152', NULL, 'maoveligandla@gmail.com', NULL, NULL, 'MAO_5135', NULL, 'ACTIVE',
    'maoveligandla@gmail.com', 'MAO_5135', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a11419ca-e9c1-4df9-8f7f-324ff0b3b52a', 'SESHA REDDY', '8331057146', NULL, 'ypalemmao@gmail.com', NULL, NULL, 'MAO_5097', NULL, 'ACTIVE',
    'ypalemmao@gmail.com', 'MAO_5097', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '355aec5a-52c4-42c7-82db-dda74b8cf456', 'Devarapalli Ugandharareddy', '8331057170', NULL, 'agrldyreddy@gmail.com', NULL, NULL, 'MAO_5142', NULL, 'ACTIVE',
    'agrldyreddy@gmail.com', 'MAO_5142', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7bd5e96a-d8ce-479e-bce2-1091f4002851', 'Tulluru Rajani', '8331057252', NULL, 'rajanitulluru.1981@gmail.com', NULL, NULL, 'MAO_5165', NULL, 'ACTIVE',
    'rajanitulluru.1981@gmail.com', 'MAO_5165', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '95b0bf75-6bef-4a60-b859-642e1452df43', 'R VENKATESWARLU', '8331057244', NULL, 'maoalluru@gmail.com', NULL, NULL, 'MAO_5167', NULL, 'ACTIVE',
    'maoalluru@gmail.com', 'MAO_5167', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1e4e891c-3180-48e2-9167-19df03041e82', 'SRIDHAR REDDY', '8331057253', NULL, 'maoasagaram1@gmail.com', NULL, NULL, 'MAO_5173', NULL, 'ACTIVE',
    'maoasagaram1@gmail.com', 'MAO_5173', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9c07237b-9e38-47cf-842f-5f69b99107dd', 'Kongala kishore', '8331057251', NULL, 'kkishoreagdept@gmail.com', NULL, NULL, 'MAO_5164', NULL, 'ACTIVE',
    'kkishoreagdept@gmail.com', 'MAO_5164', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '56890543-fc36-43e4-8c69-469830b1da6d', 'sanniboina Vijayalakshmi', '8331057242', NULL, 'maobogole@gmail.com', NULL, NULL, 'MAO_5159', NULL, 'ACTIVE',
    'maobogole@gmail.com', 'MAO_5159', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b090ca10-709c-4da7-9489-3033f02d89a7', 'Muchala SurendraReddy', '8331057249', NULL, 'muchalasurendra@gmail.com', NULL, NULL, 'MAO_5170', NULL, 'ACTIVE',
    'muchalasurendra@gmail.com', 'MAO_5170', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'df8959ac-8722-43b0-8411-e0d24b5aedd2', 'Vukyam Sasidhar', '8331057260', NULL, 'maochejerla@gmail.com', NULL, NULL, 'MAO_5172', NULL, 'ACTIVE',
    'maochejerla@gmail.com', 'MAO_5172', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '283eec9b-7bfd-44d2-a2c2-53da8d21d3c2', 'AbdulRaheem Shaik', '8331057243', NULL, 'maodagadarthi@gmail.com', NULL, NULL, 'MAO_5166', NULL, 'ACTIVE',
    'maodagadarthi@gmail.com', 'MAO_5166', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b5b383c4-7c8e-4305-b00a-f09394cabe40', 'Venkateswarlu R', '8331057232', NULL, 'nvsubbareddy80@gmail.com', NULL, NULL, 'MAO_5162', NULL, 'ACTIVE',
    'nvsubbareddy80@gmail.com', 'MAO_5162', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1189f287-baf3-452d-9de9-e317351b649c', 'BIRUDALA RAVIKUMAR', '8331057161', NULL, 'biraku.ag@gmail.com', NULL, NULL, 'MAO_5151', NULL, 'ACTIVE',
    'biraku.ag@gmail.com', 'MAO_5151', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '19bfd0e0-6298-4e38-aa99-dc144fad23c9', 'Raghunadha Devireddy', '8331057256', NULL, 'drreddy835@gmail.com', NULL, NULL, 'MAO_5179', NULL, 'ACTIVE',
    'drreddy835@gmail.com', 'MAO_5179', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bd844815-4b6b-4bf8-a920-881458d64315', 'Sailaja Bogiri', '8331057240', NULL, 'bogirisailaja@gmail.com', NULL, NULL, 'MAO_5157', NULL, 'ACTIVE',
    'bogirisailaja@gmail.com', 'MAO_5157', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1dbdee9c-0348-427f-8fd6-4802ea1edd8d', 'Musunuru Sureshbabu', '8331057237', NULL, 'musunurusuresh612@gmail.com', NULL, NULL, 'MAO_5160', NULL, 'ACTIVE',
    'musunurusuresh612@gmail.com', 'MAO_5160', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6c87c7f0-0137-421a-9bfa-d03ebdb3c788', 'PRATAP VUTLA', '8331057261', NULL, 'pratapp1mao@gmail.com', NULL, NULL, 'MAO_5174', NULL, 'ACTIVE',
    'pratapp1mao@gmail.com', 'MAO_5174', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ece3a057-4e41-4ad9-89de-e657b0898ef6', 'RAMU VADDI', '8331057158', NULL, 'vaddi.ram01@gmail.', NULL, NULL, 'MAO_5148', NULL, 'ACTIVE',
    'vaddi.ram01@gmail.', 'MAO_5148', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2045a926-69e5-48ff-83de-b1f4fe87110a', 'Lalitha Aadapudi', '8331057241', NULL, 'mao.kavali@gmail.', NULL, NULL, 'MAO_5158', NULL, 'ACTIVE',
    'mao.kavali@gmail.', 'MAO_5158', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c12020b3-d4fa-4d86-816b-2848b848a8d9', 'ChembetiS Lakshmi', '8331057246', NULL, 'lakshmisree30@gmail.com', NULL, NULL, 'MAO_5169', NULL, 'ACTIVE',
    'lakshmisree30@gmail.com', 'MAO_5169', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cd2743f1-7b80-4956-ad87-14b546561157', 'G Kiran', '8331057239', NULL, 'maokondapuram01@gmail.com', NULL, NULL, 'MAO_5156', NULL, 'ACTIVE',
    'maokondapuram01@gmail.com', 'MAO_5156', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '108ccba0-9b02-4bc6-a9e4-d54b63537909', 'Gandavarapu Indravathi', '8331057245', NULL, 'indiravathi86@gmail.com', NULL, NULL, 'MAO_5178', NULL, 'ACTIVE',
    'indiravathi86@gmail.com', 'MAO_5178', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9e24acb2-77b4-45e1-8282-f4b2a1a6a981', 'TA Lincoln', '8331057160', NULL, 'lincolnt2008@gmail.com', NULL, NULL, 'MAO_5150', NULL, 'ACTIVE',
    'lincolnt2008@gmail.com', 'MAO_5150', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0696974f-7584-45be-baad-3e0ddbc593d6', 'Shaik Zaheer', '8331057266', NULL, 'zaheerrahil@gmail.com', NULL, NULL, 'MAO_5183', NULL, 'ACTIVE',
    'zaheerrahil@gmail.com', 'MAO_5183', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3fd3ac0e-c634-4ae1-8a52-8b4c3cc7cdbd', 'Saraswathi RamaMohan', '8331057233', NULL, 'maomarripadu@gmail.com', NULL, NULL, 'MAO_5163', NULL, 'ACTIVE',
    'maomarripadu@gmail.com', 'MAO_5163', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'beabea44-d87e-45eb-8508-cc60ca2dafb6', 'joshnarani katta', '8331057258', NULL, 'joshnapratap@gmail.com', NULL, NULL, 'MAO_5181', NULL, 'ACTIVE',
    'joshnapratap@gmail.com', 'MAO_5181', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c58b6dcb-41ce-486b-8b36-a95cd3fc5105', 'NagaMohan Sagilala', '8331057254', NULL, 'maonellore1@gmail.com', NULL, NULL, 'MAO_5177', NULL, 'ACTIVE',
    'maonellore1@gmail.com', 'MAO_5177', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '672bc2b5-22de-4502-8a62-aa3911fd71d1', 'Vasu Ajjam', '8331057259', NULL, 'ajjamvasu@gmail.com', NULL, NULL, 'MAO_5176', NULL, 'ACTIVE',
    'ajjamvasu@gmail.com', 'MAO_5176', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '85b10b69-9414-4b0c-87f4-edca53181b51', 'Pujari Somusundar', '8331057262', NULL, 'somusundarmao@gmail.com', NULL, NULL, 'MAO_5175', NULL, 'ACTIVE',
    'somusundarmao@gmail.com', 'MAO_5175', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '65180ed5-d19e-47ff-994b-508b8eb83f46', 'Naravati Sreehari', '8331057250', NULL, 'sriharigoud512@gmail.com', NULL, NULL, 'MAO_5171', NULL, 'ACTIVE',
    'sriharigoud512@gmail.com', 'MAO_5171', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3a8acb39-3cad-49ad-94be-42477c04bedf', 'PARLAPALLE CHENNAREDDY', '8331057229', NULL, 'maosrpuram1@gmail.com', NULL, NULL, 'MAO_5153', NULL, 'ACTIVE',
    'maosrpuram1@gmail.com', 'MAO_5153', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '343795ae-5c6c-47d8-8701-e5aef0046ada', 'Patcha Hymavathi', '8331057284', NULL, 'hyma554@gmail.com', NULL, NULL, 'MAO_5185', NULL, 'ACTIVE',
    'hyma554@gmail.com', 'MAO_5185', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '577f70c6-0dbc-49aa-b91f-52249272ac1d', 'Sirisha Rani', '8331057257', NULL, 'maotpgudur@gmail.com', NULL, NULL, 'MAO_5180', NULL, 'ACTIVE',
    'maotpgudur@gmail.com', 'MAO_5180', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '12a868e8-313d-4c34-b7c9-933518cb3ab2', 'AnjaneyuluNaik Amgothu', '8331057230', NULL, 'karthiknayak100@gmail.com', NULL, NULL, 'MAO_5154', NULL, 'ACTIVE',
    'karthiknayak100@gmail.com', 'MAO_5154', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd67e54fa-abd8-48aa-a5e5-d355f7949962', 'B Jyothi', '8331057168', NULL, 'mao.ulavapadu@gmai', NULL, NULL, 'MAO_5152', NULL, 'ACTIVE',
    'mao.ulavapadu@gmai', 'MAO_5152', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7638f64c-606e-4f5f-a4b7-c56ae9a54c25', 'V RaviKumar', '8331057231', NULL, 'maovkpadu@gmail.com', NULL, NULL, 'MAO_5155', NULL, 'ACTIVE',
    'maovkpadu@gmail.com', 'MAO_5155', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd7f3dc30-6357-4a0a-b151-5ef9a2b5b938', 'Dasari Harikarunakar', '8331057255', NULL, 'dhkreddy4@gmail.com', NULL, NULL, 'MAO_5182', NULL, 'ACTIVE',
    'dhkreddy4@gmail.com', 'MAO_5182', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3a66fd8a-9504-4694-90ce-1ffa2bc5aebe', 'Pattipati venkataKrishnaia', '8331057248', NULL, 'pattipativk@gmail.com', NULL, NULL, 'MAO_5168', NULL, 'ACTIVE',
    'pattipativk@gmail.com', 'MAO_5168', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '87a54e8a-6dd6-45e0-9677-dca442802223', 'Srihari nayayana', '8331057235', NULL, 'sivanagaprasad.lp@gmail.com', NULL, NULL, 'MAO_5161', NULL, 'ACTIVE',
    'sivanagaprasad.lp@gmail.com', 'MAO_5161', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9a1935f7-27fb-4621-9ef5-e645a07c6153', 'M HemanthBharath', '8331057163', NULL, 'maovvpalem123@gmail.com', NULL, NULL, 'MAO_5147', NULL, 'ACTIVE',
    'maovvpalem123@gmail.com', 'MAO_5147', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6f23ecab-70a6-406e-a5c9-d59c5858a95d', 'H Shekarnaik', '8331057645', NULL, 'maoagali2@gmail.com', NULL, NULL, 'MAO_5354', NULL, 'ACTIVE',
    'maoagali2@gmail.com', 'MAO_5354', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'be07507c-1de6-4869-a94d-ba6fa784d25f', 'I Venkataramanac', '8331057675', NULL, 'ivramana.1@gmail.com', NULL, NULL, 'MAO_5361', NULL, 'ACTIVE',
    'ivramana.1@gmail.com', 'MAO_5361', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f588c8ea-6ae0-435e-aad0-642c5f592a4c', 'PATHIPATI MANJUNATH', '8331057644', NULL, 'maoamarapuram@gmail.com', NULL, NULL, 'MAO_5351', NULL, 'ACTIVE',
    'maoamarapuram@gmail.com', 'MAO_5351', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e5a764ae-b7c5-4903-b222-8a717cbee421', 'GANGAMMAGARI OBIREDDY', '8331057659', NULL, 'mao.bathalapalli@gm', NULL, NULL, 'MAO_5337', NULL, 'ACTIVE',
    'mao.bathalapalli@gm', 'MAO_5337', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c7cc41a7-a03d-43d1-b06f-51ebe34eb05e', 'SUGALI SATHISHBABU', '8331057707', NULL, 'maobukkapatnam@gmail.com', NULL, NULL, 'MAO_5345', NULL, 'ACTIVE',
    'maobukkapatnam@gmail.com', 'MAO_5345', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '90643825-3e57-48d4-b2b9-64e680317c05', 'Vamsi Krishna', '8331057694', NULL, 'maochilamathur1@gmail.com', NULL, NULL, 'MAO_5366', NULL, 'ACTIVE',
    'maochilamathur1@gmail.com', 'MAO_5366', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e4746b81-8bef-4a00-82ad-1d1c5cf861a3', 'ETELA UDAYKUMAR', '8331057660', NULL, 'udaykumar_etela@rediffmail.com', NULL, NULL, 'MAO_5347', NULL, 'ACTIVE',
    'udaykumar_etela@rediffmail.com', 'MAO_5347', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f4897456-16c3-40f5-87dc-4bbe68ff8016', 'NM Mustafa', '8331057657', NULL, 'ao.dmvr@gmail.com', NULL, NULL, 'MAO_5336', NULL, 'ACTIVE',
    'ao.dmvr@gmail.com', 'MAO_5336', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '310b2706-5188-431a-8afa-1cbdc50330e5', 'Lakshmi priya', '8331057664', NULL, 'lakshmiao123@gmail.com', NULL, NULL, 'MAO_5342', NULL, 'ACTIVE',
    'lakshmiao123@gmail.com', 'MAO_5342', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '62ce55ec-2f9c-4f8a-b2f8-60de319303c4', 'muni krishna', '8331057697', NULL, 'maogorantla786@gmail.com', NULL, NULL, 'MAO_5362', NULL, 'ACTIVE',
    'maogorantla786@gmail.com', 'MAO_5362', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bec55733-d075-477f-9f6f-7ac5fb0f14dd', 'POOLA VEERANARESH', '8331057648', NULL, 'maogudibanda@gmail.com', NULL, NULL, 'MAO_5352', NULL, 'ACTIVE',
    'maogudibanda@gmail.com', 'MAO_5352', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a5da9ade-0044-4ec1-b467-e238e8a58f40', 'RAMAVATH SURENDRANAIK', '8331057693', NULL, 'maohindupur@gmail.com', NULL, NULL, 'MAO_5364', NULL, 'ACTIVE',
    'maohindupur@gmail.com', 'MAO_5364', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '945978d9-1196-4e78-970f-08f130816ee9', 'Dadireddy srinivasreddy', '8331057663', NULL, 'dsr3635@gmail.com', NULL, NULL, 'MAO_5343', NULL, 'ACTIVE',
    'dsr3635@gmail.com', 'MAO_5343', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '224e17ef-72ad-4c0d-8b74-697d6163864e', 'Pujari KrishnaKumari', '8331057662', NULL, 'mao.kanaganapally@g', NULL, NULL, 'MAO_5335', NULL, 'ACTIVE',
    'mao.kanaganapally@g', 'MAO_5335', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9080349b-bbcb-4751-ab99-26a4e5f790bf', 'MALINGAPPAGARI NATARAJU', '8331057710', NULL, 'maokothacheruvu@gmail.com', NULL, NULL, 'MAO_5346', NULL, 'ACTIVE',
    'maokothacheruvu@gmail.com', 'MAO_5346', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '69a67d3e-effd-4355-812a-a9b5f43333f9', 'D Srilatha', '8331057696', NULL, 'maolepakshi@gmail.com', NULL, NULL, 'MAO_5365', NULL, 'ACTIVE',
    'maolepakshi@gmail.com', 'MAO_5365', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2417c7c3-3d15-4f75-82b3-cdffcb04c429', 'V Thimmappa', '8331057643', NULL, 'madakasiramao@gmail.com', NULL, NULL, 'MAO_5350', NULL, 'ACTIVE',
    'madakasiramao@gmail.com', 'MAO_5350', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fee6daca-ce7f-4eec-9b60-04ed592e67a3', 'K Lakshminarasimh', '8331057665', NULL, 'maomudigubba@gmail.com', NULL, NULL, 'MAO_5339', NULL, 'ACTIVE',
    'maomudigubba@gmail.com', 'MAO_5339', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2337d837-dd6d-4bc2-9001-51dd35f8c9ca', 'Vadlatala LokeswaraReddy', '8331057669', NULL, 'lokeshwer2002@gmail.com', NULL, NULL, 'MAO_5341', NULL, 'ACTIVE',
    'lokeshwer2002@gmail.com', 'MAO_5341', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e2eb6b67-f07c-4fac-a213-6bc6071a95d8', 'Diviti Bharathi', '8331057668', NULL, 'mao.bharathi@gmail.', NULL, NULL, 'MAO_5359', NULL, 'ACTIVE',
    'mao.bharathi@gmail.', 'MAO_5359', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9e513cc0-72e8-41f2-823f-dbba02534d27', 'Gummadi Sumathi', '8331057670', NULL, 'maonallamada@gmail.com', NULL, NULL, 'MAO_5344', NULL, 'ACTIVE',
    'maonallamada@gmail.com', 'MAO_5344', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e154c7f3-07af-4d7f-8729-8fbffef43509', 'Eliyaz mahammad', '8331057674', NULL, 'maoodc2015@gmail.com', NULL, NULL, 'MAO_5358', NULL, 'ACTIVE',
    'maoodc2015@gmail.com', 'MAO_5358', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8b65ea0f-832f-45ff-8f91-c5345ef026bd', 'Seelam Vijayabharathi', '8331057695', NULL, 'maoparigi1@gmail.com', NULL, NULL, 'MAO_5355', NULL, 'ACTIVE',
    'maoparigi1@gmail.com', 'MAO_5355', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c5eea18d-e8af-49b3-be95-f84573c6ce8d', 'KC Chandana', '8331057709', NULL, 'maopenukonda1@gmail.com', NULL, NULL, 'MAO_5356', NULL, 'ACTIVE',
    'maopenukonda1@gmail.com', 'MAO_5356', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '56405d9d-7561-4e85-afbf-64f49c0f238e', 'C Venkatabrahmam', '8331057705', NULL, 'maoputtaparthi@gmail.com', NULL, NULL, 'MAO_5357', NULL, 'ACTIVE',
    'maoputtaparthi@gmail.com', 'MAO_5357', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ac3eade0-b347-4210-96a7-c0b42e51c760', 'Satte Kavitha', '8331057661', NULL, 'Sattekavithanaidu@gmail.com', NULL, NULL, 'MAO_5348', NULL, 'ACTIVE',
    'Sattekavithanaidu@gmail.com', 'MAO_5348', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'aa7e0a6e-c33b-45af-9ab2-40ca30788f24', 'MARLU NIVEDITHA', '8331057706', NULL, 'maoroddam@gamail.com', NULL, NULL, 'MAO_5349', NULL, 'ACTIVE',
    'maoroddam@gamail.com', 'MAO_5349', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '197389cc-fabb-4806-b6bc-a6c5c9f8c880', 'satta Rajyalakshmi', '8331057647', NULL, 'maorolla1@gmail.com', NULL, NULL, 'MAO_5353', NULL, 'ACTIVE',
    'maorolla1@gmail.com', 'MAO_5353', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c09b3442-2b93-4b4e-b30e-02157fead0ec', 'BASAPURAM KAVITHA', '8331057708', NULL, 'maosomandepalli@gmail.com', NULL, NULL, 'MAO_5363', NULL, 'ACTIVE',
    'maosomandepalli@gmail.com', 'MAO_5363', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8e294853-003e-41e8-87e8-9b0e9aec6158', 'CHENNA RAMADEVI', '8331057658', NULL, 'ao.tdmr@gmail.com', NULL, NULL, 'MAO_5338', NULL, 'ACTIVE',
    'ao.tdmr@gmail.com', 'MAO_5338', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4f07e56d-c8f2-4cbf-bf8a-02c34afa9b97', 'Syed Shadab', '8331057671', NULL, 'shadab7786@gmail.com', NULL, NULL, 'MAO_5340', NULL, 'ACTIVE',
    'shadab7786@gmail.com', 'MAO_5340', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '872a73d7-02ca-4ba1-856f-392307e73213', 'Bhukky SreehariNaik', '8331057672', NULL, 'tanakalmao@gmail.com', NULL, NULL, 'MAO_5360', NULL, 'ACTIVE',
    'tanakalmao@gmail.com', 'MAO_5360', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '451e5dd5-7b95-46ef-93a0-f587016bf433', 'Metta MohanaRao', '8331056230', NULL, 'mohanarao.metta1@gmail.', NULL, NULL, 'MAO_4798', NULL, 'ACTIVE',
    'mohanarao.metta1@gmail.', 'MAO_4798', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '87428b5a-c998-4e7a-810d-8a93186d19d9', 'Srinivasarao N', '8331056242', NULL, 'maoburja@gmail.com', NULL, NULL, 'MAO_4794', NULL, 'ACTIVE',
    'maoburja@gmail.com', 'MAO_4794', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4a3393c0-2229-48f9-bbcd-8d13ddf01310', 'Suresh Y', '8331056231', NULL, 'maoetcherla@gmail.com', NULL, NULL, 'MAO_4806', NULL, 'ACTIVE',
    'maoetcherla@gmail.com', 'MAO_4806', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '244864b7-c6e8-4500-b757-a7c90fc42495', 'Yerra Sarada', '8331056235', NULL, 'maosigadam@gmail.com', NULL, NULL, 'MAO_4797', NULL, 'ACTIVE',
    'maosigadam@gmail.com', 'MAO_4797', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bb732440-3f55-4adc-9dc5-8c24e28605eb', 'DUMPALA PADMAVATHI', '8331056229', NULL, 'maogara1@gmail.com', NULL, NULL, 'MAO_4801', NULL, 'ACTIVE',
    'maogara1@gmail.com', 'MAO_4801', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'dc301929-dba9-460a-afea-8a43b8da83cb', 'Bammidi Sandhya', '8331056246', NULL, 'maohiramandalam@gmail.com', NULL, NULL, 'MAO_4783', NULL, 'ACTIVE',
    'maohiramandalam@gmail.com', 'MAO_4783', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ca4d96ee-0ba9-4ba0-9396-6a1c0e1f2b8f', 'Bhargavi T', '8331056209', NULL, 'maoitchapuram@gmail.com', NULL, NULL, 'MAO_4778', NULL, 'ACTIVE',
    'maoitchapuram@gmail.com', 'MAO_4778', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '56f677e8-efed-40ce-b515-c1054063890c', 'Konkena Suresh', '8331056225', NULL, 'maojalumuru@gmail.com', NULL, NULL, 'MAO_4792', NULL, 'ACTIVE',
    'maojalumuru@gmail.com', 'MAO_4792', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6fbba774-7317-4e33-8a39-d539a5164086', 'Bammidi Dhanujaya', '8331056211', NULL, 'maokanchili1@gmail.com', NULL, NULL, 'MAO_4777', NULL, 'ACTIVE',
    'maokanchili1@gmail.com', 'MAO_4777', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fb0b72e5-b7c6-4027-954f-fb6875284469', 'Sridevi Priya', '8331056210', NULL, 'maokaviti@gmail.com', NULL, NULL, 'MAO_4779', NULL, 'ACTIVE',
    'maokaviti@gmail.com', 'MAO_4779', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '29d9ab63-f985-49ba-a26c-2a8b7defee1c', 'Suvvari Govindarao', '8331056220', NULL, 'maokotabommali@gmail.com', NULL, NULL, 'MAO_4791', NULL, 'ACTIVE',
    'maokotabommali@gmail.com', 'MAO_4791', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '84ccc684-a8e3-4a55-a46a-4549b27447d0', 'SreenivasaRao Narsipuram', '8331056245', NULL, 'maokothuru@gmail.com', NULL, NULL, 'MAO_4772', NULL, 'ACTIVE',
    'maokothuru@gmail.com', 'MAO_4772', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e8fd7d5a-5a28-481c-a784-6e6490b696a7', 'MaheshNaidu Duddu', '8331056236', NULL, 'maolaveru@gmail.com', NULL, NULL, 'MAO_4804', NULL, 'ACTIVE',
    'maolaveru@gmail.com', 'MAO_4804', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cedc96f8-3668-4ca6-b842-bdebae438966', 'Pydi LataSree', '8331056249', NULL, 'maolnpeta@gmail.com', NULL, NULL, 'MAO_4787', NULL, 'ACTIVE',
    'maolnpeta@gmail.com', 'MAO_4787', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '56510ae7-bd26-465e-81df-40c2386b66e2', 'Nagaraju Gojja', '8331056213', NULL, 'maomandasa@gmail.com', NULL, NULL, 'MAO_4776', NULL, 'ACTIVE',
    'maomandasa@gmail.com', 'MAO_4776', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ccc64274-5507-489b-9998-a99e22a7d487', 'SAPPA DANAKARNUDU', '8331056216', NULL, 'maomeliaputti@gmail.com', NULL, NULL, 'MAO_4774', NULL, 'ACTIVE',
    'maomeliaputti@gmail.com', 'MAO_4774', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9b882f17-dd28-4ccf-9a67-fa05e9c7d4f6', 'Peyyala Sreekathvarma', '8331056217', NULL, 'maonandigam@gmail.com', NULL, NULL, 'MAO_4782', NULL, 'ACTIVE',
    'maonandigam@gmail.com', 'MAO_4782', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f63ba461-7135-4821-b44a-bdacddcb41db', 'Kotipatruni Suneeta', '8331056223', NULL, 'maonarasannapeta@gmail.com', NULL, NULL, 'MAO_4799', NULL, 'ACTIVE',
    'maonarasannapeta@gmail.com', 'MAO_4799', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b392bcff-30ef-4000-94fd-353efa4a3a6f', 'killi polarao', '8331056215', NULL, 'maopalasa@gmail.com', NULL, NULL, 'MAO_4775', NULL, 'ACTIVE',
    'maopalasa@gmail.com', 'MAO_4775', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c810e4d5-7425-40c5-8916-bb8c75a9046d', 'Kinjarapu RaviKumar', '8331056221', NULL, 'maopathapatnam@gmail.com', NULL, NULL, 'MAO_4773', NULL, 'ACTIVE',
    'maopathapatnam@gmail.com', 'MAO_4773', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd9bf61c4-0b85-411e-9652-e52d158146da', 'CHIRANJEEVI PAIDI', '8331056224', NULL, 'maopolaki@gmail.com', NULL, NULL, 'MAO_4800', NULL, 'ACTIVE',
    'maopolaki@gmail.com', 'MAO_4800', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '54d85662-3059-4679-84b2-3efa6daeff88', 'Babji Bendi', '8331056233', NULL, 'babjibendiagrico@gmail.com', NULL, NULL, 'MAO_4803', NULL, 'ACTIVE',
    'babjibendiagrico@gmail.com', 'MAO_4803', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd47ab08d-4def-447b-b868-776a2c2291be', 'Vijayabhaskara RaoDuddi', '8331056232', NULL, 'maoranasthalam@gmail.com', NULL, NULL, 'MAO_4805', NULL, 'ACTIVE',
    'maoranasthalam@gmail.com', 'MAO_4805', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0c5a4587-5a2b-4860-af58-cfdffdfd7f82', 'Apparao R', '8331056219', NULL, 'maosanthabommali@gmail.com', NULL, NULL, 'MAO_4790', NULL, 'ACTIVE',
    'maosanthabommali@gmail.com', 'MAO_4790', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7b27e463-541f-43fa-be48-72d55fdff291', 'Kolla ChinaVenkatarao', '8331056227', NULL, 'maosaravakota@gmail.com', NULL, NULL, 'MAO_4788', NULL, 'ACTIVE',
    'maosaravakota@gmail.com', 'MAO_4788', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b4f85134-da00-49d0-a288-fd5466b8a407', 'Boddepalli Padmanabham', '8331056248', NULL, 'maosarubujjili@gmail.com', NULL, NULL, 'MAO_4793', NULL, 'ACTIVE',
    'maosarubujjili@gmail.com', 'MAO_4793', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ea4a8543-59af-4a8c-9eaa-b6ddc0414bc6', 'BORRA NARASIMHAMURT', '8331056212', NULL, 'maosompeta@gmail.com', NULL, NULL, 'MAO_4780', NULL, 'ACTIVE',
    'maosompeta@gmail.com', 'MAO_4780', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9903a45a-e143-4c59-b681-e37620342a4f', 'Miriappalli ushakumari', '8331056228', NULL, 'maosklm@gmail.com', NULL, NULL, 'MAO_4802', NULL, 'ACTIVE',
    'maosklm@gmail.com', 'MAO_4802', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4605dca1-c639-47d3-83d9-ef9c316f335a', 'Gurugubelli Rangarao', '8331056218', NULL, 'maotekkali@gmail.com', NULL, NULL, 'MAO_4789', NULL, 'ACTIVE',
    'maotekkali@gmail.com', 'MAO_4789', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '78fa81d2-d79e-402b-a7d1-fe05e8f7e1d0', 'Peyalla Kiranvani', '8331056214', NULL, 'maov.kothuru@gmail.', NULL, NULL, 'MAO_4781', NULL, 'ACTIVE',
    'maov.kothuru@gmail.', 'MAO_4781', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2958c6f6-84df-4dfc-a616-f669790c153c', 'Pilli Sireesha', '8331057281', NULL, 'maobalayapalli@gmail.com', NULL, NULL, 'MAO_5188', NULL, 'ACTIVE',
    'maobalayapalli@gmail.com', 'MAO_5188', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2a64344f-3cc2-4191-80b4-93d4d5e073bf', 'Bharathi M', '8331057834', NULL, 'maobnkandriga@gmail.com', NULL, NULL, 'MAO_5380', NULL, 'ACTIVE',
    'maobnkandriga@gmail.com', 'MAO_5380', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2dc216f5-9622-410b-ba94-9664e5284d87', 'M DHANALAKSHMI', '8331057825', NULL, 'dlakshmi083@gmail.com', NULL, NULL, 'MAO_5385', NULL, 'ACTIVE',
    'dlakshmi083@gmail.com', 'MAO_5385', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b7d5d796-b135-4d79-83ff-698ecde3dad3', 'VIJAY BHASKAR', '8331057836', NULL, 'vijaycunoor@gmail.com', NULL, NULL, 'MAO_5384', NULL, 'ACTIVE',
    'vijaycunoor@gmail.com', 'MAO_5384', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1f135320-b6df-4c44-a19f-da48f4d9caed', 'Gudur Bhavani', '8331057267', NULL, 'bhavanigudur71@gmail.com', NULL, NULL, 'MAO_5190', NULL, 'ACTIVE',
    'bhavanigudur71@gmail.com', 'MAO_5190', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2767f84d-0112-4301-85b8-e1c90604a7b1', 'Mavalapati Suchendraprasad', '8331057274', NULL, 'maochittamur@gmail.com', NULL, NULL, 'MAO_5193', NULL, 'ACTIVE',
    'maochittamur@gmail.com', 'MAO_5193', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '392addf1-395c-44d2-83ae-c706bd65cdfd', 'Chilamkuri Vijayabharathi', '8331057283', NULL, 'maodakkili@gmail.com', NULL, NULL, 'MAO_5186', NULL, 'ACTIVE',
    'maodakkili@gmail.com', 'MAO_5186', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cd798d6e-5396-4bac-94f7-d958db8e2dde', 'Jyothirmai A', '8331057278', NULL, 'maodvsatram23@gmail.com', NULL, NULL, 'MAO_5196', NULL, 'ACTIVE',
    'maodvsatram23@gmail.com', 'MAO_5196', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '93ce1f0c-bbe4-423c-869d-b4c371a74484', 'Ramesh valapala', '8331057265', NULL, 'rameshvalapala99@gmail.com', NULL, NULL, 'MAO_5184', NULL, 'ACTIVE',
    'rameshvalapala99@gmail.com', 'MAO_5184', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f27ae174-904d-4f2a-98f8-f004face8fde', 'Vanjavaka NiranjanKumar', '8331057276', NULL, 'maokota2012@gmail.com', NULL, NULL, 'MAO_5191', NULL, 'ACTIVE',
    'maokota2012@gmail.com', 'MAO_5191', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3416e8ce-ba91-4b59-9b00-5dfa10a6c052', 'Murali Rodda', '8331057833', NULL, 'Suneetha1704@gmil.com', NULL, NULL, 'MAO_5382', NULL, 'ACTIVE',
    'Suneetha1704@gmil.com', 'MAO_5382', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6b544dfc-12ca-4904-8437-691eaff7251d', 'Subba Rao', '8331057774', NULL, 'avsraoag@gmail.com', NULL, NULL, 'MAO_5403', NULL, 'ACTIVE',
    'avsraoag@gmail.com', 'MAO_5403', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '211f80be-654f-4146-b45a-8f34515e78b6', 'jogi ganesh', '8331057270', NULL, 'maonaidupeta1@gmail.com', NULL, NULL, 'MAO_5194', NULL, 'ACTIVE',
    'maonaidupeta1@gmail.com', 'MAO_5194', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c1f9da00-ac80-4ae7-80d8-09071030307a', 'Sivarathri Shobharani', '8331057820', NULL, 'jagadish.shobha@yahoo.', NULL, NULL, 'MAO_5400', NULL, 'ACTIVE',
    'jagadish.shobha@yahoo.', 'MAO_5400', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3887e66a-655f-4cc1-b2cf-8d7f580da7d0', 'Vijaya lakshmi', '8331057268', NULL, 'vijayalakshmiao71@gmail.com', NULL, NULL, 'MAO_5189', NULL, 'ACTIVE',
    'vijayalakshmiao71@gmail.com', 'MAO_5189', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3bb1e4a4-74b4-4e1a-b947-257a6880eb1f', 'Pamula Pushpavathi', '8331057838', NULL, 'maopushpavathi@gmail.com', NULL, NULL, 'MAO_5396', NULL, 'ACTIVE',
    'maopushpavathi@gmail.com', 'MAO_5396', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0f105632-b49b-470f-a761-30dadf195b55', 'Godavarthi Praveena', '8331057271', NULL, 'maopellakuru@gmail.com', NULL, NULL, 'MAO_5195', NULL, 'ACTIVE',
    'maopellakuru@gmail.com', 'MAO_5195', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ab6ee93d-b6fe-4b05-bfc2-10ccd3fa0cff', 'C SanjeeviReddy', '8331057775', NULL, 'aopichatur@gmail.com', NULL, NULL, 'MAO_5401', NULL, 'ACTIVE',
    'aopichatur@gmail.com', 'MAO_5401', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8c08cf1d-fa0f-45db-8d10-1808f8a5b597', 'S Kodandaiah', '8331057815', NULL, 'maoputtur@gmail.com', NULL, NULL, 'MAO_5407', NULL, 'ACTIVE',
    'maoputtur@gmail.com', 'MAO_5407', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b4966e8b-c349-471d-b69f-e64c06f00307', 'MUDIGALLU SRAVANTHI', '8331057819', NULL, 'sravantiagri@gmail.com', NULL, NULL, 'MAO_5398', NULL, 'ACTIVE',
    'sravantiagri@gmail.com', 'MAO_5398', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fd48e449-eb12-48d7-a0da-cc71739ba15b', 'P sunilkumarreddy', '8331057840', NULL, 'maorenigunta@gmail.com', NULL, NULL, 'MAO_5376', NULL, 'ACTIVE',
    'maorenigunta@gmail.com', 'MAO_5376', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7a4e9954-3188-41a7-afde-92d87c292683', 'Murali Rudraraju', '8331057772', NULL, 'maogdnellore@gmail.com', NULL, NULL, 'MAO_5402', NULL, 'ACTIVE',
    'maogdnellore@gmail.com', 'MAO_5402', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0ef23113-e157-428d-a13a-6132fad0a6c2', 'Sudhakarreddy Gangalapudi', '8331057830', NULL, 'maosrikalahasti@gmail.com', NULL, NULL, 'MAO_5378', NULL, 'ACTIVE',
    'maosrikalahasti@gmail.com', 'MAO_5378', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4b39de1d-ae4f-421f-9f82-1113a716e538', 'Nandimandalam Kavitha', '8331057277', NULL, 'maosullurpeta45@gmail.com', NULL, NULL, 'MAO_5197', NULL, 'ACTIVE',
    'maosullurpeta45@gmail.com', 'MAO_5197', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '627e50a2-6b90-4ae4-b798-d38539e93375', 'G kiran', '8331057279', NULL, 'maotada2017@gmail.com', NULL, NULL, 'MAO_5198', NULL, 'ACTIVE',
    'maotada2017@gmail.com', 'MAO_5198', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4283cfd4-f728-4dba-9052-621e61452a4c', 'SurendraReddy Nagolu', '8331057832', NULL, 'maothottambedu1@gmail.com', NULL, NULL, 'MAO_5379', NULL, 'ACTIVE',
    'maothottambedu1@gmail.com', 'MAO_5379', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '77ab13c7-838f-4816-9fd7-074d35d90952', 'Beri Mamatha', '8331057843', NULL, 'mamathasangana@gmail.com', NULL, NULL, 'MAO_5375', NULL, 'ACTIVE',
    'mamathasangana@gmail.com', 'MAO_5375', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cd1f5d16-f44c-41d5-bbd0-4c0c2cd0a889', 'vijaya kumar', '8331057818', NULL, 'maovpt@gmail.com', NULL, NULL, 'MAO_5399', NULL, 'ACTIVE',
    'maovpt@gmail.com', 'MAO_5399', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6a77b5e8-5bfe-4c3e-8850-fab901ebe027', 'Arnoori Deepa', '8331057275', NULL, 'vakadumao@gmail.com', NULL, NULL, 'MAO_5192', NULL, 'ACTIVE',
    'vakadumao@gmail.com', 'MAO_5192', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'fe5b1cd5-f1a3-4d62-9ce3-e1563f31b889', 'K DWARAKANATH', '8331057773', NULL, 'maovaradaiahpalem@gmail.com', NULL, NULL, 'MAO_5381', NULL, 'ACTIVE',
    'maovaradaiahpalem@gmail.com', 'MAO_5381', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c8dccff2-6f4d-41be-98ea-06aab824bc37', 'Sujatha Pallapu', '8331057280', NULL, 'maovenkatagiri@gmail.com', NULL, NULL, 'MAO_5187', NULL, 'ACTIVE',
    'maovenkatagiri@gmail.com', 'MAO_5187', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '19a55bb7-2518-4960-b376-ed691d354f64', 'Shanumugam k', '8331057831', NULL, 'kadirishanmugam@gamil.com', NULL, NULL, 'MAO_5377', NULL, 'ACTIVE',
    'kadirishanmugam@gamil.com', 'MAO_5377', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '76c7787e-c9ee-4ec6-b25c-a250479d9535', 'GORLAMUDIVEDU KHADARBASHA', '8331057826', NULL, 'khadarbashag@yahoo.com', NULL, NULL, 'MAO_5374', NULL, 'ACTIVE',
    'khadarbashag@yahoo.com', 'MAO_5374', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bf3c339c-460a-4329-a515-deeaa79984c5', 'Chava Sandhyaratnapra', '8331056421', NULL, 'maoanandapuram@gmail.com', NULL, NULL, 'MAO_4863', NULL, 'ACTIVE',
    'maoanandapuram@gmail.com', 'MAO_4863', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6846e210-91b5-4bf8-9765-5ae998220a1b', 'Boddu Sivakomali', '8331056420', NULL, 'maobheemili@gmail.com', NULL, NULL, 'MAO_4865', NULL, 'ACTIVE',
    'maobheemili@gmail.com', 'MAO_4865', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '71d84325-2d9a-4317-bf9f-c7a9918838b4', 'MVS chalam', '8331056422', NULL, 'chalammvsao@gmail.com', NULL, NULL, 'MAO_4864', NULL, 'ACTIVE',
    'chalammvsao@gmail.com', 'MAO_4864', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'b0edd8ab-e627-4544-9bcc-af677ba208f8', 'Talari Prasad', '8331056431', NULL, 'durgaprasadtalari88@gmail.com', NULL, NULL, 'MAO_4862', NULL, 'ACTIVE',
    'durgaprasadtalari88@gmail.com', 'MAO_4862', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '82648641-c49b-4d2e-b461-dea3cf9922c4', 'Sirisha k', '8331056318', NULL, 'maobadangi16@gmail.com', NULL, NULL, 'MAO_4820', NULL, 'ACTIVE',
    'maobadangi16@gmail.com', 'MAO_4820', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd600acfa-0422-4f64-8fd4-7feab4831a91', 'HARIKRISHNA VOMMI', '8331056285', NULL, 'maobhogapuram@gmail.com', NULL, NULL, 'MAO_4840', NULL, 'ACTIVE',
    'maobhogapuram@gmail.com', 'MAO_4840', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd6ea0fe9-66c0-4eb3-b3f5-96066c5aa5db', 'ShyamSundar Majji', '8331056317', NULL, 'shyam.9612@gmail.com', NULL, NULL, 'MAO_4816', NULL, 'ACTIVE',
    'shyam.9612@gmail.com', 'MAO_4816', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3279d664-da92-465c-8d32-d9f59431a6e6', 'Mallikarjun Polumuru', '8331056310', NULL, 'mao.bondapalli@gmail', NULL, NULL, 'MAO_4829', NULL, 'ACTIVE',
    'mao.bondapalli@gmail', 'MAO_4829', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'bbe5b069-5675-43d2-9f3d-bd1ad4ec89d2', 'Raghunadh cheekati', '8331056303', NULL, 'raghu117576@gmail.com', NULL, NULL, 'MAO_4827', NULL, 'ACTIVE',
    'raghu117576@gmail.com', 'MAO_4827', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '96864502-d4fe-4760-865a-3a2622cebd37', 'Maradana Anuradha', '8331056311', NULL, 'maradanaanu@gmail.com', NULL, NULL, 'MAO_4823', NULL, 'ACTIVE',
    'maradanaanu@gmail.com', 'MAO_4823', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0852b9d2-1fc0-429d-8b8d-47d3a71e5920', 'Nirmala Pudi', '8331056286', NULL, 'maodenkada@gmail.com', NULL, NULL, 'MAO_4839', NULL, 'ACTIVE',
    'maodenkada@gmail.com', 'MAO_4839', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '3bb48114-287d-47a8-b709-df529c8ef5ba', 'Dhanalakshmi Chelluri', '8331056308', NULL, 'maogajapathinagaram@gmail.com', NULL, NULL, 'MAO_4825', NULL, 'ACTIVE',
    'maogajapathinagaram@gmail.com', 'MAO_4825', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f4cd7d1b-f99f-437a-9901-d0c64a8d827f', 'Busi ShyamKumar', '8331056288', NULL, 'maogantyada2022@gmail.com', NULL, NULL, 'MAO_4830', NULL, 'ACTIVE',
    'maogantyada2022@gmail.com', 'MAO_4830', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '94003abe-997c-4e2a-90fd-72ecd5dcb8ea', 'Sailaja V', '8331056306', NULL, 'asha.ravipalli@gmail.', NULL, NULL, 'MAO_4826', NULL, 'ACTIVE',
    'asha.ravipalli@gmail.', 'MAO_4826', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '068f4222-80f7-4959-b63a-df5ab03d0e00', 'Ampalam TirupatiRao', '8331056307', NULL, 'tirupatiraoampalam@gmail.com', NULL, NULL, 'MAO_4828', NULL, 'ACTIVE',
    'tirupatiraoampalam@gmail.com', 'MAO_4828', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6562fa30-29e6-447d-b640-3876f5a8b5e8', 'Kirankumar Palateertham', '8331056298', NULL, 'maojami2020@gmail.com', NULL, NULL, 'MAO_4835', NULL, 'ACTIVE',
    'maojami2020@gmail.com', 'MAO_4835', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f2b966be-2033-4cc1-94d0-77206e7708d8', 'madhuri saranya', '8331056290', NULL, 'kothavalasamao@gmail.com', NULL, NULL, 'MAO_4834', NULL, 'ACTIVE',
    'kothavalasamao@gmail.com', 'MAO_4834', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2e04436b-31ba-449b-a74f-0c59a3ac7e19', 'swathi Meruva', '8331056299', NULL, 'agrilkota2020@gmail.com', NULL, NULL, 'MAO_4833', NULL, 'ACTIVE',
    'agrilkota2020@gmail.com', 'MAO_4833', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd97b07fd-7da4-4bc0-b7ef-0c5fbdf45c10', 'Gokula krishna', '8331056312', NULL, 'maomentada16@gmail.com', NULL, NULL, 'MAO_4824', NULL, 'ACTIVE',
    'maomentada16@gmail.com', 'MAO_4824', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f1c33c67-a660-49eb-9a53-42acea85cd27', 'Gompa Sravani', '8331056305', NULL, 'maommdam@gmail.com', NULL, NULL, 'MAO_4822', NULL, 'ACTIVE',
    'maommdam@gmail.com', 'MAO_4822', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '10e873b1-2f7f-4a09-a7cc-776804827464', 'Poornima Mudadla', '8331056304', NULL, 'mudadlapoornima@gmail.com', NULL, NULL, 'MAO_4837', NULL, 'ACTIVE',
    'mudadlapoornima@gmail.com', 'MAO_4837', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '69cee005-87f7-4781-b8e6-f80ede369954', 'Neelima kolli', '8331056284', NULL, 'kneelima4321@gmail.com', NULL, NULL, 'MAO_4838', NULL, 'ACTIVE',
    'kneelima4321@gmail.com', 'MAO_4838', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '04cb60a1-904f-41d0-9865-4186e7bc83d2', 'murali krishna', '8331056238', NULL, 'maoramadalavalasa@gmail.com', NULL, NULL, 'MAO_4786', NULL, 'ACTIVE',
    'maoramadalavalasa@gmail.com', 'MAO_4786', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f1dece49-3e19-4175-82b7-efa85d2f4090', 'RENUKASAI MODALVALASA', '8331056237', NULL, 'maorajam10@gmail.com', NULL, NULL, 'MAO_4796', NULL, 'ACTIVE',
    'maorajam10@gmail.com', 'MAO_4796', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'adfce35f-79e9-4912-9fb9-dd6daea1f7aa', 'VANAPARTHI VENKATAIAH', '8331056315', NULL, 'maorbpuram@gmail.com', NULL, NULL, 'MAO_4819', NULL, 'ACTIVE',
    'maorbpuram@gmail.com', 'MAO_4819', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'af96872d-bcbd-4d71-aa82-d633ba8f7c39', 'Ravindra kanakala', '8331056300', NULL, 'skotamao22@gmail.com', NULL, NULL, 'MAO_4831', NULL, 'ACTIVE',
    'skotamao22@gmail.com', 'MAO_4831', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a8054f90-4a74-4b48-a17e-3a3a400ea5a6', 'Paila Naveen', '8331056239', NULL, 'maosanthakaviti@gmail.com', NULL, NULL, 'MAO_4795', NULL, 'ACTIVE',
    'maosanthakaviti@gmail.com', 'MAO_4795', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '96d9665f-44b7-4ca8-b6bb-5dc63f0ce245', 'SUNIL KUMAR', '8331056321', NULL, 'maoterlam1@gmail.com', NULL, NULL, 'MAO_4821', NULL, 'ACTIVE',
    'maoterlam1@gmail.com', 'MAO_4821', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5fc657c1-f9af-473d-bc0d-e3bf734c6d17', 'Kannababu Tattikota', '8331056240', NULL, 'maovangara@gmail.com', NULL, NULL, 'MAO_4785', NULL, 'ACTIVE',
    'maovangara@gmail.com', 'MAO_4785', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd5001687-b720-4f0c-8c7c-ed46fbbd2a94', 'BYeswantaRao Tirumarthi', '8331056302', NULL, 'vepadamao@gmail.com', NULL, NULL, 'MAO_4832', NULL, 'ACTIVE',
    'vepadamao@gmail.com', 'MAO_4832', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '0afaad55-b57a-41cd-a97f-bf4914b4f265', 'Harshalatha G', '8331056287', NULL, 'umanaidu.mopada@gmail.', NULL, NULL, 'MAO_4836', NULL, 'ACTIVE',
    'umanaidu.mopada@gmail.', 'MAO_4836', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '784a8540-cde6-4cb9-af2d-55aee6089b95', 'BOMMIDI NAGARAJU', '8331056729', NULL, 'maoachanta@gmail.com', NULL, NULL, 'MAO_4981', NULL, 'ACTIVE',
    'maoachanta@gmail.com', 'MAO_4981', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4b2f9a41-3764-456f-9325-1cbc1594aa59', 'MUPPIDI ROSYPUSHPAPRIY', '8331056717', NULL, 'maoakvd@gmail.com', NULL, NULL, 'MAO_4975', NULL, 'ACTIVE',
    'maoakvd@gmail.com', 'MAO_4975', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'add01a13-82fb-48cb-96e9-cfb8dc1c389c', 'Tamma Rajesh', '8331056697', NULL, 'rajesh0545@gmail.com', NULL, NULL, 'MAO_4973', NULL, 'ACTIVE',
    'rajesh0545@gmail.com', 'MAO_4973', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4855afc3-c405-4acf-9036-c3506210421a', 'NIMMALA SRINIVASU', '8331056722', NULL, 'maobhimavaram1976@gmail.com', NULL, NULL, 'MAO_4984', NULL, 'ACTIVE',
    'maobhimavaram1976@gmail.com', 'MAO_4984', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4d75c54b-3de2-4fa4-9c6e-04060c31b354', 'YERRAMSETTI PRASAD', '8331056685', NULL, 'mao.ganapavaram@g', NULL, NULL, 'MAO_4974', NULL, 'ACTIVE',
    'mao.ganapavaram@g', 'MAO_4974', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '30df061e-a11f-4f30-a19b-c610e33e2c8f', 'Raghavendra Yasarapu', '8331056694', NULL, 'maoiragavaram123@gmail.com', NULL, NULL, 'MAO_4979', NULL, 'ACTIVE',
    'maoiragavaram123@gmail.com', 'MAO_4979', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd10b3c67-6a26-4414-82c3-c1919212d2e9', 'MRP Priyanka', '8331056719', NULL, 'maokalla123@gmail.com', NULL, NULL, 'MAO_4985', NULL, 'ACTIVE',
    'maokalla123@gmail.com', 'MAO_4985', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '8d70e235-f0a4-4b9e-9d7b-154500f536ce', 'Abdul Rahim', '8331056727', NULL, 'mao.mogaltur76@gm', NULL, NULL, 'MAO_4986', NULL, 'ACTIVE',
    'mao.mogaltur76@gm', 'MAO_4986', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '830fb73f-52e8-4209-b2a0-47f291c203b7', 'SAMUELJOHNSON MANDA', '8331056725', NULL, 'maonspr@gmail.com', NULL, NULL, 'MAO_4987', NULL, 'ACTIVE',
    'maonspr@gmail.com', 'MAO_4987', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'dec06891-845f-498d-aba8-3b169edcd22f', 'NARAYANA VUTIKONDA', '8331056723', NULL, 'mao.palakoderu@gma', NULL, NULL, 'MAO_4977', NULL, 'ACTIVE',
    'mao.palakoderu@gma', 'MAO_4977', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'debacc1e-7b24-4013-bf12-71a903075eaa', 'RajaSekhar K', '8331056728', NULL, 'maopalakol@gmail.com', NULL, NULL, 'MAO_4988', NULL, 'ACTIVE',
    'maopalakol@gmail.com', 'MAO_4988', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '905e63a8-b5c2-40f1-a3a6-fed1df24dde7', 'KANURI PARTHASARATHY', '8331056687', NULL, 'maopentapadu@gmail.com', NULL, NULL, 'MAO_4969', NULL, 'ACTIVE',
    'maopentapadu@gmail.com', 'MAO_4969', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '6ff213dc-7c77-4445-a628-6479fa392846', 'Spandana Polisetti', '8331056695', NULL, 'maopenugonda@gmail.com', NULL, NULL, 'MAO_4980', NULL, 'ACTIVE',
    'maopenugonda@gmail.com', 'MAO_4980', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a2ee4b45-2e3a-44f1-9959-da1793a0ee47', 'Adabala Jyoshila', '8331056693', NULL, 'mao.penumantra1@g', NULL, NULL, 'MAO_4978', NULL, 'ACTIVE',
    'mao.penumantra1@g', 'MAO_4978', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1c2bab58-4a91-4212-af82-949fafcc6cc6', 'GANGULA SATYANARAYANA', '8331056730', NULL, 'maopoduru123@gmail.com', NULL, NULL, 'MAO_4982', NULL, 'ACTIVE',
    'maopoduru123@gmail.com', 'MAO_4982', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '7d1763ad-d55b-4a8e-a159-ce4400eac3d2', 'Swatantarprasad Rayudu', '8331056684', NULL, 'maotadepalligudem@gmail.com', NULL, NULL, 'MAO_4961', NULL, 'ACTIVE',
    'maotadepalligudem@gmail.com', 'MAO_4961', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9c67a20f-b412-44fb-a487-9926a64def5a', 'Kusuma Kurella', '8331056689', NULL, 'radhika.priyadarshini030', NULL, NULL, 'MAO_4972', NULL, 'ACTIVE',
    'radhika.priyadarshini030', 'MAO_4972', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '19548be6-1435-406e-8560-09e398ae5a57', 'BODDU SANDHYA', '8331056718', NULL, 'undimao@gmail.com', NULL, NULL, 'MAO_4976', NULL, 'ACTIVE',
    'undimao@gmail.com', 'MAO_4976', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4701a548-1659-4d07-818a-7c873ea8e221', 'Bincy Babu', '8331056724', NULL, 'Ananya9j9@gmail.com', NULL, NULL, 'MAO_4983', NULL, 'ACTIVE',
    'Ananya9j9@gmail.com', 'MAO_4983', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '506cafff-884b-4b43-8a97-f6925db5ea7d', 'CHINDULURI DEVI', '8331056726', NULL, 'maoelamanchili@gmail.com', NULL, NULL, 'MAO_4989', NULL, 'ACTIVE',
    'maoelamanchili@gmail.com', 'MAO_4989', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '40284331-36bf-4b8b-b671-df1d613ded87', 'RAMAKRISHNAIAH G', '8331057377', NULL, 'maoatloor@gmail.com', NULL, NULL, 'MAO_5227', NULL, 'ACTIVE',
    'maoatloor@gmail.com', 'MAO_5227', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4dc971ba-d628-40cb-993f-ddb90c70fce5', 'Thondam Kaosika', '8331057382', NULL, 'maobkodur@gmail.com', NULL, NULL, 'MAO_5209', NULL, 'ACTIVE',
    'maobkodur@gmail.com', 'MAO_5209', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'aab27c4c-02ce-448c-87ee-107151041eca', 'Kalluri Chandramohanre', '8331057375', NULL, 'mao.badvel375@gmai', NULL, NULL, 'MAO_5210', NULL, 'ACTIVE',
    'mao.badvel375@gmai', 'MAO_5210', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '33ae9bfa-f9db-41e2-9674-1ade15c157f0', 'Kothapalli Praveen', '8331057384', NULL, 'maobmattam2022@gmail.com', NULL, NULL, 'MAO_5205', NULL, 'ACTIVE',
    'maobmattam2022@gmail.com', 'MAO_5205', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f1ccad7d-51df-46cc-90c6-ac63a3f1e173', 'Navanth Babu', '8331057335', NULL, 'maockpet@gmail.com', NULL, NULL, 'MAO_5234', NULL, 'ACTIVE',
    'maockpet@gmail.com', 'MAO_5234', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'dea0530e-2f12-4c31-8a2f-05464fc201d1', 'E Maggy', '8331057351', NULL, 'mao.chapadu@gmail.', NULL, NULL, 'MAO_5213', NULL, 'ACTIVE',
    'mao.chapadu@gmail.', 'MAO_5213', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ed37d0c0-6075-4f36-8a37-5dd342672716', 'Sridevi kondapu', '8331057318', NULL, 'sridevi_agri@yahoo.com', NULL, NULL, 'MAO_5226', NULL, 'ACTIVE',
    'sridevi_agri@yahoo.com', 'MAO_5226', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9a979fe6-fd6a-4ec9-a1b9-0194da670575', 'Eswar Reddy', '8331057320', NULL, 'maockdinne@gmail.com', NULL, NULL, 'MAO_5231', NULL, 'ACTIVE',
    'maockdinne@gmail.com', 'MAO_5231', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '277c385b-8ce7-4276-a863-b615efe5c45e', 'panyam AmarnathReddy', '8331057350', NULL, 'maoduvvur2000@gmail.com', NULL, NULL, 'MAO_5203', NULL, 'ACTIVE',
    'maoduvvur2000@gmail.com', 'MAO_5203', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '71254c09-0dc0-4b9c-98f4-775f5b5e7a53', 'RamaKrishna G', '8331057378', NULL, 'mao.gopavaram@gma', NULL, NULL, 'MAO_5211', NULL, 'ACTIVE',
    'mao.gopavaram@gma', 'MAO_5211', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '5a86f761-b037-4cdf-ac6e-af0c100dfa81', 'ChandrasekaraReddy Narpala', '8331057344', NULL, 'maojmd@gmail.com', NULL, NULL, 'MAO_5215', NULL, 'ACTIVE',
    'maojmd@gmail.com', 'MAO_5215', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '1f73f4b1-505f-407b-851e-a523d0831d44', 'sureshkumarreddy sv', '8331057317', NULL, 'maokadapa147@gmail.com', NULL, NULL, 'MAO_5230', NULL, 'ACTIVE',
    'maokadapa147@gmail.com', 'MAO_5230', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f93e8107-08b9-4be5-8d1a-6659cfaeddb1', 'Shaik JakeerShareef', '8331057381', NULL, 'jakeershareef4@gmail.com', NULL, NULL, 'MAO_5207', NULL, 'ACTIVE',
    'jakeershareef4@gmail.com', 'MAO_5207', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c39bcd25-f633-4e62-8996-e0595568d6e8', 'Muni saraswati', '8331057322', NULL, 'maokmlp@gmail.com', NULL, NULL, 'MAO_5224', NULL, 'ACTIVE',
    'maokmlp@gmail.com', 'MAO_5224', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'c3c19023-2abd-4311-a26a-5b8c74030dc5', 'madisetty nagarchana', '8331057319', NULL, 'maokhajipeta@gmail.com', NULL, NULL, 'MAO_5212', NULL, 'ACTIVE',
    'maokhajipeta@gmail.com', 'MAO_5212', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd78710ef-e810-41fb-8a47-49a5da0041f6', 'AV RAMANJULUREDD', '8331057355', NULL, 'kondapurammao@gmail.com', NULL, NULL, 'MAO_5199', NULL, 'ACTIVE',
    'kondapurammao@gmail.com', 'MAO_5199', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'e9ba2c14-3866-4807-87f6-ae7fef2dafe9', 'A Ramesh', '8331057360', NULL, 'maolingala1@gmail.com', NULL, NULL, 'MAO_5218', NULL, 'ACTIVE',
    'maolingala1@gmail.com', 'MAO_5218', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '4c896d6d-a184-4e95-864a-1dd459d73fcf', 'MAREDDY VENKATAKRISHN', '8331057354', NULL, 'muddanurmao@gmail.com', NULL, NULL, 'MAO_5216', NULL, 'ACTIVE',
    'muddanurmao@gmail.com', 'MAO_5216', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd9e32d6b-70c9-492d-b3ce-41c2cd6db2e5', 'Pasala Prasanna', '8331057349', NULL, 'maomydukur@gmail.com', NULL, NULL, 'MAO_5204', NULL, 'ACTIVE',
    'maomydukur@gmail.com', 'MAO_5204', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'd3c93074-85b8-4a22-b4a9-eeeaf99b9e1d', 'Susmitha Vankadhara', '8331057347', NULL, 'rajolisusmitha@gmail.com', NULL, NULL, 'MAO_5200', NULL, 'ACTIVE',
    'rajolisusmitha@gmail.com', 'MAO_5200', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '9fbb80be-15b4-4b82-8e38-9f93187799b7', 'p aruna', '8331057346', NULL, 'gorlapeddaobulesu1975@gmail.', NULL, NULL, 'MAO_5201', NULL, 'ACTIVE',
    'gorlapeddaobulesu1975@gmail.', 'MAO_5201', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ae39e5c9-bb5d-4cb2-ad06-2ee915a9ed51', 'Gorla peddaObulesu', '8331057321', NULL, 'gorlapeddaobulesu1975@gmail.', NULL, NULL, 'MAO_5232', NULL, 'ACTIVE',
    'gorlapeddaobulesu1975@gmail.', 'MAO_5232', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '727f7fd3-b5c5-4c56-a4f4-2976e6b91985', 'Varahari Kumar', '8331057380', NULL, 'sambavaishnavi9@gmail.com', NULL, NULL, 'MAO_5208', NULL, 'ACTIVE',
    'sambavaishnavi9@gmail.com', 'MAO_5208', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '01c13330-facf-4c31-a606-e6ecddd6c78e', 'Sivasankarreddy sanivarapu', '8331057343', NULL, 'maopdtr@gmail.com', NULL, NULL, 'MAO_5214', NULL, 'ACTIVE',
    'maopdtr@gmail.com', 'MAO_5214', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'cac675f1-4761-4084-acb0-4f90941fcb15', 'NAGA LAKSHMI', '8331057359', NULL, 'maoplvd@gmail.com', NULL, NULL, 'MAO_5219', NULL, 'ACTIVE',
    'maoplvd@gmail.com', 'MAO_5219', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '601cf55d-8da6-452b-9330-70794b2ca94f', 'S Sivaramakrishna', '8331057352', NULL, 'krishnaagri8@gmail.com', NULL, NULL, 'MAO_5202', NULL, 'ACTIVE',
    'krishnaagri8@gmail.com', 'MAO_5202', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '03592c34-4292-4f3d-bf88-20bd03ff9d48', 'RameshReddy karnati', '8331057376', NULL, 'mao.sidhout@gmail.', NULL, NULL, 'MAO_5229', NULL, 'ACTIVE',
    'mao.sidhout@gmail.', 'MAO_5229', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'ac482d7b-dc6e-4525-8d69-c53c333f631c', 'SivaMohan Reddy', '8331057357', NULL, 'maosimhadripuram@gmail.com', NULL, NULL, 'MAO_5217', NULL, 'ACTIVE',
    'maosimhadripuram@gmail.com', 'MAO_5217', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a72efb75-804c-4cfe-ac27-c18c27bdd1fa', 'GJaya Lakshmi', '8331057385', NULL, 'siddigaripraveen@gmail.com', NULL, NULL, 'MAO_5206', NULL, 'ACTIVE',
    'siddigaripraveen@gmail.com', 'MAO_5206', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'f7cced88-4f11-4abf-aa9c-81e29fa3efd1', 'S MadhusudhanRE', '8331057356', NULL, 'maothondur@gmail.com', NULL, NULL, 'MAO_5221', NULL, 'ACTIVE',
    'maothondur@gmail.com', 'MAO_5221', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '758f74e8-b8d3-4d4e-b9cf-f7f8d74a4e1a', 'D SaiJyothi', '8331057323', NULL, 'maovallur19@gmail.com', NULL, NULL, 'MAO_5225', NULL, 'ACTIVE',
    'maovallur19@gmail.com', 'MAO_5225', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '974f16c3-7aa5-4a78-b91b-fa7928f139c4', 'MP Shyambabu', '8331057325', NULL, 'maovnp2018@gmail.com', NULL, NULL, 'MAO_5222', NULL, 'ACTIVE',
    'maovnp2018@gmail.com', 'MAO_5222', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2892af3f-f894-4bc2-81ea-b9d4caeb0a2b', 'RajendraPrasad K', '8331057363', NULL, 'maovempalli@gmail.com', NULL, NULL, 'MAO_5233', NULL, 'ACTIVE',
    'maovempalli@gmail.com', 'MAO_5233', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '2153c246-9d0b-4d85-9b0a-6a358f1329ab', 'Chennareddy Vaddemani', '8331057362', NULL, 'maovemula@gmail.com', NULL, NULL, 'MAO_5220', NULL, 'ACTIVE',
    'maovemula@gmail.com', 'MAO_5220', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    '574cb4bf-b971-4b51-8dbb-004a2127cc97', 'Gvkiran Kumarreddy', '8331057367', NULL, 'maokirankumarreddy@gmail.com', NULL, NULL, 'MAO_5228', NULL, 'ACTIVE',
    'maokirankumarreddy@gmail.com', 'MAO_5228', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

INSERT INTO staff (
    id, name, mobile_number, gender, email, dob, photo, emp_id, address, status,
    official_email, username, password, role, privileges, login_type,
    is_deleted, created_timestamp, updated_timestamp
) VALUES (
    'a4812178-6aa9-4a27-b8d3-c781d9a6d5f7', 'SrikanthReddy Nareddy', '8331057324', NULL, 'yerraguntlamao@gmail.com', NULL, NULL, 'MAO_5223', NULL, 'ACTIVE',
    'yerraguntlamao@gmail.com', 'MAO_5223', NULL, 'STAFF', ARRAY['LEGACY_WRITE']::"Privilege"[] , 'OTP',
    false, '2025-04-17T11:40:30.767661', '2025-04-17T11:40:30.767661'
);

-- Enable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff FORCE ROW LEVEL SECURITY;