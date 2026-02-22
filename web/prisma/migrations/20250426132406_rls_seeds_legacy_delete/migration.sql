-- Create a policy for the `legacy_data` table for system
CREATE POLICY legacy_policy_for_seeds_delete
ON legacy_data
FOR UPDATE
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff'
  AND 'SEEDS_LEGACY_DELETE' = ANY (current_setting('app.current_user_privileges', true)::text[]) AND department = 'SEEDS'
  )