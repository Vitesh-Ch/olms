-- Create a policy for the `legacy_data` table for system
CREATE POLICY legacy_policy_for_system
ON legacy_data
FOR SELECT
TO PUBLIC
USING (current_setting('app.current_user_role') = 'system')