-- Create a policy for the `application` table for system
CREATE POLICY application_policy_for_system
ON application
FOR ALL
TO PUBLIC
USING (current_setting('app.current_user_role') = 'system')