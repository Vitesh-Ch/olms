--delete the privious version data
DELETE FROM "fertilizers_categories"; 
DELETE FROM "fertilizers_sub_categories";
DELETE FROM "fertilizers_grades";

-- Insert Categories
INSERT INTO "fertilizers_categories" ("id", "section", "name") VALUES
  (gen_random_uuid(), 'FERTILIZERS', 'ManufacturingFLicense'),
  (gen_random_uuid(), 'FERTILIZERS', 'ManufacturingA2License'),
  (gen_random_uuid(), 'FERTILIZERS', 'ImportedProducts')
ON CONFLICT ("section", "name") DO NOTHING;

-- Insert Subcategories for FLicense
WITH cat AS (
    SELECT id FROM "fertilizers_categories" WHERE name = 'ManufacturingFLicense'
)
INSERT INTO "fertilizers_sub_categories" ("id", "category_id", "name", "state_name")
SELECT gen_random_uuid(), id, sub_name, NULL 
FROM cat, (VALUES  
    ('NPK granulated mixture fertiliser'),
    ('AP mixtures of micronutrients')
) AS v(sub_name)
ON CONFLICT ("category_id", "name", "state_name") DO NOTHING;

-- Insert Subcategories for A2License
WITH cat AS (
    SELECT id FROM "fertilizers_categories" WHERE name = 'ManufacturingA2License'
)
INSERT INTO "fertilizers_sub_categories" ("id", "category_id", "name", "state_name")
SELECT gen_random_uuid(), id, sub_name, NULL 
FROM cat, (VALUES  
    ('100% Water-soluble Complex Fertilizers'),
    ('100% Water Soluble Mixture Fertilizers'),
    ('Beneficial Element Fertilizer'),
    ('Bio Fertilizers'),
    ('Customized Fertilizer'),
    ('Fortified Fertilizers'),
    ('Liquid Fertilizers'),
    ('Non Edible De-oiled Cake Fertilizer'),
    ('Organic Fertilizers'),
    ('Provisional Fertilizers'),
    ('Straight Micro-Nutrients'),
    ('Straight Nitrogenous Fertilizers'),
    ('Straight Phosphorus Fertilizers'),
    ('Straight Potassium Fertilizers'),
    ('Straight Sulphur Fertilizers'),
    ('Nano Fertilizers'),
    ('Humic Acid & Fulvic Acid & their derivatives - Bio Stimulants'),
    ('Sea weed extract - Bio Stimulants'),
    ('Botanical Extract - Bio Stimulants'),
    ('Mixed Formulations of Bio Stimulants'),
    ('Protein Hydrolysates & Amino Acids - Bio Stimulants'),
    ('Cell free Microbial Products- Bio Stimulants'),
    ('Live Microorganisms - Bio Stimulants'),
    ('Bio chemicals- Bio Stimulants')
) AS v(sub_name)
ON CONFLICT ("category_id", "name", "state_name") DO NOTHING;

-- Insert state-specific subcategories for Other State mixtures of micronutrients
WITH cat AS (
    SELECT id FROM "fertilizers_categories" WHERE name = 'ManufacturingFLicense'
)
INSERT INTO "fertilizers_sub_categories" ("id", "category_id", "name", "state_name")
SELECT gen_random_uuid(), id, 'Other State mixtures of micronutrients', state_name
FROM cat, (VALUES  
   ('Assam State Grades'),
    ('Bihar State Grades'),
    ('Chhattisgarh State Grades'),
    ('Delhi State Grades'),
    ('Gujarat State Grades'),
    ('Haryana State Grades'),
    ('Himachal Pradesh State Grades'),
    ('Jharkhand State Grades'),
    ('Karnataka State Grades'),
    ('Madhya Pradesh State Grades'),
    ('Maharashtra State Grades'),
    ('Orissa State Grades'),
    ('Punjab State Grades'),
    ('Rajasthan State Grades'),
    ('Tamil Nadu State Grades'),
    ('Uttar Pradesh State Grades'),
    ('West Bengal State Grades')
) AS v(state_name)
ON CONFLICT ("category_id", "name", "state_name") DO NOTHING;

