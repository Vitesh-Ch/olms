-- CreateTable
CREATE TABLE "legacy_data" (
    "id" UUID NOT NULL,
    "license_number" VARCHAR(50) NOT NULL,
    "department" "Department" NOT NULL,
    "category" "Category" NOT NULL,
    "level" "Level" NOT NULL,
    "sub_category" TEXT,
    "date_of_license_issue" TIMESTAMP(3) NOT NULL,
    "date_of_validity" TIMESTAMP(3) NOT NULL,
    "license_data" JSONB NOT NULL,
    "document_upload" JSONB NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_timestamp" TIMESTAMP(3),

    CONSTRAINT "legacy_data_pkey" PRIMARY KEY ("id")
);
