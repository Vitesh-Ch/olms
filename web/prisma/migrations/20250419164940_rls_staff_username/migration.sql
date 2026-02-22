-- Create a policy for the `staff` table for staff_username
CREATE POLICY staff_policy_for_staff_username
ON staff
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff'
  AND (id = current_setting('app.current_user_id', true)::uuid OR
    username = current_setting('app.current_user_username', true)
  )
);