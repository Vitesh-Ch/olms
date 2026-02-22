-- Create a policy for the `license` table for system
CREATE POLICY license_policy_for_system
ON license
FOR SELECT
TO PUBLIC
USING (current_setting('app.current_user_role') = 'system');

-- Create a policy for the `application_status` table for system
CREATE POLICY application_status_policy_for_system
ON application_status
FOR SELECT
TO PUBLIC
USING (current_setting('app.current_user_role') = 'system');