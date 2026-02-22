UPDATE staff_designation sd
SET designation_id = d.id
FROM staff s
JOIN designation d ON d.designation = 'Addl. Director of Agriculture (Pesticides)'
WHERE s.id = sd.staff_id
  AND s.username = 'ADDLDA_PP';
