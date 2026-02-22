-- Migration: added_village_level_guntur_jurisdiction 
-- GUNTUR RURAl - ALL DEPARTMENTS
--Guntur East Mandal Villages: 590248, 590240
INSERT INTO jurisdiction 
(id, state_code, district_code, division_code, mandal_code, village_codes, is_deleted, created_timestamp)
VALUES (
    gen_random_uuid(),
    'AP',
    '506',
    '52',
    '6833',
    ARRAY['590248','590240']::text[],
    false,
    now()
);
-- GUNTUR RURAl - ALL DEPARTMENTS
--Guntur West Mandal Villages: 590244, 590238, 590246,590245
INSERT INTO jurisdiction
(id, state_code, district_code, division_code, mandal_code, village_codes, is_deleted, created_timestamp)
VALUES (
    gen_random_uuid(),
    'AP',
    '506',
    '52',
    '5074',
    ARRAY['590244','590238','590246',590239,590245]::text[],
    false,
    now()
);


---------------------------------------------------

-- GUNTUR URBAN -


INSERT INTO jurisdiction 
(id, state_code, district_code, division_code, mandal_code, village_codes, is_deleted, created_timestamp)
VALUES (
    gen_random_uuid(),
    'AP',
    '506',
    '52',
    '6833',
    ARRAY['590247','590241','590243']::text[],
    false,
    now()
);
--'930385','590242',

INSERT INTO jurisdiction
(id, state_code, district_code, division_code, mandal_code, village_codes, is_deleted, created_timestamp)
VALUES (
    gen_random_uuid(),
    'AP',
    '506',
    '52',
    '5074',
    ARRAY['930385','590242','930386','590253']::text[],
    false,
    now()
);
 --Pedakakani
INSERT INTO jurisdiction
(id, state_code, district_code, division_code, mandal_code, village_codes, is_deleted, created_timestamp)
VALUES (
    gen_random_uuid(),
    'AP',
    '506',
    '52',
    '5075',
    ARRAY['590253']::text[],
    false,
    now()
);