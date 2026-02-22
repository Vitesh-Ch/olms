CREATE UNIQUE INDEX unique_license_number_not_deleted 
ON legacy_data (license_number) 
WHERE department = 'SEEDS' AND is_deleted = false;
