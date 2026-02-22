-- Drop outdated global applicant policy
DROP POLICY IF EXISTS legacy_policy_for_applicant_fertilizers ON public.legacy_data;

-- POLICY: legacy_policy_for_applicant_fertilizers
-- Allows applicants to SELECT/UPDATE fertilizer records if:
-- - The record has no owner (applicant_id IS NULL), OR
-- - The record belongs to them (applicant_id = current_user)

CREATE POLICY legacy_policy_for_applicant_fertilizers
ON public.legacy_data
FOR SELECT
TO public
USING (
  current_setting('app.current_user_role', true) = 'applicant'
  AND department = 'FERTILIZERS'
);

-- drop outdated applicant license  policy
DROP POLICY IF EXISTS license_policy_for_applicant ON public.license;

-- create new applicnat policy
CREATE POLICY license_policy_for_applicant
ON public.license
AS PERMISSIVE
FOR SELECT
TO public
USING (
  (
    -- CASE 1: If department is FERTILIZERS, allow access if user is an applicant
    current_setting('app.current_user_role', true) = 'applicant'
    AND EXISTS (
      SELECT 1
      FROM public.application a
      JOIN public.application_form af ON af.id = a.application_form_id
      WHERE a.existing_license_id = license.id
        AND af.department = 'FERTILIZERS'
    )
  )
  OR (
    -- CASE 2: For other departments, allow only if applicant_id matches
    current_setting('app.current_user_role', true) = 'applicant'
    AND applicant_id = current_setting('app.current_user_id', true)::uuid
  )
);
