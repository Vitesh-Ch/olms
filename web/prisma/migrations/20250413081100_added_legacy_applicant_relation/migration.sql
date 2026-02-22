-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Category" ADD VALUE 'WHOLESALE';
ALTER TYPE "Category" ADD VALUE 'RETAIL';

-- AlterTable
ALTER TABLE "applicant" ALTER COLUMN "company_name" DROP NOT NULL;

-- AlterTable
ALTER TABLE "legacy_data" ADD COLUMN     "applicant_id" UUID,
ADD COLUMN     "old_license_number" VARCHAR(50),
ADD COLUMN     "status" "ApplicationStageStatus",
ALTER COLUMN "license_number" DROP NOT NULL,
ALTER COLUMN "level" DROP NOT NULL,
ALTER COLUMN "date_of_license_issue" DROP NOT NULL,
ALTER COLUMN "date_of_validity" DROP NOT NULL,
ALTER COLUMN "document_upload" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "legacy_data" ADD CONSTRAINT "legacy_data_applicant_id_fkey" FOREIGN KEY ("applicant_id") REFERENCES "applicant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
