-- update ada privileges
UPDATE staff
SET privileges = ARRAY[
  'SEEDS_LEGACY_UPDATE',
  'PESTICIDES_LEGACY_READ',
  'FERTILIZERS_LEGACY_READ',
  'PESTICIDES_LEGACY_STATE_WRITE',
  'PESTICIDES_LEGACY_DISTRICT_WRITE'
]::"Privilege"[]
WHERE id IN (
  SELECT sd.staff_id
  FROM staff_designation sd
  JOIN designation d ON sd.designation_id = d.id
  WHERE d.designation = 'ADA (R)' AND d.is_deleted = false AND sd.is_deleted = false
);

-- update policy for legacyData select

CREATE POLICY legacy_policy_for_select
ON legacy_data
FOR SELECT
TO PUBLIC
USING (
    (current_setting('app.current_user_role') = 'staff')
    AND (
        (('SEEDS_LEGACY_CREATE' = ANY (current_setting('app.current_user_privileges', true)::text[])) AND (department = 'SEEDS'::"Department"))
        OR (('SEEDS_LEGACY_DELETE' = ANY (current_setting('app.current_user_privileges', true)::text[])) AND (department = 'SEEDS'::"Department"))
        OR (('SEEDS_LEGACY_UPDATE' = ANY (current_setting('app.current_user_privileges', true)::text[])) AND (department = 'SEEDS'::"Department"))
        OR (('PESTICIDES_LEGACY_DISTRICT_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])) AND (department = 'PESTICIDES'::"Department") AND (level = 'DISTRICT'::"Level"))
        OR (('PESTICIDES_LEGACY_STATE_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])) AND (department = 'PESTICIDES'::"Department") AND (level = 'STATE'::"Level"))
        OR (('PESTICIDES_LEGACY_READ' = ANY (current_setting('app.current_user_privileges', true)::text[])) AND (department = 'PESTICIDES'::"Department"))
        OR (('FERTILIZERS_LEGACY_CREATE' = ANY (current_setting('app.current_user_privileges', true)::text[])) AND (department = 'FERTILIZERS'::"Department"))
        OR (('FERTILIZERS_LEGACY_READ' = ANY (current_setting('app.current_user_privileges', true)::text[])) AND (department = 'FERTILIZERS'::"Department"))
        OR ('LEGACY_READ' = ANY (current_setting('app.current_user_privileges', true)::text[]))
    )
    AND EXISTS (
        SELECT 1
        FROM staff_designation sd
        LEFT JOIN jurisdiction j ON sd.jurisdiction_id = j.id
        WHERE sd.staff_id = (current_setting('app.current_user_id', true))::uuid
        AND sd.is_deleted = false
        AND (
            sd.jurisdiction_id IS NULL
            OR (
                (legacy_data.mandal_code IS NULL AND legacy_data.division_code IS NULL AND legacy_data.district_code IS NULL)
                OR (
                    (j.mandal_code IS NOT NULL AND legacy_data.mandal_code = j.mandal_code AND legacy_data.division_code = j.division_code AND legacy_data.district_code = j.district_code)
                    OR (j.mandal_code IS NULL AND j.division_code IS NOT NULL AND legacy_data.division_code = j.division_code AND legacy_data.district_code = j.district_code)
                    OR (j.mandal_code IS NULL AND j.division_code IS NULL AND legacy_data.district_code = j.district_code)
                )
            )
        )
    )
);