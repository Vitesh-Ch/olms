-- Insert Grades for 100% Water-soluble Complex Fertilizers
WITH sub AS (
  SELECT id FROM "fertilizers_sub_categories" WHERE name = '100% Water-soluble Complex Fertilizers'
)
INSERT INTO "fertilizers_grades" (
  "id",
  "subCategory_id",
  "name",
  "created_timestamp",
  "is_deleted",
  "updated_timestamp"
)
SELECT 
  gen_random_uuid(),
  id,
  grade_name,
  CURRENT_TIMESTAMP,
  FALSE,
  NULL
FROM sub, (VALUES
  ('Potassium Nitrate | 13:00:45'),
  ('Mono Potassium Phosphate | 0:52:34'),
  ('Potassium Magnesium Sulphate | 22:18:20'),
  ('Mono Ammonium Phasphate:: 12:61:00 | Mono Ammonium Phasphate:: 12:61:00'),
  ('Calcium Nitrate | Calcium Nitrate'),
  ('Urea Phosphate | 17:44:00'),
  ('Potassium Nitrate (Prilled) (13-0-45) (Soil Application) | 13:00:45'),
  ('24-24-0 | 24-24-0'),
  ('Potassium Metaphosphate Dimer | 0-40-40')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for 100% Water Soluble Mixture Fertilizers
WITH sub AS (
  SELECT id FROM "fertilizers_sub_categories" WHERE name = '100% Water Soluble Mixture Fertilizers'
)
INSERT INTO "fertilizers_grades" (
  "id",
  "subCategory_id",
  "name",
  "created_timestamp",
  "is_deleted",
  "updated_timestamp"
)
SELECT 
  gen_random_uuid(),
  id,
  grade_name,
  CURRENT_TIMESTAMP,
  FALSE,
  NULL
FROM sub, (VALUES
  ('N:P:K 19-19-19'),
  ('N:P:K 13-40-13'),
  ('N:P:K 13-05-26'),
  ('N:P:K 16-08-24'),
  ('N:P:K 20-20-20'),
  ('N:P:K 12-00-42'),
  ('N:P:K 11-00-37'),
  ('N:P:K:S 10-08-34-02'),
  ('N:P:K 13-12-26'),
  ('N:P:K 10-05-36'),
  ('N:P:K:S 21-12-16-02'),
  ('N:P:K:S 14-05-32-02'),
  ('N:P:K:S 08-14-31-04'),
  ('N:P:K 12-26-20'),
  ('N:P:K:S 08-14-27-04'),
  ('N:P:K 10-07-35'),
  ('N:P:K:MgO:S 10-28-16-03-02'),
  ('N:P:K:S 12-00-38-02'),
  ('N:P:K 06-12-36'),
  ('N:P:K 12-30-15'),
  ('N:P:K 12-32-14'),
  ('N:P:K 18-18-18'),
  ('N:P:K:Zn:B 12-00-35-01-03'),
  ('N:P:K 16-16-12'),
  ('N:P:K:B 20-20-20-0.02'),
  ('N:P:K:B 13-40-13-0.02'),
  ('N:P:K:Mg:B 15-05-30-2-0.02'),
  ('N:P:K:B 0-37-37-0.02'),
  ('N:P:K:B 30-10-10-0.02'),
  ('N:P:K:B 10-54-10-0.02'),
  ('N:P:K:B 05-15-45-0.02'),
  ('N:P:K:Zn 06-12-36-1'),
  ('N:P:K:Mg:S 8-44-8-3-4.8'),
  ('N:P:K 00-09-46'),
  ('N:P:K 06-27-00'),
  ('N:P:K 06-10-32'),
  ('N:P:K 06-10-42'),
  ('N:P:K 15-05-30'),
  ('N:P:K 07-12-40'),
  ('N:P:K 12-42.5-0'),
  ('N:P:K 00-34.3-25.4'),
  ('N:P:K 00-47-31'),
  ('N:P:K 00-40-40'),
  ('N:P:K 25-16-12'),
  ('N:P:K 28-28-00'),
  ('N:P:K 24-24-00'),
  ('N:P:K 20-20-00'),
  ('N:P:K 15-25-10'),
  ('N:P:K 09-27-18'),
  ('N:P:K 00-44-29'),
  ('N:P:K 16-16-16'),
  ('N:P:K 09-40-09'),
  ('N:P:K 08-05-29'),
  ('N:P:K 00-28-28'),
  ('N:P:K 00-60-20'),
  ('N:P:K 11-36-24'),
  ('N:P:K 08-16-39'),
  ('N:P:K 00-49-32'),
  ('N:P:K:S 15-00-10-19'),
  ('N:P:K 00-16-16'),
  ('N:P:K:Mn:Zn:S 00-15-15-15-2.5-12'),
  ('N:P:K:Zn:Mg:B:S 00-20-13-10-02-0.5-08'),
  ('N:P:K:B:MO 09-00-32-0.9-0.6'),
  ('N:P:K 00-47-47'),
  ('N:P:K 10-09-46'),
  ('N:P:K 05-03-15'),
  ('N:P:K 18-32-00'),
  ('N:P:K 06-54-17'),
  ('N:P:K:S 15-08-35-4.5'),
  ('N:P:K:Mgo 21-11-21-02'),
  ('N:P:K 15-30-15'),
  ('N:P:K:Ca:Mg:B 14-00-16-06-2.5-0.7'),
  ('N:P:K:S 12-19-17-06'),
  ('N:P:K:S 05-39-19-05'),
  ('N:P:K:S 14-14-19-07'),
  ('N:P:K:S 16-24-07-08'),
  ('N:P:K:S 05-09-32-05'),
  ('N:P:K:S 05-11-35-05'),
  ('N:P:K:S 00-05-26-13')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;
