-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Privilege" ADD VALUE 'SEEDS_LEGACY_CREATE';
ALTER TYPE "Privilege" ADD VALUE 'SEEDS_LEGACY_UPDATE';
ALTER TYPE "Privilege" ADD VALUE 'SEEDS_LEGACY_DELETE';
ALTER TYPE "Privilege" ADD VALUE 'PESTICIDES_LEGACY_DISTRICT_WRITE';
ALTER TYPE "Privilege" ADD VALUE 'PESTICIDES_LEGACY_STATE_WRITE';
ALTER TYPE "Privilege" ADD VALUE 'FERTILIZERS_LEGACY_CREATE';
ALTER TYPE "Privilege" ADD VALUE 'FERTILIZERS_LEGACY_READ';
