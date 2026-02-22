/*
  Warnings:

  - A unique constraint covering the columns `[subCategory_id,name,is_deleted]` on the table `fertilizers_grades` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "fertilizers_grades_subCategory_id_name_key";

-- CreateIndex
CREATE UNIQUE INDEX "fertilizers_grades_subCategory_id_name_is_deleted_key" ON "fertilizers_grades"("subCategory_id", "name", "is_deleted");
