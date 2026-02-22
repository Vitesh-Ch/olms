-- AlterEnum
ALTER TYPE "FormStatus" ADD VALUE 'CANCELLED';

-- AlterTable
ALTER TABLE "license" ADD COLUMN     "status" "FormStatus" NOT NULL DEFAULT 'APPROVED';
