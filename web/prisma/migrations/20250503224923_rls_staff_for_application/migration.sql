-- Create a policy for the `application` table for staff
CREATE POLICY application_policy_for_staff
ON application
FOR ALL
TO PUBLIC
USING (current_setting('app.current_user_role') = 'staff')