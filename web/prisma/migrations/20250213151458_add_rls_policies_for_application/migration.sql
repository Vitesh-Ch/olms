-- Enable Row-Level Security (RLS) on the `applicant` table
ALTER TABLE application ENABLE ROW LEVEL SECURITY;
ALTER TABLE application FORCE ROW LEVEL SECURITY;

-- Create a policy for the `applicantion` table for applicant
CREATE POLICY application_policy_for_applicant
ON application
FOR ALL
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'applicant'
  AND (
    applicant_id = current_setting('app.current_user_id', true)::uuid
  )
);