-- Insert Grades for STRAIGHT_MICRO_NUTRIENTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Straight Micro-Nutrients')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Zinc Sulphate Heptahydrate | 21%'),
  ('Zinc Sulphate Monohydrate | 33%'),
  ('Copper Sulphate | 24%'),
  ('Ferrous Sulphate | 19%'),
  ('Chelated zinc as Zn EDTA | 12%'),
  ('Magnesium Sulphate | Mg::9.5%'),
  ('Di-Sodium Octa Borate Tetra Hydrate | 20%'),
  ('Chelated Iron as Fe EDTA | 12%'),
  ('Manganese Sulphate | Mn:30.5%'),
  ('Boric Acid | B:17%'),
  ('Di Sodium Tetra Borate Penta Hydrate (Granular) | B:14.5%'),
  ('Borax (Sodium Tetraborate) for Soil application | B:10.5%'),
  ('Ammonium Molybdate | Mo:52%'),
  ('Zinc Sulphate Monohydrate (Granular) | Zn:33%'),
  ('Zinc Oxide Suspension Concentrate | Zn 39.5%'),
  ('Anhydrous Borax | B:20.5%'),
  ('Di-Sodium Tetra Borate Penta Hydrate (Free Flowing Crystalline) | 14.50%'),
  ('Concentrated Liquid Calcium | 11%'),
  ('Zinc Polyphosphate | 16%'),
  ('Chelated Zinc as Zn-HEDP | 17%'),
  ('Chelated Iron as Fe-HEDP | 17%'),
  ('Colemanite | B-11%'),
  ('Boron Ethanolamine | B-10%'),
  ('Magnesium Hydroxide and Zinc Phosphate | Mg-24%, Zn-10%'),
  ('Chelated Calcium as Ca-EDTA | Ca:9%'),
  ('Chelated Magnesium as Mg-EDTA | Mg:5%'),
  ('Chelated Manganese as Mn-EDTA | Mn:10%'),
  ('Chelated Copper as Cu-EDTA | Cu:12%')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for BIO_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Bio Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Azotobacter | Azotobacter'),
  ('Rhizobium | Rhizobium'),
  ('Phosphate Solubilising Bacteria (PSB) | Phosphate Solubilising Bacteria (PSB)'),
  ('Mycorrhizal Biofertilizers | Mycorrhizal Biofertilizers'),
  ('Potassium Mobilizing Biofertilizers (KMB) | Potassium Mobilizing Biofertilizers (KMB)'),
  ('Zinc Solubilizing Biofertilizers (ZSB) | Zinc Solubilizing Biofertilizers (ZSB)'),
  ('Acetobacter | Acetobacter'),
  ('Carrier Based Consortia | Rhizobium or Azotobacter or Azospirillum + PSB + KMB'),
  ('Liquid Consortia | Rhizobium or Azotobacter or Azospirillum + PSB + KMB'),
  ('Phosphate Solubilizing Fungal Biofertilizer | Phosphate Solubilizing Fungal Biofertilizer'),
  ('Azospirillum | Azospirillum')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for ORGANIC_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Organic Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('City Compost | City Compost'),
  ('Vermi Compost | Vermi Compost'),
  ('Phoshate Rich Organic Manure (PROM) | Phoshate Rich Organic Manure (PROM)'),
  ('Organic Manure | Organic Manure'),
  ('Bio-enriched Organic Manure | Bio-enriched Organic Manure'),
  ('Bone Meal (Raw) | Bone Meal (Raw)'),
  ('Bone Meal (Steamed) | Bone Meal (Steamed)'),
  ('Potash Derived from Rhodophytes | Potash Derived from Rhodophytes'),
  ('Fermented Organic Manure | Fermented Organic Manure'),
  ('Liquid Fermented Organic Manure | Liquid Fermented Organic Manure')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for NON_EDIBLE_DE_OILED_CAKES
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Non Edible De-oiled Cake Fertilizer')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('CASTOR DE-OILED CAKE | CASTOR DE-OILED CAKE'),
  ('NEEM DE-OILED CAKE | NEEM DE-OILED CAKE'),
  ('Karanj De-oiled Cake | Karanj De-oiled Cake'),
  ('Mahua De-oiled Cake | Mahua De-oiled Cake'),
  ('Jatropha De-oiled Cake | Jatropha De-oiled Cake')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for STRAIGHT_NITROGENOUS_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Straight Nitrogenous Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Ammonium Sulphate | N:20.5%'),
  ('Urea | N:46%'),
  ('Ammonium Chloride | N:25%'),
  ('Calcium Ammonium Nitrate | N:25%'),
  ('Urea super granulated | N:46%'),
  ('Urea Granular | N:46%'),
  ('Urea Ammonium Nitrate (Liquid) | N:32%'),
  ('Neem Coated Urea | N:46%'),
  ('Urea Briquettes | N:46%'),
  ('Sulphur Coated Urea | N:37%'),
  ('Neem Coated Urea (Granular) | N:46%'),
  ('Calcium Cynamide | N:19.5%')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for STRAIGHT_PHOSPHOROUS_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Straight Phosphorus Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Single Super Phosphate (16% P2O5 Powdered) | AP::16%'),
  ('Single Super Phosphate (16% P2O5 Granulated) | AP::16%'),
  ('Triple Super Phosphate | P2O5:46%'),
  ('Rock Phosphate | P2O5:18%'),
  ('Super Phosphoric Acid (70% P2O5 Liquid) | P2O5:70%')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for STRAIGHT_POTASSIUM_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Straight Potassium Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Potassium Chloride (Muriate of Potash) | K2O:60%'),
  ('Potassium Sulphate | K2O:50%'),
  ('Potassium Scheonite | K2O:23%'),
  ('Potassium Chloride (Muriate of Potash) (Granular) | K2O:60%'),
  ('Potassium derived from Molasses | K2O:14.50%'),
  ('Dihydrate poly halite | K2O- 13.5%'),
  ('Potassium Magnesium Sulphate (Granular) | K2O:30%')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for STRAIGHT_SULPHUR_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Straight Sulphur Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Sulphur (Granular) | S:90%'),
  ('Sulphur (Powder) | S:90%'),
  ('Sulphur (Dispersable Granule) | S:90%')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for FORTIFIED_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Fortified Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Boronated NPK Complex 24:24:0 | NPK::24:24:00'),
  ('Zincated Phosphate (Suspension) for seed treatment | TP2O5:14% & Zn:17.5%'),
  ('Boronated Single Super Phosphate (Granular) | P2O5:16%, B:0.2-0.3'),
  ('Boronated NPK Complex 10:26:26 | 10:26:26'),
  ('Zincated NPK Complex 12:32:16 | 12:32:16'),
  ('Boronated Diammonium Phosphate | 18:46:00')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for BENEFICIAL_ELEMENT_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Beneficial Element Fertilizer')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('ORTHO SILICIC ACID(OSA)2.0% WSL | Si(OH)4 - 2.0%'),
  ('Diatomite Silicon | Si(OH)4 - 0.08%'),
  ('Sodium Silicate (Liquid) | SiO2-23.8%'),
  ('Ortho Silicic Acid (18%) Liquid | Si(OH)4 - 18.0%'),
  ('Potassium Nitrate With Iodine | N:P:K::13:00:45:0.1')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for CUSTOMIZED_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Customized Fertilizer')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('NPK | 23:00:12 (For Paddy Top Dressing in East Godavari and West Godavari only)'),
  ('NPK | 27:00:10 (For Paddy Top Dressig in Krishna and Guntur only)'),
  ('N:P2O5:K2O:S:Zn:B | 08:16:21:0:0.5 (For Sugarcane Basal Application in Vizianagaram and Vishakhapatnam only)'),
  ('N:P2O5:K2O:S:Zn | 12:24:0:0:0.5 (For Cotton Basal Application in Guntur and Prakasam only)'),
  ('N:P:K | 24:00:16 (For Cotton Top Dressing in Krishna, Guntur and Prakasam only)')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for PROVISIONAL_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Provisional Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Phosphogypsum | S:13%'),
  ('Urea Phosphate Fortified with Calcium | N:P:Ca::10:50:10'),
  ('Boric Acid Fortified with Mo | B:18%, Mo:0.004')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for LIQUID_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Liquid Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('N:P:K ::8:8:8(Liquid) (for Sugarcane Crop) |N:P:K:: 8:8:8'),
  ('Calcium Di hydrogen Phosphate (Liquid) | P2O5:: 22.0%'),
  ('Chelated Zinc as Zinc-Glycine (liquid) | Zn::6.80%'),
  ('Chelated Calcium as Calcium-Glycine (liquid) | Ca::6.00%'),
  ('Chelated Boron as Boron-Glycine (liquid) | B::5.0%'),
  ('NK 06:00:18 Fortified with Calcium, Magnesium & Boron (Suspension) | N:K:Ca:Mg:B:: 06:18:05:2.0:0.5-0.8'),
  ('NPK 11:11:08 Fortified with Zinc & Boron (Suspension) | N:P:K:Zn:B::11:11:08:0.7-0.5-0.7'),
  ('Calcium Nitrate Fortified with Magnesium (Suspension) | N:Ca:Mg:: 10:15:2'),
  ('Potassium Thiosulphate | K2O ::25%'),
  ('Calcium Thiosulphate | Ca::6.0%'),
  ('Fortified NP(7:21:0) Liquid | N:P:K:Zn::7.0:21.0:0:0.2'),
  ('Fortified Calcium Suspension | Ca:B:Zn:: 21.0:0.1:1.5'),
  ('Zinc Gluconate | Zn::12%'),
  ('Urea Ammonum Sulphate (Liquid) | N:S::18.5:5.2')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for NANO_FERTILIZERS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Nano Fertilizers')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Nano Nitrogen'),
  ('Nano Nitrogen and Phosphorus'),
  ('Nano Phosphorus'),
  ('Nano Zinc'),
  ('Nano Copper')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for HUMIC_ACID_BIO_STIMULANTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Humic Acid & Fulvic Acid & their derivatives - Bio Stimulants')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Humic Acid 5% (Powder)'),
  ('Potassium Humate 49% (Powder)'),
  ('Humates and Fulvates-22% (Liquid)'),
  ('Humates (12.5%) Liquid'),
  ('Humic Acid 51% (Granular)'),
  ('Humic Acid 6% (Liquid)'),
  ('Humic Acid 1.5% (Granules)'),
  ('Humic acid and Fulvic acid 25.05% (Liquid)'),
  ('Humic acid and Fulvic acid 76% (Powder)')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for SEA_WEED_BIO_STIMULANTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Sea weed extract - Bio Stimulants')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Ascophyllum nodosum 15% (Liquid)'),
  ('Sargassum tenerrimum 2% (Granular)'),
  ('Kappaphycus alvarezii 24% (Liquid)'),
  ('Sargassum tenerrimum 10% (Liquid)'),
  ('Ascophyllum nodosum 7% (Liquid)'),
  ('Kappaphycus alvarezii 7.2% (Liquid)'),
  ('Kappaphycus alvarezii 9.5% (Liquid)'),
  ('Kappaphycus alvarezii and Sargassum swartzii in ratio of 1:1 (Liquid)')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for BOTANICAL_BIO_STIMULANTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Botanical Extract - Bio Stimulants')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Adhatoda vassica (Powder)'),
  ('Spirulina 10% (Liquid)'),
  ('Adhatoda vasica extract 2% (Liquid)')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for MIXED_FORMULATIONS_BIO_STIMULANTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Mixed Formulations of Bio Stimulants')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)'),
  ('Mixture of seaweed extract and algal extract (Liquid)'),
  ('Mixture of Seaweed extract; Humic and Fulvic acid, Amino acids and Vitamins (Liquid)'),
  ('Mixture of Antioxidant and Vitamins (Powder)'),
  ('Mixture of Humic acid and Seaweed extract (Liquid)'),
  ('Mixture of Humic acid and Seaweed extract (Powder)'),
  ('Mixture of Humic acid and Seaweed extract (Granules)'),
  ('Mixture of Botanical extract and Seaweed extract (Liquid)')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for PROTEIN_HYDROLYSATES_BIO_STIMULANTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Protein Hydrolysates & Amino Acids - Bio Stimulants')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Protein hydrolysate 62.1% (Animal Source) (Liquid)'),
  ('Protein Hydrolysates 36.04% (Animal Source) (Liquid)'),
  ('Protein Hydrolysates 25% (Plant Source) (Liquid)'),
  ('Vinasse residue (Glutamic acid 18%) (Liquid)'),
  ('Protein hydrolysate 16.9% (Plant Source) (Liquid)'),
  ('Bacterial biomass hydrolysate (Amino acids 2%) (Liquid)'),
  ('Protein hydrolysate 1.5 % (Plant Source) (Granules)'),
  ('Protein hydrolysate 62.5 % (Animal Source) (Liquid)'),
  ('Protein hydrolysate (Amino acids 10 %) (Plant Source) (Liquid)'),
  ('Protein hydrolysate (Amino acids 5 %) (Plant Source) (Powder)'),
  ('Protein hydrolysate (Amino acids 20 %) (Plant Source) (Liquid)'),
  ('Protein hydrolysate 27% (Plant Source) (Powder)')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for CELL_FREE_BIO_STIMULANTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Cell free Microbial Products- Bio Stimulants')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Lipo-chitooligosaccharides from Escherichia coli (Liquid)'),
  ('Lipase from Saccharomyces cerevisiae (Powder)')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for LIVE_MICROORGANISMS_BIO_STIMULANTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Live Microorganisms - Bio Stimulants')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Microbial cell (Methylococcus capsulatus): 1 x 109 cfu/g (Powder)'),
  ('Microbial Consortium 1 x 107 cfu/g')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for BIO_CHEMICALS_BIO_STIMULANTS
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Bio chemicals- Bio Stimulants')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('2- Bromo- (l H)- Indole- 3 Carboxaldehyde 1ppm (Liquid)')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for NPK granulated mixture fertiliser
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'NPK granulated mixture fertiliser')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Grade: 6:18:12 (S) - 6:18:12 (S)'),
  ('Grade: 18:18:09 - 18:18:09'),
  ('Grade: 05:15:15 + 2 (MgO) - 05:15:15 + 2 (MgO)'),
  ('Grade: 22:00:11 - 22:00:11')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for AP mixtures of micronutrients
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'AP mixtures of micronutrients')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('AP Formulation No. 1 (Liquid ) - Fe:Mn:Zn::06:01.5:05'),
  ('AP Formulation No. 1 (Powder ) - Fe:Mn:Zn::06:01.5:05'),
  ('AP Formulation No. 2 (Liquid ) - Fe:Mn:Zn::02:02:06'),
  ('AP Formulation No. 2 (Powder ) - Fe:Mn:Zn::02:02:06'),
  ('AP Formulation No. 3 (Soil Application) - Only Zinc Sulphate Soil Application.'),
  ('AP Formulation No. 4 (Liquid) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02'),
  ('AP Formulation No. 4 (Powder) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02'),
  ('AP Formulation No. 5 (Powder) - Fe:Mn:Zn:B::01:01:05:0.5'),
  ('AP Formulation No. 5 (Liquid) - Fe:Mn:Zn:B::01:01:05:0.5'),
  ('AP Formulation No. 6 (Liquid ) - Fe:Mn:Zn:B::02:02:05:0.5'),
  ('AP Formulation No. 6 (Powder ) - Fe:Mn:Zn:B::02:02:05:0.5'),
  ('AP Formulation No. 7 (Soil Application) - Fe:Mn:Zn::0.5:0.5:06')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Bihar State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Bihar State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Calcareous Soil & South Bihar Plain (Foliar) - Fe:Mn:Zn:Cu:Mo:B::3:0.5:8/5:0.2:0.01:1.5'),
  ('Calcareous Soil & South Bihar Plain (Soil) - Fe:Mn:Zn:Cu:Mo:B::4:0.5:10/5:0.2:0.02:2'),
  ('North Bihar Non Calcareous Recent Alluvium (Foliar) - Fe:Mn:Zn:Cu:Mo:B::0.5:0.2:5/3:0.5:0.02:0.5'),
  ('North Bihar Non Calcareous Recent Alluvium (Soil) - Fe:Mn:Zn:Cu:Mo:B::1:0.2:8/4:1:0.03:1'),
  ('Tal Land & Acidic Soil (Foliar) - Zn:Mo:B::2/1:0.05:1.5'),
  ('Tal Land & Acidic Soil (Soil) - Zn:Mo:B::4/2:0.05:2')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Chhattisgarh State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Chhattisgarh State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Micronutrient Mixture No.1 - Zn:B:Mo::3:1:0.02'),
  ('Micronutrient Mixture No.2 - Zn:Mn:B:Mo::3:0.5:1:0.02'),
  ('Micronutrient Mixture No.3 - Zn:Mn:B:Fe::1:0.5:0.1:1')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Delhi State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Delhi State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('All Crops - Fe:Mn:Zn:Cu:Mo:B::2:2:5:0.5:0.05:0.5')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Gujarat State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Gujarat State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Normal Grade (Foliar) - Fe:Mn:Zn:Cu:B::2:0.5:4:0.3:0.5'),
  ('Fe Deficient (Foliar) - Fe:Mn:Zn:Cu:B::6:1:4:0.3:0.5'),
  ('Zn Deficient (Foliar) - Fe:Mn:Zn:Cu:B::2:0.5:8:0.5:0.5'),
  ('Fe & Zn deficient (Foliar) - Fe:Mn:Zn:Cu:B::4:1:6:0.5:0.5'),
  ('Normal Grade (Soil Application) - Fe:Mn:Zn:Cu:B::2:0.5:5:0.2:0.5')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Haryana State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Haryana State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Foliar Spray Liquid/powder for General Crops - Fe:Mn:Zn:Cu:B::8:0.5:9:0.5:0.25'),
  ('Foliar Spray for Vegetables, fruit plants, Mustard, sunflower, cotton - Fe:Mn:Zn:Cu:B::6:3:7:0.5:1.5')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Himachal Pradesh State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Himachal Pradesh State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Temperate Fruits (Foliar) (Liquid/Powder) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::2:0.5:0.5:0:1:0.2:0:1'),
  ('Sub-Tropical Fruits & Vegetables (Foliar) (Liquid/Powder) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::5:0.5:2:2:1.5:0.1:1:0'),
  ('Vegetables & all other crops (Inorganic Soil application) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::5:0.5:2:2:1.5:0.1:1:0')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Jharkhand State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Jharkhand State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Grade-I - B:Zn:Mo:Cu::2:2:0.05:0.5'),
  ('Grade-II - B:Zn:Mo:Cu::1:1:0.02:0.2'),
  ('Grade-III - B:Zn:Mo:Cu::1:4:0:0.1'),
  ('Grade-IV - B:Zn:Mo:Cu::0.5:2:0:0.2')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Karnataka State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Karnataka State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Black Soil with Alkaline reaction (Foliar) - Zn:Fe:Mn:B::03:02:01:0.5'),
  ('Red and Laterite Soils with Acidic reaction (Foliar) - Zn:Fe:Mn:B::03:0.5:0.2:0.5'),
  ('Hilly and Coastal region with acidic pH (Foliar) - Zn:Fe:Mn:B::03:00:00:0.5'),
  ('Black Soil with Alkaline reaction (Soil Application) - Zn:Fe:Mn:B::10:05:02:0.3'),
  ('Red and Laterite Soils and Hilly and Coastal region with Acidic reaction (Soil Application) - Zn:Fe:Mn:B::10:00:00:0.5')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Madhya Pradesh State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Madhya Pradesh State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Inorganic Foliar Spray - Zn:Mn:B::03:0.5:0.1'),
  ('Inorganic Soil Application - Zn:Mn:B:Cu::05:1:0.5:0.5')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Maharashtra State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Maharashtra State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Grade-I (Inorganic/Chelated Soil Application) - Zn:Cu:Fe:Mn:B::05:0.5:02:01:01'),
  ('Grade-II (Inorganic/Chelated Foliar Application) - Zn:Cu:Fe:Mn:B:Mo::03:01:2.5:01:0.5:0.1'),
  ('Grade-III (Soil Application for Acidic Soil) - Fe:Mn:Zn:Cu:B::03:02:05:0.5:0.5'),
  ('Grade-IV (Soil Application for Alkaline Soil) - Fe:Mn:Zn:Cu:B::04:03:06:0.8:0.8'),
  ('Grade-V (Foliar Application for Acid Soil) - Fe:Mn:Zn:Cu:Mo:B::02:01:03:0.5:0.10:0.8'),
  ('Grade-VI (Foliar Application for Alkaline Soil) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:0.8:0.10:1.2'),
  ('Grade-VII (Soil Application for Acidic Soil for Zinc Deficiency) - Zn:B::10:0.5'),
  ('Grade-VIII (Soil Application for Alkaline Soil for Ferrous Zinc deficiency) - Fe:Zn::05:10'),
  ('Grade-IX (Foliar Application for Acid Soil (For Zinc deficiency)) - Zn:B::03:0.5'),
  ('Grade-X (Foliar Application for Alkaline Soil (For Pulse Crop)) - Zn:Fe:B:Mo::05:2.5:0.5:0.1'),
  ('Grade-XI (Foliar Application for Alkaline Soil (For Cotton Crop)) - Zn:fe:B::05:2.5:0.5')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Orissa State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Orissa State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::03:01:02:0.2:0.005:0.2:00'),
  ('Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::12:00:00:0.4:0.005:00:00'),
  ('Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::07:01:02:0.6:0.005:00:0.5'),
  ('Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::03:0.05:01:01:0.005:00:0.5'),
  ('Micro Nutrient Mixture (Soil Application) - Zn:Cu:Mn:B:Mo:Fe::05:00:0.2:01:0.05:01:00'),
  ('Micro Nutrient Mixture (Soil Application) - Zn:Cu:Mn:B:Mo:Fe::06:0.5:0.5:00:00:0.5')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Punjab State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Punjab State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Grade-I - Zn:Mo:Fe:Mg::04:15:00:1.5'),
  ('Grade-II - Zn:Mo:Fe:Mg::05:00:7.5:0.5'),
  ('Grade-III - Zn:Mo:Fe:Mg::6.5:03:3.5:01')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Rajasthan State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Rajasthan State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Grade-I - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5'),
  ('Grade-II - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5'),
  ('Grade-III - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5'),
  ('Grade-IV - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Tamil Nadu State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Tamil Nadu State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Micronutrient Mixture No. I for Groundnut - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:1.46:4.2:1.57:00:0.07:00'),
  ('Micronutrient Mixture No. II for Millets - Fe:Mn:Zn:B:Cu:Mo:Mg::5.7:9.15:2.31:0.52:01:00:00'),
  ('Micronutrient Mixture No. III for Cotton - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:2.99:3.15:3.15:1.25:0.07:00'),
  ('Micronutrient Mixture No. IV for Coconut - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:4.8:05:1.6:0.5:00:00'),
  ('Micronutrient Mixture No. V for Citrus - Fe:Mn:Zn:B:Cu:Mo:Mg::2.6:4.2:7.06:0.6:02:0.05:00'),
  ('Micronutrient Mixture No. VI for Vegetables - Fe:Mn:Zn:B:Cu:Mo:Mg::7.6:1.22:1.68:2.48:01:0.14:00'),
  ('Micronutrient Mixture No. VII for Pulses - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:6.1:04:2.1:00:0.35:00'),
  ('Micronutrient Mixture No. VIII for Sugarcane (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::03:1.5:5.5:0.8:0.1:0.1:1.3'),
  ('Micronutrient Mixture No. IX for Cotton (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::02:01:2.5:0.1:0.1:0.01:04'),
  ('Micronutrient Mixture No. X for Paddy (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::01:0.5:05:0.05:0.35:00:06'),
  ('Micronutrient Mixture No. XI for Paddy (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::1.6:0.3:03:0.2:0.4:00:04'),
  ('Micronutrient Mixture No. XII for Sugarcane (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::4.75:0.35:06:0.2:0.2:00:1.25'),
  ('Micronutrient Mixture No. XIII for Banana (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::3.04:3.66:4.2:2.1:01:00:00'),
  ('Micronutrient Mixture for XIV for Chillies (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::3.81:4.58:7.35:2.1:2.5:00:00')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Uttar Pradesh State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Uttar Pradesh State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Grade-I (Foliar) - Zn:Fe:Mn:Cu:B::04:02:0.5:0.5:00'),
  ('Grade-II (Foliar) - Zn:Fe:Mn:Cu:B::03:1.5:00:0.5:0.5'),
  ('Grade-III (Soil Application) - Zn:Fe:Mn:Cu:B::06:03:1.5:0.5:00'),
  ('Grade-IV (Soil Application) - Zn:Fe:Mn:Cu:B::06:03:02:01:01'),
  ('Grade-V (Foliar) - Zn:Fe:Mn:Cu:B::10:05:02:01:01')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for West Bengal State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'West Bengal State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Micro Nutrient Mixture Grade-I (Foliar) - B:Zn:Mo:Cu:Mn::01:7.5:0.5:00:00'),
  ('Micro Nutrient Mixture Grade-II (Foliar) - B:Zn:Mo:Cu:Mn::0.5:05:0.25:00:00'),
  ('Micro Nutrient Mixture Grade-III (Foliar) - B:Zn:Mo:Cu:Mn::0.5:08:00:00:00'),
  ('Micro Nutrient Mixture Grade-IV(Foliar) - B:Zn:Mo:Cu:Mn::0.5:05:00:00:00'),
  ('Micro Nutrient Mixture Grade-V (Foliar) - B:Zn:Mo:Cu:Mn::01:5.3:0.1:2.4:05'),
  ('Micro Nutrient Mixture Grade-I (Soil Application) - Fe:Mn:Zn:B:Cu::6.6:4.3:3.6:0.7:0.8'),
  ('Micro Nutrient Mixture Grade-I (Soil Application) - Fe:Mn:Zn:B:Cu::00:00:3.6:0.7:0.8')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;

-- Insert Grades for Assam State
WITH sub AS (SELECT id FROM "fertilizers_sub_categories" WHERE name = 'Other State mixtures of micronutrients' AND "state_name" = 'Assam State Grades')
INSERT INTO "fertilizers_grades" ("id", "subCategory_id", "name", "created_timestamp", "is_deleted", "updated_timestamp")
SELECT 
  gen_random_uuid(), 
  id, 
  grade_name, 
  CURRENT_TIMESTAMP, 
  FALSE, 
  NULL
FROM sub, (VALUES
  ('Grade - I (Foliar Powder or Liquid) - Zn:B:Mg:Cu:Mo::5:2.5:2:0.5:0.02'),
  ('Grade - II (Solid Mixture for Soil Application) - Zn:B:Cu:Mo::7:5:0.5:0.03')
) AS v(grade_name)
ON CONFLICT ("subCategory_id", "name") DO NOTHING;