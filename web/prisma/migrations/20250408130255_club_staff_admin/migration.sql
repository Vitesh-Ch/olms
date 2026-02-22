/*
  Warnings:

  - You are about to drop the `admin` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[mobile_number]` on the table `staff` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[username]` on the table `staff` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `address` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dob` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `emp_id` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `gender` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `login_type` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `official_email` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `photo` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role` to the `staff` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `staff` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'STAFF');

-- CreateEnum
CREATE TYPE "LoginType" AS ENUM ('USERNAME_PASSWORD', 'OTP');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Privilege" ADD VALUE 'SEEDS_LEGACY';
ALTER TYPE "Privilege" ADD VALUE 'PESTICIDES_LEGACY';
ALTER TYPE "Privilege" ADD VALUE 'FERTILIZERS_LEGACY';

-- DropForeignKey
ALTER TABLE "staff_designation" DROP CONSTRAINT "staff_designation_jurisdiction_id_fkey";

-- AlterTable
ALTER TABLE "staff" ADD COLUMN     "address" TEXT NOT NULL,
ADD COLUMN     "dob" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "email" VARCHAR(100) NOT NULL,
ADD COLUMN     "emp_id" TEXT NOT NULL,
ADD COLUMN     "gender" "Gender" NOT NULL,
ADD COLUMN     "login_type" "LoginType" NOT NULL,
ADD COLUMN     "official_email" VARCHAR(100) NOT NULL,
ADD COLUMN     "password" VARCHAR(255),
ADD COLUMN     "photo" JSONB NOT NULL,
ADD COLUMN     "privileges" "Privilege"[],
ADD COLUMN     "role" "Role" NOT NULL,
ADD COLUMN     "status" "Status" NOT NULL,
ADD COLUMN     "username" VARCHAR(100),
ALTER COLUMN "mobile_number" DROP NOT NULL;

-- AlterTable
ALTER TABLE "staff_designation" ALTER COLUMN "jurisdiction_id" DROP NOT NULL;

-- DropTable
DROP TABLE "admin";

-- CreateIndex
CREATE UNIQUE INDEX "staff_mobile_number_key" ON "staff"("mobile_number");

-- CreateIndex
CREATE UNIQUE INDEX "staff_username_key" ON "staff"("username");

-- AddForeignKey
ALTER TABLE "staff_designation" ADD CONSTRAINT "staff_designation_jurisdiction_id_fkey" FOREIGN KEY ("jurisdiction_id") REFERENCES "jurisdiction"("id") ON DELETE SET NULL ON UPDATE CASCADE;
