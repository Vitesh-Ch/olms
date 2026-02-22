-- Create a policy for the `staff` table for admin and userId
CREATE POLICY staff_policy_for_admin_user_id
ON staff
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'admin'
  AND (
    id = current_setting('app.current_user_id', true)::uuid
  )
);