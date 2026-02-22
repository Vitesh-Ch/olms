-- DropForeignKey
ALTER TABLE "application_status" DROP CONSTRAINT "application_status_processed_by_id_fkey";

-- AlterTable
ALTER TABLE "application_status" ALTER COLUMN "processed_by_id" DROP NOT NULL,
ALTER COLUMN "verification_data" DROP NOT NULL,
ALTER COLUMN "remarks" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "application_status" ADD CONSTRAINT "application_status_processed_by_id_fkey" FOREIGN KEY ("processed_by_id") REFERENCES "staff"("id") ON DELETE SET NULL ON UPDATE CASCADE;
