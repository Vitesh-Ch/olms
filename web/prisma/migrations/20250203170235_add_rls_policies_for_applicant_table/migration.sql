-- Enable Row-Level Security (RLS) on the `applicant` table
ALTER TABLE applicant ENABLE ROW LEVEL SECURITY;
ALTER TABLE applicant FORCE ROW LEVEL SECURITY;

-- Create a policy for the `applicant` table for applicant
CREATE POLICY applicant_policy_for_applicant
ON applicant
FOR ALL
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'applicant'
  AND (
    id = current_setting('app.current_user_id', true)::uuid OR
    mobile_number = current_setting('app.current_user_mobile_number', true)
  )
);