-- Create a policy for the `legacy_data` table for system
CREATE POLICY legacy_policy_for_system
ON staff
FOR ALL
TO PUBLIC
USING (current_setting('app.current_user_role') = 'system')