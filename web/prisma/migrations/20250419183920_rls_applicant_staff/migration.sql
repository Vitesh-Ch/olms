-- Create a policy for the `applicant` table for legacy admin
CREATE POLICY applicant_policy_for_staff
ON applicant
FOR ALL
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff'
);