-- Create a policy for the `applicant` table for system role
DROP POLICY IF EXISTS applicant_system_policy ON public.applicant;

CREATE POLICY applicant_system_policy
ON public.applicant
AS PERMISSIVE
FOR ALL
TO PUBLIC
USING (
    current_setting('app.current_user_role', true) = 'system'
)
WITH CHECK (
    current_setting('app.current_user_role', true) = 'system'
);
