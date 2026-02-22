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
  AND (
    applicant_id IS NULL
    OR applicant_id = current_setting('app.current_user_id', true)::uuid
  )
);

-- Drop outdated global applicant policy
DROP POLICY IF EXISTS legacy_policy_for_applicant ON public.legacy_data;

-- Create unified policy for applicants updating pesticide or fertilizer records
CREATE POLICY legacy_policy_for_applicant
    ON public.legacy_data
    AS PERMISSIVE
    FOR UPDATE
    TO public
    USING (
        current_setting('app.current_user_role'::text, true) = 'applicant'::text
        AND (
            -- For pesticides: must be owner
            (
                department = 'PESTICIDES'::"Department"
                AND applicant_id = (current_setting('app.current_user_id'::text, true))::uuid
            )
            OR
            -- For fertilizers: can be owner or unclaimed
            (
                department = 'FERTILIZERS'::"Department"
                AND (
                    applicant_id IS NULL
                    OR applicant_id = (current_setting('app.current_user_id'::text, true))::uuid
                )
            )
        )
    );