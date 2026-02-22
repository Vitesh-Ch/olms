/*
  Warnings:

  - The values [AMMENDMENT] on the enum `Type` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `application_id` on the `license` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Type_new" AS ENUM ('NEW', 'RENEWAL', 'AMENDMENT');
ALTER TABLE "application_form" ALTER COLUMN "type" TYPE "Type_new" USING ("type"::text::"Type_new");
ALTER TYPE "Type" RENAME TO "Type_old";
ALTER TYPE "Type_new" RENAME TO "Type";
DROP TYPE "Type_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "license" DROP CONSTRAINT "license_application_id_fkey";

-- AlterTable
ALTER TABLE "application" ADD COLUMN     "amendment_data" JSONB;

-- AlterTable
ALTER TABLE "license" DROP COLUMN "application_id";

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_existing_license_id_fkey" FOREIGN KEY ("existing_license_id") REFERENCES "license"("id") ON DELETE SET NULL ON UPDATE CASCADE;
