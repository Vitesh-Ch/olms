-- CreateEnum
CREATE TYPE "Type" AS ENUM ('NEW', 'RENEWAL', 'AMMENDMENT');

-- CreateEnum
CREATE TYPE "Department" AS ENUM ('SEEDS', 'PESTICIDES', 'FERTILIZERS');

-- CreateEnum
CREATE TYPE "Category" AS ENUM ('MANUFACTURING', 'MARKETING');

-- CreateEnum
CREATE TYPE "FormStatus" AS ENUM ('ACCEPTED', 'PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ApplicationStageStatus" AS ENUM ('PENDING', 'COMPLETED');

-- CreateEnum
CREATE TYPE "Privilege" AS ENUM ('SUPER');

-- CreateEnum
CREATE TYPE "Level" AS ENUM ('DISTRICT', 'STATE');

-- CreateTable
CREATE TABLE "admin" (
    "id" UUID NOT NULL,
    "username" VARCHAR(100) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "role" "Privilege" NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staff" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "mobile_number" VARCHAR(10) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "staff_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "designation" (
    "id" UUID NOT NULL,
    "department" "Department" NOT NULL,
    "designation" VARCHAR(100) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "designation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staff_designation" (
    "id" UUID NOT NULL,
    "staff_id" UUID NOT NULL,
    "designation_id" UUID NOT NULL,
    "jurisdiction_id" UUID NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "staff_designation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jurisdiction" (
    "id" UUID NOT NULL,
    "state_code" VARCHAR(10) NOT NULL,
    "district_code" VARCHAR(10),
    "division_code" VARCHAR(10),
    "mandal_code" VARCHAR(10),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "jurisdiction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "applicant" (
    "id" UUID NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "mobile_number" VARCHAR(10) NOT NULL,
    "gst_number" VARCHAR(15) NOT NULL,
    "aadhar_number" VARCHAR(12) NOT NULL,
    "pan_number" VARCHAR(10),
    "company_name" VARCHAR(255) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "applicant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application" (
    "id" UUID NOT NULL,
    "applicant_id" UUID NOT NULL,
    "application_form_id" UUID NOT NULL,
    "jurisdiction_id" UUID NOT NULL,
    "form_data" JSONB NOT NULL,
    "department" "Department" NOT NULL,
    "status" "FormStatus" NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_status" (
    "id" UUID NOT NULL,
    "application_id" UUID NOT NULL,
    "status" "ApplicationStageStatus" NOT NULL,
    "processed_by_id" UUID NOT NULL,
    "sequence_number" INTEGER NOT NULL,
    "verification_data" JSONB NOT NULL,
    "remarks" TEXT NOT NULL,
    "step_id" VARCHAR(100) NOT NULL,
    "action_taken" JSONB NOT NULL,
    "designation_id" UUID NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "application_status_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "license" (
    "id" UUID NOT NULL,
    "license_number" VARCHAR(50) NOT NULL,
    "application_id" UUID NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "license_data" JSONB NOT NULL,

    CONSTRAINT "license_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_form" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "department" "Department" NOT NULL,
    "category" "Category" NOT NULL,
    "level" "Level" NOT NULL,
    "sub_category" TEXT NOT NULL,
    "type" "Type" NOT NULL,
    "flow_config" JSONB NOT NULL,
    "version" INTEGER NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "application_form_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "applicant_mobile_number_key" ON "applicant"("mobile_number");

-- CreateIndex
CREATE UNIQUE INDEX "applicant_gst_number_key" ON "applicant"("gst_number");

-- CreateIndex
CREATE UNIQUE INDEX "applicant_aadhar_number_key" ON "applicant"("aadhar_number");

-- AddForeignKey
ALTER TABLE "staff_designation" ADD CONSTRAINT "staff_designation_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staff_designation" ADD CONSTRAINT "staff_designation_designation_id_fkey" FOREIGN KEY ("designation_id") REFERENCES "designation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staff_designation" ADD CONSTRAINT "staff_designation_jurisdiction_id_fkey" FOREIGN KEY ("jurisdiction_id") REFERENCES "jurisdiction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_applicant_id_fkey" FOREIGN KEY ("applicant_id") REFERENCES "applicant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_jurisdiction_id_fkey" FOREIGN KEY ("jurisdiction_id") REFERENCES "jurisdiction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_application_form_id_fkey" FOREIGN KEY ("application_form_id") REFERENCES "application_form"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_status" ADD CONSTRAINT "application_status_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_status" ADD CONSTRAINT "application_status_processed_by_id_fkey" FOREIGN KEY ("processed_by_id") REFERENCES "staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "license" ADD CONSTRAINT "license_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
