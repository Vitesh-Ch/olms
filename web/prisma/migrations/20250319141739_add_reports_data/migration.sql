-- AlterTable
ALTER TABLE "application" ADD COLUMN     "reports_data" JSONB,
ALTER COLUMN "referenceNo" DROP NOT NULL;
