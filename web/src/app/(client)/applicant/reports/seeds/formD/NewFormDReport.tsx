import { Button } from "@/components/ui/button";
import React, { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { Text } from "@/components/ui/typography";
import { CropKind } from "../../CropKind";
import { useRouter } from "next/navigation";
import { OlmsFormInput } from "@/components/olmsInputField";
import { reportsDataSchema } from "@/sharedvalidation/reports-schema";
import { SeedsReportsData } from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { CropStockReport } from "@/sharedinterfaces/seeds/reports/CropStockReport ";
import { OlmsMonthYearSelector } from "@/components/OLMSMonthYearSelector";
import { ConfirmDialog } from "@/components/shared/models/ConfirmDialog";
import { updateSeedsReports } from "@/actions/seeds/reports/seedsReports";
import { generateFormD } from "@/actions/pdf-forms/seed/form-D/formD";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";

export function NewFormDReport({
  onNext,
  licenseId,
  reportsApplicationData,
  level,
  subCategory,
  id,
}: {
  onNext: (data: Partial<SeedsReportsData>) => void;
  licenseId: string;
  level: Level;
  reportsApplicationData: SeedsReportsApplication;
  subCategory: SubCategory;
  id: string;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const form = useForm({
    resolver: zodResolver(
      reportsDataSchema(level === Level.STATE ? true : false)
    ),
  });
  const { control, handleSubmit, getValues, formState, reset, watch } = form;

  const [showModal, setShowModal] = useState<boolean>(false);

  useEffect(() => {
    if (reportsApplicationData?.reportsData) {
      reset({
        month: reportsApplicationData.reportsData.month || undefined,
        year: reportsApplicationData.reportsData.year || undefined,
        licenseName: reportsApplicationData.reportsData.licenseName || "",
        licenseDesignation:
          reportsApplicationData.reportsData.licenseDesignation || "",
        cropStockReports:
          reportsApplicationData.reportsData?.cropStockReports ||
          ([] as CropStockReport[]),
        uploadSignedFormD:
          reportsApplicationData.reportsData?.uploadSignedFormD ||
          ([] as Document[]),
      });
    }
  }, [reportsApplicationData, reset]);

  const [uploadDocuments, setUploadDocuments] = useState<
    Partial<SeedsReportsData>
  >({
    uploadSignedFormD:
      reportsApplicationData.reportsData?.uploadSignedFormD || [],
  });

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "",
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const handleBack = () => {
    setIsDialogOpen(true);
  };

  const confirmSaveAsDraft = async () => {
    const currentData = getValues();
    try {
      showLoading();
      const updatedFormData: SeedsReportsApplication = {
        ...reportsApplicationData,
        reportsData: {
          ...reportsApplicationData.reportsData,
          month: currentData.month ?? reportsApplicationData.reportsData?.month,
          year: currentData.year ?? reportsApplicationData.reportsData?.year,
          licenseName:
            currentData.licenseName ??
            reportsApplicationData.reportsData?.licenseName,
          licenseDesignation:
            currentData.licenseDesignation ??
            reportsApplicationData.reportsData?.licenseDesignation,
          cropStockReports:
            currentData.cropStockReports ??
            reportsApplicationData.reportsData?.cropStockReports,
          uploadSignedFormD:
            currentData.uploadSignedFormD ??
            reportsApplicationData.reportsData?.uploadSignedFormD,
        },
      };

      await updateSeedsReports(id, updatedFormData, accessToken);
      router.back();
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
      setIsDialogOpen(false);
    }
  };

  const cancelSave = () => {
    setIsDialogOpen(false);
  };

  const onSubmit = (data: Partial<SeedsReportsData>) => {
    onNext(data);
  };

  const cropStockReports = watch("cropStockReports") || [];
  const lastIndex = cropStockReports.length - 1;
  const lastEntry = cropStockReports[lastIndex] || {};

  const isLastEntryValid =
    lastEntry.cropName?.length > 0 &&
    lastEntry.variety?.trim() &&
    lastEntry.classOfSeed?.trim() &&
    lastEntry.openingStock &&
    lastEntry.quantityPurchased &&
    lastEntry.totalQuantityImported &&
    lastEntry.totalCount &&
    lastEntry.totalQuantitySold &&
    lastEntry.totalQuantityExported &&
    lastEntry.closingStock;

  const generateDeclarationPdf = useCallback(
    (Details: SeedsReportsData) => {
      if (!reportsApplicationData.id) {
        return Promise.reject(
          new Error("reportsApplicationData.id is missing")
        );
      }
      return generateFormD(
        // reportsApplicationData?.id,
        Details as SeedsReportsData,
        accessToken
      );
    },
    [reportsApplicationData]
  );

  const memoizedGeneratePdf = useCallback(
    () => generateDeclarationPdf(getValues() as SeedsReportsData),
    [generateDeclarationPdf]
  );

  const handlePreview = () => {
    setShowModal(true);
  };

  return (
    <FormProvider {...form}>
      <div>
        <div className="flex items-center space-x-2">
          <ArrowLeft
            className="w-6 h-6 cursor-pointer text-[#008F83] hover:text-[#008F83]"
            onClick={handleBack}
          />
          <Text className="text-xl font-bold text-[#008F83]">
            Form D Reports
          </Text>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mt-4 grid grid-cols-4 gap-x-12 gap-y-7">
            <OlmsMonthYearSelector
              control={control}
              name="month"
              label="Select Month"
              onlyMonths={true}
            />
            <OlmsMonthYearSelector
              control={control}
              name="year"
              label="Select Year"
              onlyYears={true}
            />
            <OlmsFormInput
              control={control}
              name="licenseName"
              label="Name of Licensee"
              placeholder="Name of Licensee"
            />
            <OlmsFormInput
              control={control}
              name="licenseDesignation"
              label="Designation of Licensee"
              placeholder="Designation of Licensee"
            />
          </div>

          <div className="w-full bg-white rounded-lg border-2 border-[#C1C1C1] p-6 mt-6">
            <DynamicArrayInput
              form={form}
              name="cropStockReports"
              defaultValue={{
                cropName: [],
                variety: "",
                classOfSeed: "",
                openingStock: "",
                quantityPurchased: "",
                totalQuantityImported: "",
                totalCount: "",
                totalQuantitySold: "",
                totalQuantityExported: "",
                closingStock: "",
              }}
              addButton={<span className="text-white">+ Add More</span>}
              disable={!isLastEntryValid}
              title="Crop Kind"
            >
              {(index) => (
                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Record {index + 1}
                  </Text>
                  <CropKind
                    form={form}
                    level={level}
                    licenseId={licenseId}
                    subCategory={subCategory}
                    namePrefix={`cropStockReports.${index}`}
                  />
                </div>
              )}
            </DynamicArrayInput>
          </div>

          {isLastEntryValid && (
            <>
              <div>
                <Text className="mb-6 mt-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                  Must download the document{" "}
                  <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="mr-96 mt-6">
                  <PreviewModal
                    label="Download the Form-D Document."
                    onPreview={handlePreview}
                  />
                </div>
              </div>
              <Text className="mb-6 mt-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                Must upload the signed Form-D document{" "}
                <span className="text-olms-secondary-red">*</span>
              </Text>
              <div className="mt-6">
                <OlmsFileUpload
                  control={control}
                  name="uploadSignedFormD"
                  label="uploadSignedFormD"
                  text="Upload the signed Form-D document."
                  onFileUpload={(files) =>
                    handleFilesUpload(files, "uploadSignedFormD")
                  }
                  onRemove={(doc) =>
                    handleFilesRemove(
                      doc,
                      "uploadSignedFormD",
                      id,
                      reportsApplicationData,
                      true
                    )
                  }
                />
              </div>
            </>
          )}

          <div className="mb-52 flex items-center justify-end">
            <Button
              type="button"
              onClick={handleBack}
              className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90"
            >
              <ChevronLeft style={{ width: "30px", height: "30px" }} />
              <span className="flex-grow text-center">Back</span>
            </Button>
            <Button
              type="submit"
              className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90"
              style={{
                background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
              }}
            >
              <span className="flex-grow text-center">Submit</span>
              <ChevronRight style={{ width: "30px", height: "30px" }} />
            </Button>
          </div>
        </form>
        <ConfirmDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onConfirm={confirmSaveAsDraft}
          onCancel={cancelSave}
          title="Save as Draft"
          message={`Do you want to save as draft?`}
        />
      </div>

      {showModal && (
        <OlmsPreviewModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          generatePdfFunction={memoizedGeneratePdf}
          fileName={"Form D Document"}
        />
      )}
    </FormProvider>
  );
}
