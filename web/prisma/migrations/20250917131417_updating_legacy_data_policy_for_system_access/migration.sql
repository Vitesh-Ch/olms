-- Drop the old policy first (optional, if you want to keep naming clean)
DROP POLICY IF EXISTS legacy_policy_for_system ON legacy_data;

-- Create a single policy covering ALL operations
CREATE POLICY legacy_policy_for_system
ON legacy_data
AS PERMISSIVE
FOR ALL
TO PUBLIC
USING (current_setting('app.current_user_role') = 'system')
WITH CHECK (current_setting('app.current_user_role') = 'system');
