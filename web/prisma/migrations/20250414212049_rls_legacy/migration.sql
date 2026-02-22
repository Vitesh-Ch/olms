--add legacy-admin users
INSERT INTO staff (id, name, mobile_number, gender, email, dob, photo, emp_id, address, status, official_email, username, password, role, privileges, login_type, is_deleted, created_timestamp)
VALUES (gen_random_uuid(), 'Seeds Legacy Admin', NULL, 'MALE', 'seeds-legacy@gmail.com', '1985-06-15', '{}'::json, 'EMP002', 'seeds legacy admin address', 'ACTIVE', 'seeds-legacy@org.com', 'seeds-legacy', 'Winter5%', 'ADMIN', ARRAY['SEEDS_LEGACY']::"Privilege"[], 'USERNAME_PASSWORD', FALSE, NOW()),
(gen_random_uuid(), 'Pesticides Legacy Admin', NULL, 'MALE', 'pesticides-legacy@gmail.com', '1985-06-15', '{}'::json, 'EMP003', 'pesticides legacy admin address', 'ACTIVE', 'pesticides-legacy@org.com', 'pesticides-legacy', 'Winter5%', 'ADMIN', ARRAY['PESTICIDES_LEGACY']::"Privilege"[], 'USERNAME_PASSWORD', FALSE, NOW()),
(gen_random_uuid(), 'Fertilizers Legacy Admin', NULL, 'MALE', 'fertilizers-legacy@gmail.com', '1985-06-15', '{}'::json, 'EMP004', 'fertilizers legacy admin address', 'ACTIVE', 'fertilizers-legacy@org.com', 'fertilizers-legacy', 'Winter5%', 'ADMIN', ARRAY['FERTILIZERS_LEGACY']::"Privilege"[], 'USERNAME_PASSWORD', FALSE, NOW());

-- Enable Row-Level Security (RLS) on the `staff` table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff FORCE ROW LEVEL SECURITY;

-- Create a policy for the `staff` table for admin login
CREATE POLICY staff_policy_for_admin_login
ON staff
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'admin'
  AND (
    username = current_setting('app.current_user_username', true)
  )
);

-- Create a policy for the `staff` table for admin
CREATE POLICY staff_policy_for_admin
ON staff
FOR ALL
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'admin'
  AND ('SUPER' = ANY (current_setting('app.current_user_privileges', true)::text[]))
  AND id = current_setting('app.current_user_id', true)::uuid
);

-- Create a policy for the `staff` table for staff
CREATE POLICY staff_policy_for_staff
ON staff
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff'
  AND (id = current_setting('app.current_user_id', true)::uuid OR
    mobile_number = current_setting('app.current_user_mobile_number', true)
  )
);

-- Create a policy for the `application` table for admin and staff
CREATE POLICY applicantion_policy_for_admin_staff
ON application
FOR SELECT
TO PUBLIC
USING (
  EXISTS (
    SELECT 1
    FROM staff
    WHERE staff.id = current_setting('app.current_user_id', true)::uuid
  ) AND (
    (
      current_setting('app.current_user_role') = 'admin' AND
      ('SUPER' = ANY (current_setting('app.current_user_privileges', true)::text[]))
    ) OR
    current_setting('app.current_user_role') = 'staff'
  )
);

-- Create a policy for the `application` table for admin and staff
CREATE POLICY license_policy_for_applicant
ON license
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'applicant' AND
  applicant_id = current_setting('app.current_user_id', true)::uuid
);

-- Create a policy Allow INSERT for system role
CREATE POLICY application_status_insert_for_system
ON application_status
FOR INSERT
TO PUBLIC
WITH CHECK (
  current_setting('app.current_user_role') = 'system'
);

-- Create a policy Allow SELECT for staff role when designation matches
CREATE POLICY application_status_select_for_staff_with_designation
ON application_status
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff' AND
  EXISTS (
    SELECT 1
    FROM staff_designation sd
    WHERE sd.staff_id = current_setting('app.current_user_id', true)::uuid
      AND sd.designation_id = application_status.designation_id
      AND sd.is_deleted = false
  )
);

-- Create a policy Allow UPDATE for staff role when designation matches
CREATE POLICY application_status_update_for_staff_with_designation
ON application_status
FOR UPDATE
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff' AND
  EXISTS (
    SELECT 1
    FROM staff_designation sd
    WHERE sd.staff_id = current_setting('app.current_user_id', true)::uuid
      AND sd.designation_id = application_status.designation_id
      AND sd.is_deleted = false
  )
)
WITH CHECK (
  current_setting('app.current_user_role') = 'staff' AND
  EXISTS (
    SELECT 1
    FROM staff_designation sd
    WHERE sd.staff_id = current_setting('app.current_user_id', true)::uuid
      AND sd.designation_id = application_status.designation_id
      AND sd.is_deleted = false
  )
);

-- Enable Row-Level Security (RLS) on the `legacy_data` table
ALTER TABLE legacy_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_data FORCE ROW LEVEL SECURITY;

-- Create a policy for the `legacy_data` table for admin
CREATE POLICY legacy_policy_for_legacy_admin
ON legacy_data
FOR ALL
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'admin'
  AND (
    ('SEEDS_LEGACY' = ANY (current_setting('app.current_user_privileges', true)::text[]))
    AND department = 'SEEDS'
    OR
    ('PESTICIDES_LEGACY' = ANY (current_setting('app.current_user_privileges', true)::text[]))
    AND department = 'PESTICIDES'
    OR
    ('FERTILIZERS_LEGACY' = ANY (current_setting('app.current_user_privileges', true)::text[]))
    AND department = 'FERTILIZERS'
  )
);

-- Create a policy for the `legacy_data` table for applicant
CREATE POLICY legacy_policy_for_applicant
ON legacy_data
FOR UPDATE
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'applicant'
  AND applicant_id = current_setting('app.current_user_id', true)::uuid
  AND department = 'PESTICIDES'
);

-- Create a policy for the `applicant` table for legacy admin
CREATE POLICY applicant_policy_for_legacy_admin
ON applicant
FOR ALL
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'admin'
  AND (
    'SEEDS_LEGACY' = ANY (current_setting('app.current_user_privileges', true)::text[])
    OR 'PESTICIDES_LEGACY' = ANY (current_setting('app.current_user_privileges', true)::text[])
    OR 'FERTILIZERS_LEGACY' = ANY (current_setting('app.current_user_privileges', true)::text[])
  )
);