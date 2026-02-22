-- CreateEnum
CREATE TYPE "FertilizersGradeType" AS ENUM ('NBS', 'NON_NBS');

-- CreateTable
CREATE TABLE "fertilizers_categories" (
    "id" UUID NOT NULL,
    "section" "Department" NOT NULL,
    "name" TEXT NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_timestamp" TIMESTAMP(3),

    CONSTRAINT "fertilizers_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fertilizers_sub_categories" (
    "id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "state_name" TEXT,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_timestamp" TIMESTAMP(3),

    CONSTRAINT "fertilizers_sub_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fertilizers_grades" (
    "id" UUID NOT NULL,
    "subCategory_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "type" "FertilizersGradeType" NOT NULL DEFAULT 'NON_NBS',
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_timestamp" TIMESTAMP(3),

    CONSTRAINT "fertilizers_grades_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "fertilizers_categories_section_name_key" ON "fertilizers_categories"("section", "name");

-- CreateIndex
CREATE UNIQUE INDEX "fertilizers_sub_categories_category_id_name_state_name_key" ON "fertilizers_sub_categories"("category_id", "name", "state_name");

-- CreateIndex
CREATE UNIQUE INDEX "fertilizers_grades_subCategory_id_name_key" ON "fertilizers_grades"("subCategory_id", "name");

-- AddForeignKey
ALTER TABLE "fertilizers_sub_categories" ADD CONSTRAINT "fertilizers_sub_categories_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "fertilizers_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fertilizers_grades" ADD CONSTRAINT "fertilizers_grades_subCategory_id_fkey" FOREIGN KEY ("subCategory_id") REFERENCES "fertilizers_sub_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
