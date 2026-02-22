-- DropForeignKey
ALTER TABLE "application" DROP CONSTRAINT "application_application_form_id_fkey";

-- AlterTable
ALTER TABLE "application" ALTER COLUMN "application_form_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "application" ADD CONSTRAINT "application_application_form_id_fkey" FOREIGN KEY ("application_form_id") REFERENCES "application_form"("id") ON DELETE SET NULL ON UPDATE CASCADE;
