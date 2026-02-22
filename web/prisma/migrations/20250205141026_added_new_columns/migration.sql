-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "FormStatus" ADD VALUE 'IN_PROGRESS';
ALTER TYPE "FormStatus" ADD VALUE 'SUBMITTED';

-- DropForeignKey
ALTER TABLE "application" DROP CONSTRAINT "application_jurisdiction_id_fkey";

-- AlterTable
ALTER TABLE "application" ADD COLUMN     "acknowledgementNo" TEXT,
ALTER COLUMN "jurisdiction_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_jurisdiction_id_fkey" FOREIGN KEY ("jurisdiction_id") REFERENCES "jurisdiction"("id") ON DELETE SET NULL ON UPDATE CASCADE;
