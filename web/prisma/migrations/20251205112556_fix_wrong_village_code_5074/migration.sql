-- Remove mistakenly added village 590253 from Mandal 5074
UPDATE jurisdiction
SET village_codes = array_remove(village_codes, '590253')
WHERE state_code = 'AP'
  AND district_code = '506'
  AND division_code = '52'
  AND mandal_code = '5074'
  AND '590253' = ANY(village_codes);
