--update categpories in application form
UPDATE application_form 
SET category = 'INSECTICIDE_LICENSE' 
WHERE category = 'PESTICIDE_RETAIL';

UPDATE application_form
SET category = 'COMMERCIAL_PCO_NON_FUMIGATION' 
WHERE category = 'PESTICIDE_HOUSEHOLD';