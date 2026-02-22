-- Disable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff NO FORCE ROW LEVEL SECURITY;
ALTER TABLE staff DISABLE ROW LEVEL SECURITY;

--update current ADA to ADA (R)

update designation set designation = 'ADA (R)' where designation = 'ADA' and department = 'ALL';


--insert new seeds designations

insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Junior Office Assistant (O/o DAO)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Senior Office Assistant (O/o DAO)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Junior Office Assistant (O/o ADA)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'Senior Office Assistant (O/o ADA)');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'ADA');
insert into designation(id, department, designation) values (gen_random_uuid(), 'SEEDS', 'AO Technical');

--insert minsterial staff


INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('cd85b2f7-e066-42c0-8cdd-0e327e185ae5', 'P Bhaskara Rao', '9491807311', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_519');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a6374cdd-8a49-40bc-81c3-455b398787e6',
    'cd85b2f7-e066-42c0-8cdd-0e327e185ae5',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d188e6a0-0340-48aa-b29d-50218b0a1a9e', 'B. Ratnamala', '6305979976', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_743');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1941dff5-0034-4c96-99ce-274d2b6a2c87',
    'd188e6a0-0340-48aa-b29d-50218b0a1a9e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f4591d4e-f654-4d77-8e52-98c328c6a71b', 'N.Neeladri Naidu', '9492546566', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_521');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3d7a82d3-59e4-411b-b40b-9b6ba58a62e6',
    'f4591d4e-f654-4d77-8e52-98c328c6a71b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('bc5c7838-c62e-4f28-abe4-5d63e3f2facd', 'K.Satyannarayana', '9989336953', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_520');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1d629d50-154d-4050-9736-0a215fa30fcd',
    'bc5c7838-c62e-4f28-abe4-5d63e3f2facd',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a6c0881a-4fe1-4db2-8662-4ef97e01f708', 'N.Ravi Kumar', '9705702617', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_744');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'c591267e-fc57-4d84-84dc-9a74b85c64d4',
    'a6c0881a-4fe1-4db2-8662-4ef97e01f708',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('aac20c8e-63d0-4ad2-9f69-48c11e42b9ac', 'P.Kiran Kumar', '7893097168', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_745');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'fcdb0e89-454b-41c8-ac71-2cd317f449d5',
    'aac20c8e-63d0-4ad2-9f69-48c11e42b9ac',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('0096c576-4345-4817-8a6d-878798525c2a', 'Dokuluri Manoj Kumar', '8500501564', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_747');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '327d4797-6949-487f-bfda-f0c8dc29aa7c',
    '0096c576-4345-4817-8a6d-878798525c2a',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('5a0449a6-906a-4c5c-ae77-252f606ce51f', 'K.Hima Bindu', '9989656844', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_746');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'bf63e0ca-fab1-4f8e-bd22-15a5e552d359',
    '5a0449a6-906a-4c5c-ae77-252f606ce51f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('efed4b07-f834-434a-8bde-5a2ed912cd3b', 'Venkateswara Rao', '9177271774', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_505');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a16b3a55-f44f-43ec-a3c1-697e1689f00d',
    'efed4b07-f834-434a-8bde-5a2ed912cd3b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('fdcffd38-8788-46c9-b35c-1761e6da72bd', 'K. Vijayaraju', '9398512258', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_523');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'fcf48d9d-fcdd-4113-8c13-55b417b04c9d',
    'fdcffd38-8788-46c9-b35c-1761e6da72bd',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('db8e1986-3172-44f1-bb67-68a80d5af42d', 'Nandula Srikrishna', '9014372291', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_748');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'c8db10e2-caac-491d-9b56-5e42ffc8bf12',
    'db8e1986-3172-44f1-bb67-68a80d5af42d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('666b4a8d-6a96-49db-b843-98813a84efd5', 'G. Chennakesava Rao', '8341844233', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_510');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '4c365abe-6baa-42d1-af24-2a4d0dca957f',
    '666b4a8d-6a96-49db-b843-98813a84efd5',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('463826ea-5629-4abb-950c-e5592d96b06e', 'Y.Renuka', '9542758757', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_749');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '331adf09-4fe9-4177-a040-f078990860e2',
    '463826ea-5629-4abb-950c-e5592d96b06e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b1090377-0882-4eaa-b345-907581b0d776', 'K. P. Chakravarthi', '8247412235', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_506');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '0e3f5ad4-950d-439c-8ead-0de095ab74a9',
    'b1090377-0882-4eaa-b345-907581b0d776',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('83b719c2-b5cd-4583-bc63-ad11a9803744', 'P.Gokul Yadav', '8919802555', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_751');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'f810bd4c-220e-4a6a-8818-9883fbbaeaaf',
    '83b719c2-b5cd-4583-bc63-ad11a9803744',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('59e1510f-1dc6-4a26-ae65-737eef188e64', 'G.Nageswer Rao', '9247283073', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_750');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'efb1960e-ec50-4126-b3ac-901dad16d764',
    '59e1510f-1dc6-4a26-ae65-737eef188e64',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('032dbf3a-2a1c-4520-94c8-c99fc82eae23', 'Dasari Shobarani', '8317549225', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_517');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '00a0607a-d17c-4ac1-87a4-fa4e6ee340d2',
    '032dbf3a-2a1c-4520-94c8-c99fc82eae23',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('e18ce52c-e467-46e1-9297-8b6350895639', 'G.Harirama Prasad', '9032288682', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_515');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '854bdd71-c158-416e-b3c4-9d1e2cad0746',
    'e18ce52c-e467-46e1-9297-8b6350895639',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('61ca640c-fdaf-4d1f-853d-cd0aae2b104d', 'Sure Eswar', '9110709671', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_752');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5096fde0-5a4a-4730-b345-304cdece9731',
    '61ca640c-fdaf-4d1f-853d-cd0aae2b104d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c135bbae-507c-452f-ab40-8f67c7b30180', 'K.Balamuragan', '9441040178', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_503');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a7669cdf-7a1f-4d10-8dce-515eafdbdcb5',
    'c135bbae-507c-452f-ab40-8f67c7b30180',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ec856d25-3ab4-4e62-86f4-c5501c47a2cb', 'K.Hareesh', '8121979850', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_753');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '79073a3d-6dee-4df8-8bac-2fe25b667b9b',
    'ec856d25-3ab4-4e62-86f4-c5501c47a2cb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('25bf1d01-e044-4e03-9abf-59d55b9029c6', 'K.Chandra Sekhar Prasad', '9440768951', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_504');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'e2a82a2d-8065-41c8-8a3c-47c42c2d4ee6',
    '25bf1d01-e044-4e03-9abf-59d55b9029c6',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('9d61a71f-6d98-441f-aaa3-919e7209ae35', 'D. Yahasanulla', '9885824045', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_511');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'f4a39309-a9af-474c-89e2-2482037e70c4',
    '9d61a71f-6d98-441f-aaa3-919e7209ae35',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('038481cc-f1ea-4680-99ea-d1b67bcf74e4', 'P.Mahendra Babu', '9885849297', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_755');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'c65a63a3-95d2-4140-a231-e37a708cdd2a',
    '038481cc-f1ea-4680-99ea-d1b67bcf74e4',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c2ef8890-6ca2-4746-afae-8b1fd0919221', 'M Rajagopal', '9849433928', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_502');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1e690d38-823c-46d5-944a-8f03ae6f3c64',
    'c2ef8890-6ca2-4746-afae-8b1fd0919221',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('4cb87d72-245f-45b6-89a1-3eea9b7ebceb', 'C. Sreenivas Reddy', '8143364261', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_754');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1f7bbc77-ad57-48b1-aa0d-710cacbbcb59',
    '4cb87d72-245f-45b6-89a1-3eea9b7ebceb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o DAO)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);


--insert ministry staff


INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ac7ba2de-df16-4f28-86a9-0ff480b93d12', 'T Kirankumar', '7989073090', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_121');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '840a2321-2b17-4d2d-a91b-bcf8570b348e',
    'ac7ba2de-df16-4f28-86a9-0ff480b93d12',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '121' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('57e9a737-8f72-4e65-9064-c36283d8f6f1', 'N Rajeswararao', '8185817448', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_119');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '56c07d96-e5de-4399-af0c-1ccdf5801af1',
    '57e9a737-8f72-4e65-9064-c36283d8f6f1',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '119' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('db78c305-0ccd-486a-a29f-73b3cbd4dfb9', 'G Ratnakumar', '9550311743', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_123');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '4cea382a-a3bb-47f3-be1e-97185b8c983c',
    'db78c305-0ccd-486a-a29f-73b3cbd4dfb9',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '123' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a277619c-b0f8-4498-b110-e7ed7e48759c', 'G Nagaratnam', '6302224587', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_118');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '75f96af1-5ce6-4946-b0d5-28a417c64d67',
    'a277619c-b0f8-4498-b110-e7ed7e48759c',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '118' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('8527a3eb-7974-43cc-a150-2acbe91948e7', 'B Yerram Naidu', '9398028422', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_122');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd120f7e2-eb95-4e04-990d-e72d77409a87',
    '8527a3eb-7974-43cc-a150-2acbe91948e7',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '122' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('232e238a-e544-4d22-b685-85bde88ffa26', 'S Prasada Rao', '9866862805', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_117');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '86e7ad88-7008-49c8-a70c-dc6fae532226',
    '232e238a-e544-4d22-b685-85bde88ffa26',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '117' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b3f82bbf-2967-4313-b897-b88b2a52ffb5', 'B Pavitra', '9491750814', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_120');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ef7c917a-1ce7-4bc3-8cfc-1076e2fa9f43',
    'b3f82bbf-2967-4313-b897-b88b2a52ffb5',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code = '120' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ba097dce-433e-4001-934e-172252bde99f',
    'd188e6a0-0340-48aa-b29d-50218b0a1a9e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '94' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('5aaf8109-3e86-4bf3-a365-d7ee01da0939', 'K.Anitha', '7093757057', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_94');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd1808e65-6ca6-471b-98bf-1b2de161593e',
    '5aaf8109-3e86-4bf3-a365-d7ee01da0939',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '94' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b206f30f-6503-452b-a27f-8f0ea0a053d3', 'G.Satish', '9553330243', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_95');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3d22bcfe-6dc3-4f16-924c-8dbcf80590dc',
    'b206f30f-6503-452b-a27f-8f0ea0a053d3',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '95' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('85cda13a-d716-46bd-9871-e49b7633a79f', 'T.Sarada', '9491698347', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_93');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '088a9287-0dc5-4adc-bf0c-9e73abd4550c',
    '85cda13a-d716-46bd-9871-e49b7633a79f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '93' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('79733c9d-9f82-4d08-ade4-4520d77bc4fe', 'K.Nagamani', '9398169930', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_92');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '94d683c1-1f68-4e08-b765-fd1b3d3427d1',
    '79733c9d-9f82-4d08-ade4-4520d77bc4fe',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code = '92' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'aec53c36-076e-4891-9980-f8a9079ca283',
    'f4591d4e-f654-4d77-8e52-98c328c6a71b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '139' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f034fb90-b17e-47f7-b013-7845892b2653', 'T Chakravarthy', '9398272463', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_139');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '03e4a77f-7298-43a4-9718-3c675f26b67a',
    'f034fb90-b17e-47f7-b013-7845892b2653',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '139' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('6a4b92c7-ae92-46af-98a0-06cb6d4d06db', 'B Rama Rao', '9492023328', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_134');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '8c65248b-e7d5-45ba-8e96-431c2277c5c3',
    '6a4b92c7-ae92-46af-98a0-06cb6d4d06db',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '134' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('cce5ef3a-a604-4411-af0d-a6e350980ebe', 'B Ashwini', '8985806466', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_137');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5541a221-b339-46fd-a849-f1d37aaa2140',
    'cce5ef3a-a604-4411-af0d-a6e350980ebe',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '137' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d86e237c-c98a-4760-85f6-77798adbdcd7', 'P NAREEN KUMAR', '8297238888', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_136');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'fc7f120e-4e11-466d-a07a-8a91cbafd328',
    'd86e237c-c98a-4760-85f6-77798adbdcd7',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '136' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('be1cfde5-834e-4d78-9014-b03fe178718c', 'M Chandra sekhar', '8885948654', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_138');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '35ae3bd4-4cba-45fa-836b-b697222764d5',
    'be1cfde5-834e-4d78-9014-b03fe178718c',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '138' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c9db31ac-720e-4fc8-9ea6-26152d54f1eb', 'Satya Rao', '9100862941', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_135');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '68e4c9e2-9263-4827-b22e-52485dd38ba7',
    'c9db31ac-720e-4fc8-9ea6-26152d54f1eb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code = '135' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('6c69d8e9-54e0-48a3-af29-c3aa0f3eeee9', 'Samireddy Rahul', '7893526329', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_132');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '6d14ba2d-78f1-401e-97c8-bc27c8133426',
    '6c69d8e9-54e0-48a3-af29-c3aa0f3eeee9',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code = '132' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ab5f697d-f88b-4109-b464-ca14f88f5483', 'P.Kameshwara rao', '9885367664', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_6');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a6ef027d-ea80-4fef-ab8c-401bf44541e3',
    'ab5f697d-f88b-4109-b464-ca14f88f5483',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code = '6' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1d983daf-ff0d-4187-abc1-ccc5a0d53377', 'P. Indu Spandana', '8523098227', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_8');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '895023c8-709d-44d2-ac45-b2943a399272',
    '1d983daf-ff0d-4187-abc1-ccc5a0d53377',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code = '8' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('6944757d-bd6d-49e4-bf9f-e96522457a24', 'M.Srinivas', '9440159176', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_9');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ed38e799-c3b7-4ac1-bf71-f546db3d9ed2',
    '6944757d-bd6d-49e4-bf9f-e96522457a24',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code = '9' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('cda45234-80b2-4e84-a60f-888e9634a21a', 'T.V.Lakshmi Narayana', '9491806544', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_10');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ad6ff613-eb3f-47b2-a961-70ed4d94396a',
    'cda45234-80b2-4e84-a60f-888e9634a21a',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code = '10' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f3ef0be0-1a9c-4b73-9173-b344b5ff14ba', 'Sri K Someshara Rao', '9492141264', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_2');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '319f41b1-440d-48f9-bf71-946df7f8f1dd',
    'f3ef0be0-1a9c-4b73-9173-b344b5ff14ba',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code = '2' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('af865df0-4bff-40b4-880d-58704cafe9e9', 'Sri K.V Ramana', '9177817374', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_3');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1dfe62ff-1032-4fc5-80d9-cdb472a6e5a3',
    'af865df0-4bff-40b4-880d-58704cafe9e9',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code = '3' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('16e1c513-8085-4866-ba42-0767d4713553', 'Sri A Rajesh', '8341308947', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_1');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '0ca2fde9-a459-4773-9ff2-4a24dfe94783',
    '16e1c513-8085-4866-ba42-0767d4713553',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code = '1' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('504b4153-261c-400a-86a4-60185022ff1b', 'Sri K Suresh', '9948275993', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_5');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '7952d18a-ffd8-4eff-acdb-6f751c2d8800',
    '504b4153-261c-400a-86a4-60185022ff1b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code = '5' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '6989f481-c3b0-49e2-b00f-95b25b760305',
    'aac20c8e-63d0-4ad2-9f69-48c11e42b9ac',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code = '4' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('3dda526d-c0cb-45ad-b0f0-8499924a0189', 'P Venkata Ramani', '9133567907', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_37');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'afc5eb7c-390c-4bfd-b5ba-4948ed466cc4',
    '3dda526d-c0cb-45ad-b0f0-8499924a0189',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '37' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c824f78c-6d06-42b2-b04b-d61b57dc4c86', 'M.V.V.Sita Rama Raju', '8985958029', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_35');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '89d76eb3-524e-4863-9081-0a38f2110ffe',
    'c824f78c-6d06-42b2-b04b-d61b57dc4c86',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '35' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1e8abb3f-aa15-432a-998b-ed3dc0dff8f4', 'Gubbala Satyanarayana', '9440158464', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_38');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '0f8b43fd-0cc0-4f8b-bf01-b01291fae15d',
    '1e8abb3f-aa15-432a-998b-ed3dc0dff8f4',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '38' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d69f2673-01bf-4716-9949-e18592fbd076', 'A.Saroja', '8790056111', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_34');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ef25b5dd-4dd6-4c0a-aee6-38d4d4bd95e6',
    'd69f2673-01bf-4716-9949-e18592fbd076',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '34' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c3f41458-e415-4bad-9fb9-14c4de1d8146', 'Kunche Bangaru Lakshmi', '9121158718', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_36');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '9d7a50a5-96ed-45c0-bef8-3eecc3077d86',
    'c3f41458-e415-4bad-9fb9-14c4de1d8146',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '36' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d3a5e0c8-e409-4e95-b6ed-a678f6d573de', 'K Srinivasarao', '8179653796', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_40');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '90ff254d-39dd-45d3-b46d-61375c6c8950',
    'd3a5e0c8-e409-4e95-b6ed-a678f6d573de',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '40' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('02720cc9-9c7e-49e6-914f-77a2e0ca10dd', 'P.V.N.B.Rama Rao', '9550129139', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_39');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'fc402345-3445-417f-b1ff-1facc95e73f1',
    '02720cc9-9c7e-49e6-914f-77a2e0ca10dd',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code = '39' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5988e0e2-39c0-4a83-89f1-5947b503046d',
    '5a0449a6-906a-4c5c-ae77-252f606ce51f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '57' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d279ef46-527f-472d-ac49-a15e23045bed', 'K.Ramya Krishna', '6301742128', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_57');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'be00e102-5eea-4ff3-83c7-67582ae59284',
    'd279ef46-527f-472d-ac49-a15e23045bed',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '57' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('81bb1f06-67b9-46a5-821e-36a14a00e241', 'Y.Hema Nagababu', '9704458769', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_58');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b783f47c-a22b-4567-b357-c8e7d659e768',
    '81bb1f06-67b9-46a5-821e-36a14a00e241',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '58' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f47e53ab-48d8-4201-ad27-b01378308489', 'B.Ganga Bhavani', '9059497257', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_60');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '58a0beef-2feb-475e-8764-ac4bf4256a6a',
    'f47e53ab-48d8-4201-ad27-b01378308489',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '60' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c63cddcc-f268-4a04-8409-03a2302639b6', 'M.Venkata Lakshmi', '9912289622', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_59');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a7977187-ef08-4653-8ef4-9afd274fc330',
    'c63cddcc-f268-4a04-8409-03a2302639b6',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '59' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d96af556-47d6-4c85-811d-f593812080d3', 'K.Raja Ratnam', '9395367094', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_56');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'fb98c58d-0f67-4ef3-8bbe-c358575fcfa0',
    'd96af556-47d6-4c85-811d-f593812080d3',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '56' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('9a6b2b61-497d-44b1-b40b-a5d44515f471', 'P.Mohan Kumar', '8074819123', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_61');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3dbaa1ac-21a3-4777-89d8-c96593bb738b',
    '9a6b2b61-497d-44b1-b40b-a5d44515f471',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code = '61' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('2f845061-b1c9-469a-827c-298080a1583d', 'B.Nageswara Rao', '9701984115', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_44');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'c213dc2d-1014-4afe-b795-6dc4df383bee',
    '2f845061-b1c9-469a-827c-298080a1583d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code = '44' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1700b1c2-bc74-4b81-9db0-8ad7f2b91e43', 'K. Krishna Priya', '9399914007', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_43');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5151109c-4330-4515-a826-bf53b999455d',
    '1700b1c2-bc74-4b81-9db0-8ad7f2b91e43',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code = '43' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('0fc1a4f9-b82d-431a-98ff-ee594cc2fdb9', 'G.Sundara Kumari', '7396577717', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_42');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a367f074-fec5-4cf5-b509-569a4db145d3',
    '0fc1a4f9-b82d-431a-98ff-ee594cc2fdb9',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code = '42' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('7f4fdc01-adb5-498e-9c88-4e9184d1f6b1', 'M.Sandeep Kumar', '9966627966', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_41');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '2c5351d5-12f7-4312-96ac-50457669f37c',
    '7f4fdc01-adb5-498e-9c88-4e9184d1f6b1',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code = '41' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d837e1f7-c622-461d-9a8e-81eb1f88823d', 'P. Syam Babu', '9848511600', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_141');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ca95476d-8329-425a-8846-3d032d0f904b',
    'd837e1f7-c622-461d-9a8e-81eb1f88823d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '141' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('aba49105-b8b9-435d-b0a1-71ad44bd8dc0', 'M. Kiran Babu', '9912860006', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_145');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1f754dc1-cac0-4d4c-95ea-1ed5d35606a6',
    'aba49105-b8b9-435d-b0a1-71ad44bd8dc0',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '145' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c374c763-c103-4139-ba46-dc8308b5be4b', 'K. Lahari', '9490906491', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_146');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '530ae2c8-e452-4e8f-9807-c3111ebcaaa4',
    'c374c763-c103-4139-ba46-dc8308b5be4b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '146' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('0a0bede6-c843-4855-8f5b-b03dcae8ec54', 'M. Mahalakshmayya', '9948994787', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_142');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b9e3c9e8-3c4c-4542-98b7-e0b1d88dec57',
    '0a0bede6-c843-4855-8f5b-b03dcae8ec54',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '142' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('7d70e6bb-54ed-4dea-86da-be30b9a8edf8', 'P. Sai Satyanarayana', '9441248094', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_143');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '7e92cfb8-e74b-477a-8fc1-2d4535d85db2',
    '7d70e6bb-54ed-4dea-86da-be30b9a8edf8',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '143' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d6e8deda-790e-4b08-a071-1e69ed7e51b9', 'T.J.R. Rajeswari', '6301382378', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_144');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '37ab3a89-af44-4c69-a8f8-4d586fe157a4',
    'd6e8deda-790e-4b08-a071-1e69ed7e51b9',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '144' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('0281a959-d432-461f-9678-19cf7919687b', 'P. Kumari', '9963510099', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_140');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '04961d7d-383d-457e-b783-690813c3cb34',
    '0281a959-d432-461f-9678-19cf7919687b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code = '140' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('06df3546-df70-4eeb-8008-5c43152d6063', 'T.Rajyamanasa', '9515929914', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_47');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '79a50388-e221-4902-ad86-edcce579798f',
    '06df3546-df70-4eeb-8008-5c43152d6063',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '47' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('16d5588d-5333-4fc9-a943-8061642bf89f', 'B. V.Rambabu', '8096460997', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_50');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'f816fd00-9923-4d97-9565-102cbadcf65e',
    '16d5588d-5333-4fc9-a943-8061642bf89f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '50' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('9a330c33-9af5-499f-9bb8-49f9ac42a5b5', 'M MasthanRao', '9948138242', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_46');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'cdb87ecc-22ce-4637-8216-5b2dbeaab956',
    '9a330c33-9af5-499f-9bb8-49f9ac42a5b5',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '46' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('5b83bd3b-b85a-4af2-89ba-067a4929cf8d', 'k.Padmavathi', '9493090554', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_48');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '70d87e72-1258-4eb1-b437-06496ca534fb',
    '5b83bd3b-b85a-4af2-89ba-067a4929cf8d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '48' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('274f8bc6-b18c-4cf4-84ef-ae611c5b0f8f', 'MD Jabhikhan', '9866742574', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_49');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'c401ba60-71f3-46eb-aed2-68bd45d7c3dc',
    '274f8bc6-b18c-4cf4-84ef-ae611c5b0f8f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '49' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c653917b-05cf-4527-a768-997f4316fb05', 'K Nageswarao', '9640095855', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_45');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '003cbceb-7041-4968-97f9-70ddd27bcac4',
    'c653917b-05cf-4527-a768-997f4316fb05',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '45' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('68417034-4581-4441-a205-d235d0c33c19', 'M SandyaRani', '7732006363', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_51');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '8e8f8833-b4dd-4096-85bf-9c4721069f5c',
    '68417034-4581-4441-a205-d235d0c33c19',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code = '51' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1c940181-0d01-49d6-83e7-0d321f38caf8', 'P Urmila rani', '9491756656', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_62');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '4306585e-f28c-41b5-bff5-9d0e518bbfad',
    '1c940181-0d01-49d6-83e7-0d321f38caf8',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '62' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('7f9ac848-8836-4434-86d7-5117be9a889f', 'P.Sai Jyothi', '9640033309', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_63');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '23b47642-04bb-4892-babf-b7a04e8700ae',
    '7f9ac848-8836-4434-86d7-5117be9a889f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '63' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('2112b628-544e-4c0d-b5be-325b1d40c88e', 'P.Panduranga Rao', '8499912169', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_68');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'daa7b488-d6b1-4995-9fae-943d4cf3e24f',
    '2112b628-544e-4c0d-b5be-325b1d40c88e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '68' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('dedda400-c658-4183-975e-8561de8d9268', 'M.Valiyabi', '7095498020', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_65');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'cc84e794-df74-48c3-8dcf-2aff28cd1a5f',
    'dedda400-c658-4183-975e-8561de8d9268',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '65' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('bd67ace3-af28-4bd0-a886-c78aee210b41', 'R.Murali', '9642355444', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_67');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ecd97bc6-7cf5-49d9-aab0-8fcd42ab8d52',
    'bd67ace3-af28-4bd0-a886-c78aee210b41',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '67' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1cd49519-c057-4c51-a91a-ddcec371138f', 'T.Vasu Deva Rao', '9490114070', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_66');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '0a4b328f-f3c6-48e0-9fd3-c703774060ff',
    '1cd49519-c057-4c51-a91a-ddcec371138f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '66' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('66320972-2496-472d-b701-5737af12c7ac', 'P.Nalini Kumari', '9494653353', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_64');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5c78ad16-bbb7-4981-b07c-5b195bda9194',
    '66320972-2496-472d-b701-5737af12c7ac',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code = '64' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('0fedb23c-e543-4f4a-8f7f-03069580e940', 'N.V.S. Kanaka Raju', '8688947908', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_80');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '2b545ea9-10bb-4b3c-a376-71dc5082e44d',
    '0fedb23c-e543-4f4a-8f7f-03069580e940',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '80' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('3f007852-8713-4670-9629-277d7f0666d8', 'K.Kalyani', '9704143866', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_82');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '906859bb-c67d-4923-87f7-94d894c90d98',
    '3f007852-8713-4670-9629-277d7f0666d8',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '82' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b2df2e4f-6fda-4852-82ff-16d497552bd6', 'V.Srinivasa Rao', '9948221945', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_81');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '03dd5a40-88fe-4fb8-a420-6d9f67510a84',
    'b2df2e4f-6fda-4852-82ff-16d497552bd6',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '81' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('9e0e7830-4383-4d57-852a-5a10b4b69137', 'A.Sukanya', '6302065352', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_83');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '55eff164-c5f3-4510-a45c-3812017650bd',
    '9e0e7830-4383-4d57-852a-5a10b4b69137',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '83' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b769d41e-a673-42d6-8c5f-c204a1cc1dd3', 'A Vijaya Bharati', '9849396949', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_85');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '12d25a94-6670-4c87-822d-325e967f63e4',
    'b769d41e-a673-42d6-8c5f-c204a1cc1dd3',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '85' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('59505dd0-65a2-4e7b-8f0d-8c3493a17350', 'V.Ramesh', '9885878999', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_84');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '541703f3-1258-462b-8160-4c374aac6589',
    '59505dd0-65a2-4e7b-8f0d-8c3493a17350',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code = '84' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('2f6572e9-25b5-44d9-b1aa-844ebaaf111f', 'D.Anjali', '8790287479', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_52');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '0d43b44a-ee82-4886-b38b-5421f3b9d959',
    '2f6572e9-25b5-44d9-b1aa-844ebaaf111f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code = '52' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('bbaf0896-f385-40a6-93ce-f61642000fc4', 'P.M.Victor Kumar', '9848807689', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_53');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'e32f04d0-aded-47a2-85dd-e5269aa248f5',
    'bbaf0896-f385-40a6-93ce-f61642000fc4',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code = '53' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d8dbd10d-0e68-42a4-a871-f37bff3ffd05', 'T.Padmavathi', '9948234360', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_54');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '08437f7c-0e61-482b-9b61-b2ad888be2ef',
    'd8dbd10d-0e68-42a4-a871-f37bff3ffd05',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code = '54' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('775095f8-0677-4195-b9c1-91b726586bf9', 'K.Mohana chowdary', '9490573588', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_55');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'abd58a6e-eef4-4792-a386-fdde4add6765',
    '775095f8-0677-4195-b9c1-91b726586bf9',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code = '55' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('130f7f12-c1c1-4138-9041-ba93438a9f13', 'Y.Bharathi', '9060656310', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_88');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '81194a8f-d991-4c20-b27c-b7fe4a296d15',
    '130f7f12-c1c1-4138-9041-ba93438a9f13',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '88' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f8a0982c-c4cf-4b86-b3c7-2a74ab7e3a42', 'M.Koteswara Rao', '8790852520', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_90');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '0340ee53-40fe-4e53-be38-312efff3aa4d',
    'f8a0982c-c4cf-4b86-b3c7-2a74ab7e3a42',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '90' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1f8734f8-ee77-4ad5-bc85-4212ee5309da', 'P.Nagaraj', '9885582888', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_86');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '07055c9c-464c-4fa2-9700-fa188f0c9ec4',
    '1f8734f8-ee77-4ad5-bc85-4212ee5309da',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '86' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('eca90688-e8b1-45a7-9e64-86c2cdb9ecd5', 'Y.Peter paul', '9000850165', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_89');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b58913f0-edeb-4683-b604-078b1dc88748',
    'eca90688-e8b1-45a7-9e64-86c2cdb9ecd5',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '89' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('271f6ebf-dc1c-4f7e-bc6d-44b138293932', 'D.V. Sesha Brahmachari', '7386786422', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_87');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '27ee8779-1c0d-48f6-a35c-650eff5d4197',
    '271f6ebf-dc1c-4f7e-bc6d-44b138293932',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '87' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('37a1aaa1-83a9-4556-9a88-d4ad557a1957', 'M.Siva Kumar', '7997516134', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_91');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '9e195e82-6d1b-4904-ab95-a5efd3767a2a',
    '37a1aaa1-83a9-4556-9a88-d4ad557a1957',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code = '91' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('caec5fe2-5ee3-4d30-a4a6-7cb220ebd4b7', 'Smt. B. Asha Jyothi', '7981113288', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_25');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '7c1f8deb-d0e8-4a75-8cb7-a2caee379091',
    'caec5fe2-5ee3-4d30-a4a6-7cb220ebd4b7',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '25' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1894159f-a727-4bb9-be01-058c733de61b', 'K.Srinivasa Rao', '9959128186', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_29');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'da885963-101f-4d03-b57e-7009518bc92f',
    '1894159f-a727-4bb9-be01-058c733de61b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '29' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ea92233d-7879-4aac-8369-61e4d74d958c', 'Sri.G.Sambasivarao', '9849269610', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_24');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '791ab827-4966-42ef-9c4d-ee5bc8d530b3',
    'ea92233d-7879-4aac-8369-61e4d74d958c',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '24' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('662b6438-951d-42e2-9201-33e32d7ce9cf', 'Smt. G.Venkata Ratnam', '9573039696', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_27');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '73dc2bf3-1efc-4cfd-8087-d73a661a171f',
    '662b6438-951d-42e2-9201-33e32d7ce9cf',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '27' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('7c74afc5-5424-4b0c-b620-8e2ca7cbfdb7', 'sri. k. Dayasagar', '9490572936', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_28');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'eeb8a52f-7724-4f39-9241-97ce8c923263',
    '7c74afc5-5424-4b0c-b620-8e2ca7cbfdb7',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '28' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('9af679d9-26d0-4101-a861-e2612511e41f', 'Sri P Nallaiah', '7981579350', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_26');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '49f2632d-b326-4864-9d80-3a7da039bf4c',
    '9af679d9-26d0-4101-a861-e2612511e41f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code = '26' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('6454dd0c-0654-426f-88d2-865b68808cd9', 'Sk.Jaleel', '7993025789', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_101');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'c79306e5-712f-4cc1-89aa-066cda091ae4',
    '6454dd0c-0654-426f-88d2-865b68808cd9',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '101' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('97a202e4-756d-448e-9aa1-b9c4c08a4272', 'K.Sairaman', '9848678447', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_100');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b691548f-3b9b-4a66-bc05-48b210f32cb4',
    '97a202e4-756d-448e-9aa1-b9c4c08a4272',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '100' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('11c7a618-b454-4098-8d50-7748afcee5c6', 'N.venkata sai vyshnavi', '8886999462', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_97');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5745c2b3-cb87-421d-8a2d-4eac9eb53f47',
    '11c7a618-b454-4098-8d50-7748afcee5c6',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '97' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f74be194-6a42-4f69-92a5-a0c4c942dc89', 'K.SrinivasaRao', '7702890443', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_102');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'db01c62f-6bbc-4443-a039-306dd9d1668f',
    'f74be194-6a42-4f69-92a5-a0c4c942dc89',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '102' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('03fac66f-a800-4f4d-bedf-78fcbba7489b', 'B.VenkateswaraRao', '9440111396', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_99');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'f5ed2b99-4034-4fdc-a853-e3df2f4665f0',
    '03fac66f-a800-4f4d-bedf-78fcbba7489b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '99' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b2199a4e-abfc-4f10-9d5d-d3b8d63180c9', 'K.Kristopher', '9505946457', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_98');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3c591265-42b5-4466-80d3-1ccc6f418212',
    'b2199a4e-abfc-4f10-9d5d-d3b8d63180c9',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code = '98' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b86b1457-df84-4177-a1cb-a051f8fa70bd', 'K.SivaKumar', '9966844305', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_109');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '62797999-f5ba-473b-bc47-fd5fbf4385b3',
    'b86b1457-df84-4177-a1cb-a051f8fa70bd',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '109' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('06938d76-c9ea-41ff-a51f-6b530c0d33d8', 'J.MalikarjunaRao', '9493517774', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_108');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a13fa1e5-8b45-4417-b26a-a645d2b8d095',
    '06938d76-c9ea-41ff-a51f-6b530c0d33d8',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '108' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('49687dbd-85d0-43b0-ae68-b266bfe3747b', 'SK.Nizamuddin', '9866713172', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_107');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'f8137a4b-a592-4e20-b263-5f00a633964d',
    '49687dbd-85d0-43b0-ae68-b266bfe3747b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '107' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c4a64120-7e8f-49d7-9d67-df6f03500a53', 'D.Anil Kumar', '9912600208', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_106');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3b5eefc6-8dea-43b0-99ea-43600de468b8',
    'c4a64120-7e8f-49d7-9d67-df6f03500a53',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '106' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('7da852b7-9484-4095-91c5-85ac4ee93325', 'S.A.K.Subbayamma', '9490817182', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_105');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1d24122e-48aa-4618-9ac7-7c39dab5302b',
    '7da852b7-9484-4095-91c5-85ac4ee93325',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '105' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('5dcbbf5e-9fd5-4377-8f38-a44615f2386b', 'P. Sai sunine', '9182838499', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_111');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5e1a1db3-f93f-4555-ba8c-05e23e26250b',
    '5dcbbf5e-9fd5-4377-8f38-a44615f2386b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '111' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('40729963-c07a-4dd6-a989-f39e1f46466b', 'CH.Rushi', '7330867899', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_103');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ab743ed0-02fa-4e6c-90cb-a884aeb59472',
    '40729963-c07a-4dd6-a989-f39e1f46466b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '103' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('73f3dd88-a3ef-4017-b786-b3a9c650f134', 'M.Balaji', '8309335324', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_110');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd9b1203e-db3b-4403-b8e3-1e4a5f92061c',
    '73f3dd88-a3ef-4017-b786-b3a9c650f134',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code = '110' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('3964967c-bccd-4999-8caf-935058336c23', 'C Prabhavathi', '9346845400', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_130');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b0ad9591-271d-425c-98bc-1b38746c891e',
    '3964967c-bccd-4999-8caf-935058336c23',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '130' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1a04c201-74f3-400a-b1ab-4da5e5980b7e', 'C Nagaraju', '7013213170', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_128');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3b3f0843-10f4-41dd-b304-a9d8980dd8fc',
    '1a04c201-74f3-400a-b1ab-4da5e5980b7e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '128' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('e35e0aa0-456f-4c38-a3c0-e6208190611b', 'P Hima Bindu', '8978987262', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_127');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3dd70a16-efe6-499b-be55-f16cb11fd270',
    'e35e0aa0-456f-4c38-a3c0-e6208190611b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '127' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f2b3472b-8cb2-48eb-9917-30458dc4c948', 'TK Rajiv', '9985920081', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_126');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '016d0ead-13e1-49e1-9b1a-e3f485f45542',
    'f2b3472b-8cb2-48eb-9917-30458dc4c948',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '126' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('3f386030-e7bf-4f17-8173-6d2afd08cafb', 'N Anudeep', '7842395992', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_129');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '7c03acee-4b00-47c1-b5ab-b4b34261d620',
    '3f386030-e7bf-4f17-8173-6d2afd08cafb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '129' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('5fa76c3b-bd59-40c9-a88b-3d2814b82cfb', 'P Gopi Krishna', '8639450037', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_125');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '229b0875-35b4-415a-80c7-4dd70761cf91',
    '5fa76c3b-bd59-40c9-a88b-3d2814b82cfb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '125' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('256315fd-3d51-4c41-a210-117b258d03eb', 'M Santharaj', '9441213134', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_124');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b6f8142b-0818-42bf-83e1-10e4f346ccbc',
    '256315fd-3d51-4c41-a210-117b258d03eb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '124' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('8e2da16c-e679-45b0-88b9-57a51ae3d31d', 'Arava Guravaiah', '9963525352', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_131');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '41258b4d-2271-406b-ab30-5fe04bc14f92',
    '8e2da16c-e679-45b0-88b9-57a51ae3d31d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code = '131' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('3f65b16a-ac5b-48ce-9409-0fee05bae0c4', 'V. Natarajan', '9441633161', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_30');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '602d8b89-a669-44a3-bb30-1c3ef24f5d8a',
    '3f65b16a-ac5b-48ce-9409-0fee05bae0c4',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code = '30' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('740bad4e-0a09-4c22-b0f6-58f89b0eebab', 'S.Warish', '9989440317', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_31');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1620d2c3-702e-4e92-a7f7-21de9432b21a',
    '740bad4e-0a09-4c22-b0f6-58f89b0eebab',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code = '31' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('fed0c9ae-b1af-40be-a7d6-ca8be8afd77e', 'N. Damu', '9441393381', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_33');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'af8c3d65-0573-4dfd-b0dc-4e1ca288f0d7',
    'fed0c9ae-b1af-40be-a7d6-ca8be8afd77e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code = '33' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('87dc485f-3833-4151-b0db-60c85475cb72', 'M. Suman Babu', '9618152561', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_32');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '32679c4f-3fd4-4044-b274-49aea0133065',
    '87dc485f-3833-4151-b0db-60c85475cb72',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code = '32' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ed1e56ed-7751-40c1-8444-75b3ed9bcc58', 'S.Dhanalakshmi', '7569796224', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_20');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '945370e1-18f2-4e5e-afac-718cb91de759',
    'ed1e56ed-7751-40c1-8444-75b3ed9bcc58',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code = '20' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('8c79232a-361d-45b0-9b5b-b233e7ca3b9d', 'K.Chandrasekhar Raju', '9951050989', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_23');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5a3ad594-1fe7-489e-8203-8810e7f4c84a',
    '8c79232a-361d-45b0-9b5b-b233e7ca3b9d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code = '23' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('37e286b4-bbeb-4c9d-ac6c-968e1288b668', 'K.Swarnalatha', '8309604608', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_19');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '50660fb5-0439-49df-9b06-b78a630dcc02',
    '37e286b4-bbeb-4c9d-ac6c-968e1288b668',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code = '19' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('48439e42-f569-47f7-846a-1bef01de047f', 'K.Uma Devi', '9441500428', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_21');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '57c61401-8ac2-4750-8469-b399c62efa2f',
    '48439e42-f569-47f7-846a-1bef01de047f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code = '21' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a4fa536c-1dff-40b3-a218-f6bfd2d290a6', 'R.Krishna Murthy', '9030784436', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_17');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '32f96173-d56b-46ea-a596-f17c85848489',
    'a4fa536c-1dff-40b3-a218-f6bfd2d290a6',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code = '17' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a6eb5d0b-cdbe-4d19-ade4-9885e33c3ebf', 'B. Maheswara Reddy,', '9966148666', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_149');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '555a7338-fa18-4d7e-9642-a9f25ce47ef5',
    'a6eb5d0b-cdbe-4d19-ade4-9885e33c3ebf',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code = '149' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('8e1c6463-245e-4ffb-9167-ee68ba63fccb', 'T. Sumarji,', '9030785836', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_150');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '9778250a-d4d4-4fa4-980c-04a7aefa13d0',
    '8e1c6463-245e-4ffb-9167-ee68ba63fccb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code = '150' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a7ceaa9a-57cc-4dea-9fd8-345ac07c3699', 'N. Uma Maheswara Reddy,', '9441637589', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_153');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ebbb3534-ee75-4eff-a993-f33c69aef55a',
    'a7ceaa9a-57cc-4dea-9fd8-345ac07c3699',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code = '153' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('7314ef4c-696f-4931-a317-80dcd2b0aedb', 'M.C. Kasanna', '9491633325', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_71');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'c86716d0-4448-491c-b111-e065a57f26dc',
    '7314ef4c-696f-4931-a317-80dcd2b0aedb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '71' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('436bb224-bea4-4d80-b5a2-a23d6b36bd0d', 'Shaik Yunus Hussain', '7989905027', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_69');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '873d9695-da53-40a0-b1ac-087d821025e7',
    '436bb224-bea4-4d80-b5a2-a23d6b36bd0d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '69' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c6841e96-cbc5-46b2-8338-3d994bb3e5dd', 'K. Bali Reddy', '9985643133', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_73');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5848eccf-c962-4c6b-a2a7-c5a1fa2a1e38',
    'c6841e96-cbc5-46b2-8338-3d994bb3e5dd',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '73' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d2a1867e-7020-44c5-ba40-2c07a50a17c4', 'M. Diwakar', '9948841949', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_72');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'f1179812-8600-4ca3-ba2e-3f72041f1fc1',
    'd2a1867e-7020-44c5-ba40-2c07a50a17c4',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '72' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f6d4c221-32ac-47f3-b2b3-86a688a49a6a', 'R. Manjunatha Goud', '9652319947', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_70');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '6b272130-a29c-4569-ad09-9a6604db5bca',
    'f6d4c221-32ac-47f3-b2b3-86a688a49a6a',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code = '70' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('e84f54a9-a88f-4e53-8215-43bce6314887', 'D. Alekhya', '7702785057', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_74');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '38af18d7-d35e-4af6-82c7-da9c3209972f',
    'e84f54a9-a88f-4e53-8215-43bce6314887',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '74' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('2c80f719-8ef8-4e96-8737-ae224ebfddad', 'A.Siva Reddy', '8341382278', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_75');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '9493f974-8438-4beb-9b23-f119bb12a5f7',
    '2c80f719-8ef8-4e96-8737-ae224ebfddad',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '75' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('819b22da-e779-4528-afac-b9901e96b982', 'G. Amareswar', '9959393601', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_76');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd7eeafcf-ac47-447a-8ab2-72d05b127406',
    '819b22da-e779-4528-afac-b9901e96b982',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '76' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('dda56c6b-cb75-4e96-b1de-6ac9e84cf52e', 'R.Waheeda Banu', '9704374871', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_77');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5bfaca04-53a3-481a-9682-803527868f74',
    'dda56c6b-cb75-4e96-b1de-6ac9e84cf52e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '77' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b1c45454-2dae-46bb-87ba-4a04f6569668', 'A. Subhashini', '9490727285', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_78');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'afc7e49c-bed6-4ccc-b6bf-cbef6f5aa26f',
    'b1c45454-2dae-46bb-87ba-4a04f6569668',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '78' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ddf18bb3-1af9-40c7-be29-bfe4985ccc07', 'P.Naga Raju', '8886055459', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_79');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '2b4ff8d8-b0fb-4967-ba11-6381c02a1cd9',
    'ddf18bb3-1af9-40c7-be29-bfe4985ccc07',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code = '79' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('0939cb58-16cb-47ad-b0a6-035e6c45fc08', 'G. Narasimhulu', '9849119683', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_11');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd4997576-bd0e-4c6f-bf98-8abf40980007',
    '0939cb58-16cb-47ad-b0a6-035e6c45fc08',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '11' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('565766e9-17fe-47db-ab14-1ad58a221886', 'P.S. Tejaswini', '9676323016', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_15');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b1d6e77a-60dd-4f57-a34c-2b40418815f4',
    '565766e9-17fe-47db-ab14-1ad58a221886',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '15' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('fc3891e2-1ed9-4d4e-a6ad-abff97b32fdd', 'E. Venkatamma', '7893729599', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_12');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '0abe22cb-a859-4243-9d1d-6f78afb8880d',
    'fc3891e2-1ed9-4d4e-a6ad-abff97b32fdd',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '12' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f5c83e2e-0d28-4dc7-a497-6f0ea0477496', 'H. Anil Kumar', '9000086959', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_16');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a989513f-b398-4a1a-99f1-8469a528894e',
    'f5c83e2e-0d28-4dc7-a497-6f0ea0477496',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '16' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('465e567b-4e57-43cf-b78e-6b6eefd9ef7b', 'H. Adam Khan', '9490517019', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_13');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd0cc672f-efab-4ffe-9915-c3857003d43a',
    '465e567b-4e57-43cf-b78e-6b6eefd9ef7b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '13' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('67c81332-029f-4749-a4b1-10b2e20c5653', 'H. Afshan', '9849279370', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_SOA_14');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '9a7b7d04-b0fb-4925-89ab-63119869b825',
    '67c81332-029f-4749-a4b1-10b2e20c5653',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Senior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code = '14' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a77fc3bb-c89d-4c71-816b-be02ff46564e', 'N.Mahammad gouse khan', '9701117596', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_116');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3a21df7b-1664-4041-bf04-86dc52cc0178',
    'a77fc3bb-c89d-4c71-816b-be02ff46564e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code = '116' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a4494076-16eb-49b6-8461-67056feeed1f', 'B.Hemanth kumar', '9966660282', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_114');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b5a7da27-2375-4f4c-bcd8-902612c4a047',
    'a4494076-16eb-49b6-8461-67056feeed1f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code = '114' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c24cb0b9-c2fa-439d-81ce-60996d506e7d', 'K.Guru Raghavendra', '9490200407', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_112');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd40a1a71-c1f7-4825-8134-1803522c8a3c',
    'c24cb0b9-c2fa-439d-81ce-60996d506e7d',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code = '112' AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('99d6ea7c-d3cd-42cb-854f-2d435fcef1dc', 'N.Shivakumar', '8885784212', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_JOA_115');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '61afed5f-2707-486d-8f58-aa1d1bab3321',
    '99d6ea7c-d3cd-42cb-854f-2d435fcef1dc',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'Junior Office Assistant (O/o ADA)' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code = '115' AND mandal_code IS NULL LIMIT 1)
);


--insert ada district staff


INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('be995c1e-74ee-473a-b320-91a32d8936ca', 'T. Bhavani Sankar', '8331056168', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_519');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5fa52288-2104-4511-a0dd-f16d0a41a8cb',
    'be995c1e-74ee-473a-b320-91a32d8936ca',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('8ec36b01-31dc-4c55-8c75-9a02cf0d8121', 'R Annapoorna', '8331056257', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_521');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '7c15df13-2bf6-40b3-bbf3-ccd139d0f098',
    '8ec36b01-31dc-4c55-8c75-9a02cf0d8121',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('cf44f618-1559-4fd3-a932-dab636550051', 'M.L.Vasantha Kumari', '8331056475', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_744');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'fad19901-42e2-4f8f-b8f6-e03446122870',
    'cf44f618-1559-4fd3-a932-dab636550051',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('9c8de70b-b015-431a-9444-a90699aad08c', 'G.V.Vijay Kumar', '8555017676', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_745');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '968650ca-ec36-4ed4-b4f2-380d2d703676',
    '9c8de70b-b015-431a-9444-a90699aad08c',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a9a636f6-0f16-4f8d-a455-0dceea941aba', 'K Durga Laxmi', '8331056503', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_747');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '008af99a-833d-4aaf-a3a4-665b0354ef86',
    'a9a636f6-0f16-4f8d-a455-0dceea941aba',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('3593ae48-9a60-4c3d-a228-62a2ac3ef9cc', 'N. Manidhar', '8331056862', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_510');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '4196a220-7310-4768-8412-30ec52615e4f',
    '3593ae48-9a60-4c3d-a228-62a2ac3ef9cc',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('076d8fc0-26d7-4005-9343-cdc9c0bdd801', 'ANV Anita Bhanu', '8331056861', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_749');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '3675bbde-980d-43cd-9d70-5acabf05561b',
    '076d8fc0-26d7-4005-9343-cdc9c0bdd801',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b4f6a3fb-26da-4684-86ad-1dea7b751705', 'Ch. Ravikumr', '8331056905', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_751');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'bd5f2a03-1db4-454f-be90-e233cd26173a',
    'b4f6a3fb-26da-4684-86ad-1dea7b751705',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('21b87c63-10d4-416d-aebc-d06c9a761857', 'B.Efraim', '8331057049', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_517');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '641dcbac-a80a-4086-801f-e3e924999018',
    '21b87c63-10d4-416d-aebc-d06c9a761857',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1b9bb685-f3b2-4d75-9b96-87a11a11528e', 'A.Narasoji Rao', '8331057176', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_515');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '51e44782-abe9-47f6-91b5-d1e613b9945f',
    '1b9bb685-f3b2-4d75-9b96-87a11a11528e',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('54a2e060-16d7-4026-ae60-8896ff330eb3', 'G.Dhanunjaya Reddy', '8331057178', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_752');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ee3fc8df-8740-4be4-9d65-fc63d3a590fe',
    '54a2e060-16d7-4026-ae60-8896ff330eb3',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('5b2c4da4-2267-48b3-8a76-2e87621a7882', 'T. Savithri', '8331057732', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_503');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'b88b492d-b036-485c-bf90-2e10e0b8252b',
    '5b2c4da4-2267-48b3-8a76-2e87621a7882',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1b14b29d-b9b3-49d7-bba1-096454b4c1fc', 'K.Suvarnalakshmi', '8331057290', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_753');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '0d04472c-b831-4516-8c7e-fca2fc859a16',
    '1b14b29d-b9b3-49d7-bba1-096454b4c1fc',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('31da8642-08d7-4ac7-8ad4-b5a674ff0887', 'M.MADHAVI', '8331057289', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_504');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '4f46a144-a2ba-409a-8736-deb531774af8',
    '31da8642-08d7-4ac7-8ad4-b5a674ff0887',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('a3d17f7e-7823-4cbe-bc35-78bde1f54730', 'P.Raveendra', '8331057726', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_ADA_754');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'e1e932a6-9e04-4c7a-b519-d71ac3ed0c5e',
    'a3d17f7e-7823-4cbe-bc35-78bde1f54730',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'ADA' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);


--insert AO Technical staff


INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('7d70e7da-81a9-40f1-af50-9afaf09c3f47', 'L.Muralidhar', '8331056174', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_519');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '367bedc8-f431-4820-a5c9-7a8ac2441f62',
    '7d70e7da-81a9-40f1-af50-9afaf09c3f47',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '519' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('aa1fab01-660c-414d-b31d-8fe5a1e3fe66', 'P.P.V.V. Ajay Kumar', '9849133299', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_743');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '4b8f0ccc-159b-4e42-8689-3fcdad22f0f5',
    'aa1fab01-660c-414d-b31d-8fe5a1e3fe66',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '743' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('180c331e-f28d-4153-aaab-c78df8b2cf4c', 'K.Someswari', '8331056278', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_521');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd91c7404-d353-4d54-a262-15abc3136415',
    '180c331e-f28d-4153-aaab-c78df8b2cf4c',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '521' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('0aa29dd3-bc7b-44f6-9839-9d1d459f8180', 'C. Suresh', '8331056477', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_520');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '69554e9e-1b5a-436a-a6d8-7c3da64facdb',
    '0aa29dd3-bc7b-44f6-9839-9d1d459f8180',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '520' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('1762be07-1f0b-4c2b-bfc0-479b93df202b', 'R.Gayatri', '8331056461', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_744');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a866d35c-6365-4b0f-a549-b01d594274d4',
    '1762be07-1f0b-4c2b-bfc0-479b93df202b',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '744' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('c85f66c9-384d-4aa1-a3b5-72efbb2d4438', 'G.Surya Prakash', '8331056468', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_745');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '838c3b67-5db5-42ab-b153-4d5ead42a493',
    'c85f66c9-384d-4aa1-a3b5-72efbb2d4438',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '745' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('3130ea44-1166-4590-939c-d1a31b078e58', 'V.Muralidhar', '8331056507', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_747');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'e21f3ed3-549a-4cc9-a724-33dadc35c63c',
    '3130ea44-1166-4590-939c-d1a31b078e58',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '747' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('64f0bc70-c9c3-4afc-bcd2-018bdb2fb694', 'T. Padmaja Rani', '8331056505', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_746');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '1f894087-e6c0-4334-9710-584bea5f7359',
    '64f0bc70-c9c3-4afc-bcd2-018bdb2fb694',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '746' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('072c8b05-bba7-44da-8875-a385747f6b32', 'Ch. Siva Srinivasu', '8331056573', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_505');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '858b2259-4373-400f-baa1-97438a647575',
    '072c8b05-bba7-44da-8875-a385747f6b32',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '505' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('f6594952-d684-4589-806a-f3563d472feb', 'P.Ramesh Naidu', '8331056665', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_523');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd6e52603-199f-4a62-bee9-99380b147564',
    'f6594952-d684-4589-806a-f3563d472feb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '523' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('b89f7e02-797a-4094-8ab1-87910288ab03', 'Sk. Mohammad Raffi Saheb', '8331056736', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_748');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '2b112270-356d-498a-83f4-5b8abb93b920',
    'b89f7e02-797a-4094-8ab1-87910288ab03',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '748' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('190ee944-c503-4b14-9abf-b59b842b6e9c', 'C.Shantha', '8331056865', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_510');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5314743c-ed80-4777-ad38-f1ff34f28d7f',
    '190ee944-c503-4b14-9abf-b59b842b6e9c',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '510' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('9ba107bf-a6da-427c-8d8d-b3ec0f13a7dd', 'P. Thirumaleswari', '8331056856', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_749');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'cb7534d2-8f92-4cd4-877c-966362d116c2',
    '9ba107bf-a6da-427c-8d8d-b3ec0f13a7dd',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '749' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('650d6a00-9b03-42ae-9f74-10a2eb9ec1eb', 'K.Ramana Kurmar', '8331057038', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_506');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'd5851d57-16ef-4f28-9a79-4efb9ed48c75',
    '650d6a00-9b03-42ae-9f74-10a2eb9ec1eb',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '506' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('94479dae-9253-49a5-9310-311858c2e504', 'P.Aruna Chandra', '8331056907', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_751');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '99ea3760-8ea1-4356-a52f-e65fa6eb042c',
    '94479dae-9253-49a5-9310-311858c2e504',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '751' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('7b871368-280e-435d-a30c-78f7f64d0b58', 'K.Jayasri', '8331056097', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_750');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '94c31956-dc70-42b9-b5c3-588aadfa21cf',
    '7b871368-280e-435d-a30c-78f7f64d0b58',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '750' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d868b395-9055-4b96-a3b7-2ffdb2571291', 'B.Srinivasa Rao Naik', '8331057052', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_517');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '73f245d9-5830-4f36-8843-4d56025bbc93',
    'd868b395-9055-4b96-a3b7-2ffdb2571291',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '517' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('4229dffa-dd25-4403-965d-d6317ddd8241', 'Ch.Manjula', '8331057179', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_515');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '2ba7caa7-e72c-4fe9-91e6-d0ae14002bd5',
    '4229dffa-dd25-4403-965d-d6317ddd8241',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '515' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ff97152e-d176-42bf-98df-341a40046347', 'K.T.Gayatri', '8331057738', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_752');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ecd39f98-0d8c-4dd7-9245-7b7f5d603fb4',
    'ff97152e-d176-42bf-98df-341a40046347',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '752' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('8a91b07d-52da-4790-9e2e-f8ec1fded413', 'G.Sujatha', '8331057741', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_503');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '5565e3d8-572d-4413-86b7-2951e8dd2e8f',
    '8a91b07d-52da-4790-9e2e-f8ec1fded413',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '503' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('fc1c8643-af83-41c1-b4e7-4e9b800551d5', 'Ch. Ramesh Raju', '8331057392', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_753');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'ca9eafd1-7166-4cc8-b2dc-1412827789d6',
    'fc1c8643-af83-41c1-b4e7-4e9b800551d5',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '753' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('84a33159-5361-41f3-81dc-54a0b68821ce', 'S. Govardhan', '8331057300', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_504');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'e027cfe3-9c62-4e7b-b8f4-5fd2805e1562',
    '84a33159-5361-41f3-81dc-54a0b68821ce',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '504' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ae59e197-d795-421e-9252-33755aac6c79', 'B.Naga Raghavendhar', '8331057424', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_511');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'e93c8ef6-1ec5-47e7-b028-b554b6081d9c',
    'ae59e197-d795-421e-9252-33755aac6c79',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '511' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('ab7d2da7-3b2e-452e-b47a-ade65fac7a4f', 'R.Sarada Devi', '8331057538', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_755');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '58b9507b-e1eb-49ba-b9f3-3d0c8b3f7fb5',
    'ab7d2da7-3b2e-452e-b47a-ade65fac7a4f',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '755' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff (id, name, mobile_number, login_type, role, status, emp_id)
VALUES ('d360ce8a-3f5f-47b1-96d6-5cb3db4810b7', 'Ramavath Rakesh Naik', '8331057729', 'OTP', 'STAFF', 'ACTIVE', 'SEEDS_AOT_502');

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    'a42cc25a-e81e-4dad-b75d-8e74027d57e3',
    'd360ce8a-3f5f-47b1-96d6-5cb3db4810b7',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '502' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);

INSERT INTO staff_designation (id, staff_id, designation_id, jurisdiction_id)
VALUES (
    '44fd7597-98ad-491d-9bd7-9cb2f4808358',
    'a3d17f7e-7823-4cbe-bc35-78bde1f54730',
    (SELECT id FROM designation WHERE department = 'SEEDS' AND designation = 'AO Technical' LIMIT 1),
    (SELECT id FROM jurisdiction WHERE district_code = '754' AND division_code IS NULL AND mandal_code IS NULL LIMIT 1)
);