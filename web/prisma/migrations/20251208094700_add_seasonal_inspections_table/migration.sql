-- CreateTable
CREATE TABLE "seasonal_inspections" (
    "id" UUID NOT NULL,
    "license_id" UUID NOT NULL,
    "inspection_data" JSONB NOT NULL,
    "season" VARCHAR(20) NOT NULL,
    "year" INTEGER NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_timestamp" TIMESTAMP(3),

    CONSTRAINT "seasonal_inspections_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "seasonal_inspections" ADD CONSTRAINT "seasonal_inspections_license_id_fkey" FOREIGN KEY ("license_id") REFERENCES "license"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
