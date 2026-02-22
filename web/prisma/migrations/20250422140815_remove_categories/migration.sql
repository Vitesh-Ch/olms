/*
  Warnings:

  - The values [PESTICIDE_RETAIL,PESTICIDE_HOUSEHOLD] on the enum `Category` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Category_new" AS ENUM ('MANUFACTURING', 'MARKETING', 'PCO', 'BIO_PESTICIDES', 'WHOLESALE', 'RETAIL', 'INSECTICIDE_LICENSE', 'COMMERCIAL_PCO_NON_FUMIGATION');
ALTER TABLE "application_form" ALTER COLUMN "category" TYPE "Category_new" USING ("category"::text::"Category_new");
ALTER TABLE "legacy_data" ALTER COLUMN "category" TYPE "Category_new" USING ("category"::text::"Category_new");
ALTER TYPE "Category" RENAME TO "Category_old";
ALTER TYPE "Category_new" RENAME TO "Category";
DROP TYPE "Category_old";
COMMIT;
