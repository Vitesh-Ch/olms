-- Create a policy for the `legacy_data` table for applicant pesticides
CREATE POLICY legacy_policy_for_applicant_pesticides
ON legacy_data
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'applicant'
  AND applicant_id = current_setting('app.current_user_id', true)::uuid
  AND department = 'PESTICIDES'
);
