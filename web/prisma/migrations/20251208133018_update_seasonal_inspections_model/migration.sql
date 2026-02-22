/*
  Warnings:

  - Added the required column `category` to the `seasonal_inspections` table without a default value. This is not possible if the table is not empty.
  - Added the required column `department` to the `seasonal_inspections` table without a default value. This is not possible if the table is not empty.
  - Added the required column `license_number` to the `seasonal_inspections` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `seasonal_inspections` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `season` on the `seasonal_inspections` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "seasonal_inspections" ADD COLUMN     "category" "Category" NOT NULL,
ADD COLUMN     "date_of_license_issue" TIMESTAMP(3),
ADD COLUMN     "date_of_validity" TIMESTAMP(3),
ADD COLUMN     "department" "Department" NOT NULL,
ADD COLUMN     "level" "Level",
ADD COLUMN     "license_number" VARCHAR(50) NOT NULL,
ADD COLUMN     "processed_by_id" UUID,
ADD COLUMN     "status" "FormStatus" NOT NULL,
ADD COLUMN     "sub_category" TEXT,
DROP COLUMN "season",
ADD COLUMN     "season" JSONB NOT NULL;

-- AddForeignKey
ALTER TABLE "seasonal_inspections" ADD CONSTRAINT "seasonal_inspections_processed_by_id_fkey" FOREIGN KEY ("processed_by_id") REFERENCES "staff"("id") ON DELETE SET NULL ON UPDATE CASCADE;
