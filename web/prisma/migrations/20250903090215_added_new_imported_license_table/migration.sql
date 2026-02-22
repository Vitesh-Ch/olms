-- CreateTable
CREATE TABLE "imported_licenses" (
    "id" UUID NOT NULL,
    "license_number" VARCHAR(50) NOT NULL,
    "license_data" JSONB NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_timestamp" TIMESTAMP(3),
    "department" "Department" NOT NULL,
    "category" "Category" NOT NULL,
    "level" "Level",
    "sub_category" TEXT,
    "date_of_license_issue" TIMESTAMP(3),
    "date_of_validity" TIMESTAMP(3),

    CONSTRAINT "imported_licenses_pkey" PRIMARY KEY ("id")
);
