-- AlterTable
ALTER TABLE "admin" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "applicant" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "application" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "application_form" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "application_status" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "designation" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "jurisdiction" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "license" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "staff" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "staff_designation" ADD COLUMN     "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_timestamp" TIMESTAMP(3);
