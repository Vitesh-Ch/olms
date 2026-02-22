/*
  Warnings:

  - You are about to drop the column `acknowledgementNo` on the `application` table. All the data in the column will be lost.
  - Added the required column `referenceNo` to the `application` table without a default value. This is not possible if the table is not empty.
  - Made the column `application_form_id` on table `application` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `applicant_id` to the `license` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "application" DROP CONSTRAINT "application_application_form_id_fkey";

-- AlterTable
ALTER TABLE "application" DROP COLUMN "acknowledgementNo",
ADD COLUMN     "referenceNo" TEXT NOT NULL,
ALTER COLUMN "application_form_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "license" ADD COLUMN     "applicant_id" UUID NOT NULL;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_application_form_id_fkey" FOREIGN KEY ("application_form_id") REFERENCES "application_form"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "license" ADD CONSTRAINT "license_applicant_id_fkey" FOREIGN KEY ("applicant_id") REFERENCES "applicant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
