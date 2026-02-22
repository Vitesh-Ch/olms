
-- Create a policy for the `legacy_data` table for create operations
CREATE POLICY legacy_policy_for_create
ON legacy_data
FOR INSERT
TO PUBLIC
WITH CHECK (
  current_setting('app.current_user_role') = 'staff'
  AND (
    (
      'SEEDS_LEGACY_CREATE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'SEEDS'
    ) OR (
      'PESTICIDES_LEGACY_DISTRICT_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'PESTICIDES'
      AND level = 'DISTRICT'
    ) OR (
      'PESTICIDES_LEGACY_STATE_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'PESTICIDES'
      AND level = 'STATE'
    ) OR (
      'FERTILIZERS_LEGACY_CREATE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'FERTILIZERS'
    )
  )
);


-- Create a policy for the `legacy_data` table for update operations
CREATE POLICY legacy_policy_for_update
ON legacy_data
FOR UPDATE
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff'
  AND (
    (
      'SEEDS_LEGACY_UPDATE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'SEEDS'
    ) OR (
      'PESTICIDES_LEGACY_DISTRICT_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'PESTICIDES'
      AND level = 'DISTRICT'
    ) OR (
      'PESTICIDES_LEGACY_STATE_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'PESTICIDES'
      AND level = 'STATE'
    )
  )
);


-- Create a policy for the `legacy_data` table for delete operations
CREATE POLICY legacy_policy_for_delete
ON legacy_data
FOR DELETE
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff'
  AND (
    (
      'SEEDS_LEGACY_DELETE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'SEEDS'
    ) OR (
      'PESTICIDES_LEGACY_DISTRICT_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'PESTICIDES'
      AND level = 'DISTRICT'
    ) OR (
      'PESTICIDES_LEGACY_STATE_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])
      AND department = 'PESTICIDES'
      AND level = 'STATE'
    )
  )
);

CREATE POLICY legacy_policy_for_get
ON legacy_data
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.current_user_role') = 'staff'
  AND (
    (
      (
        'SEEDS_LEGACY_CREATE' = ANY (current_setting('app.current_user_privileges', true)::text[])
        AND department = 'SEEDS'
      ) OR (
        'SEEDS_LEGACY_DELETE' = ANY (current_setting('app.current_user_privileges', true)::text[])
        AND department = 'SEEDS'
      ) OR (
        'SEEDS_LEGACY_UPDATE' = ANY (current_setting('app.current_user_privileges', true)::text[])
        AND department = 'SEEDS'
      ) OR (
        'PESTICIDES_LEGACY_DISTRICT_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])
        AND department = 'PESTICIDES'
        AND level = 'DISTRICT'
      ) OR (
        'PESTICIDES_LEGACY_STATE_WRITE' = ANY (current_setting('app.current_user_privileges', true)::text[])
        AND department = 'PESTICIDES'
        AND level = 'STATE'
      ) OR (
        'PESTICIDES_LEGACY_READ' = ANY (current_setting('app.current_user_privileges', true)::text[])
        AND department = 'PESTICIDES'
      ) OR (
        'FERTILIZERS_LEGACY_CREATE' = ANY (current_setting('app.current_user_privileges', true)::text[])
        AND department = 'FERTILIZERS'
      ) OR (
        'FERTILIZERS_LEGACY_READ' = ANY (current_setting('app.current_user_privileges', true)::text[])
        AND department = 'FERTILIZERS'
      ) OR (
        'LEGACY_READ' = ANY (current_setting('app.current_user_privileges', true)::text[])
      )
    )

    AND
    (
      EXISTS (
        SELECT 1
        FROM staff_designation sd
        LEFT JOIN jurisdiction j ON sd.jurisdiction_id = j.id
        WHERE sd.staff_id = (current_setting('app.current_user_id', true))::uuid
          AND sd.is_deleted = false
          AND (
            sd.jurisdiction_id IS NULL  -- Full access
            OR (
              (
                j.mandal_code IS NOT NULL AND
                legacy_data.mandal_code = j.mandal_code AND
                legacy_data.division_code = j.division_code AND
                legacy_data.district_code = j.district_code
              )
              OR (
                j.mandal_code IS NULL AND j.division_code IS NOT NULL AND
                legacy_data.division_code = j.division_code AND
                legacy_data.district_code = j.district_code
              )
              OR (
                j.mandal_code IS NULL AND j.division_code IS NULL AND
                legacy_data.district_code = j.district_code
              )
            )
          )
      )
    )
  )
);

