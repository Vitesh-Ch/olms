-- Add policy for staff to update their own details
CREATE POLICY staff_policy_for_staff_update_own_details
ON public.staff
FOR UPDATE
TO public
USING (
  current_setting('app.current_user_role', true) = 'staff'
  AND id = current_setting('app.current_user_id', true)::uuid
)
WITH CHECK (
  current_setting('app.current_user_role', true) = 'staff'
  AND id = current_setting('app.current_user_id', true)::uuid
);
