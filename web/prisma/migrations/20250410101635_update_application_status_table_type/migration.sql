/*
  Warnings:

  - You are about to drop the column `step_id` on the `application_status` table. All the data in the column will be lost.
  - Added the required column `step_number` to the `application_status` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "application_status" DROP COLUMN "step_id",
ADD COLUMN     "step_number" INTEGER NOT NULL;
