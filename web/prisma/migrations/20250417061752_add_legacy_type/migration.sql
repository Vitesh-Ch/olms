-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Privilege" ADD VALUE 'LEGACY_WRITE';
ALTER TYPE "Privilege" ADD VALUE 'LEGACY_READ';

-- AlterTable
ALTER TABLE "staff" ALTER COLUMN "address" DROP NOT NULL,
ALTER COLUMN "dob" DROP NOT NULL,
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "gender" DROP NOT NULL,
ALTER COLUMN "official_email" DROP NOT NULL,
ALTER COLUMN "photo" DROP NOT NULL;
