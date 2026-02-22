-- Update policy for the `license` table for system
DROP POLICY IF EXISTS license_policy_for_system ON license;

CREATE POLICY license_policy_for_system
ON license
FOR ALL
TO PUBLIC
USING (current_setting('app.current_user_role') = 'system')
WITH CHECK (current_setting('app.current_user_role') = 'system');

-- Update policy for the `application_status` table for system
DROP POLICY IF EXISTS application_status_policy_for_system ON application_status;

CREATE POLICY application_status_policy_for_system
ON application_status
FOR ALL
TO PUBLIC
USING (current_setting('app.current_user_role') = 'system')
WITH CHECK (current_setting('app.current_user_role') = 'system');
