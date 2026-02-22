-- AlterTable
ALTER TABLE "jurisdiction" ADD COLUMN     "village_codes" TEXT[] DEFAULT ARRAY[]::TEXT[];
