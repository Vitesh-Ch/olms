import { Button } from "@/components/ui/button";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { Text } from "@/components/ui/typography";
import { useRouter } from "next/navigation";
import { OlmsFormInput } from "@/components/olmsInputField";
import { marketPlanSchema } from "@/sharedvalidation/reports-schema";
import {
  Season,
  SeedsReportsData,
} from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { OlmsMonthYearSelector } from "@/components/OLMSMonthYearSelector";
import { ConfirmDialog } from "@/components/shared/models/ConfirmDialog";
import { updateSeedsReports } from "@/actions/seeds/reports/seedsReports";
import { generateFormD } from "@/actions/pdf-forms/seed/form-D/formD";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormTextarea } from "@/components/olms-textarea-field";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import { CropVariety } from "../CropVariety";
import Districts from "@/sharedlocations/districts.json";
import {seedsMarketPlanPreview} from "@/actions/pdf-forms/seed/reports/marketplan";

export function NewMarketPlanReport({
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
  const reportsData = reportsApplicationData?.reportsData;
  const router = useRouter();
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const authHeader = `Bearer ${accessToken}`;

  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const seasonDetails = [
    { value: Season.Kharif, label: "Kharif" },
    { value: Season.Rabi, label: "Rabi" },
  ];

  const _defaultValues: Partial<SeedsReportsData> = {
    season: reportsData?.season,
    year: reportsData?.year,
    nameOfDealer: reportsData?.nameOfDealer,
    address: reportsData?.address,
    marketDetails:
      reportsData?.marketDetails && reportsData?.marketDetails?.length > 0
        ? reportsData?.marketDetails
        : [
            {
              nameOfDistrict: "",
              nameOfCrop: undefined,
              nameOfVariety: "",
              maxSalePrice: "",
              quantityToBeMarketed: "",
              commercialRelease: "",
            },
          ],
    uploadSignedFormD: reportsData?.uploadSignedFormD,
  };

  const form = useForm({
    resolver: zodResolver(marketPlanSchema),
    defaultValues: _defaultValues,
  });
  const { control, handleSubmit, getValues, formState, reset, watch } = form;

  const [showModal, setShowModal] = useState<boolean>(false);

  useEffect(() => {
    if (reportsApplicationData?.reportsData) {
      reset(_defaultValues);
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
          nameOfDealer:
            currentData.nameOfDealer ??
            reportsApplicationData.reportsData?.nameOfDealer,
          address:
            currentData.address ?? reportsApplicationData.reportsData?.address,
          marketDetails:
            currentData.marketDetails ??
            reportsApplicationData.reportsData?.marketDetails,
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

  const marketDetailsReports = watch("marketDetails") || [];
  const lastIndex = marketDetailsReports.length - 1;
  const lastEntry = marketDetailsReports[lastIndex] || {};

  const isLastEntryValid =
    lastEntry.nameOfDistrict?.trim() &&
    lastEntry.nameOfCrop?.trim() &&
    lastEntry.nameOfVariety?.trim() &&
    lastEntry.maxSalePrice?.trim() &&
    lastEntry.quantityToBeMarketed?.trim() &&
    lastEntry.commercialRelease?.trim();

  const generateDeclarationPdf = useCallback(
    (Details: SeedsReportsData) => {
      if (!reportsApplicationData.id) {
        return Promise.reject(
          new Error("reportsApplicationData.id is missing")
        );
      }
      return seedsMarketPlanPreview(Details as SeedsReportsData);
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

  const districtData = useMemo(
    () =>
      Districts.districts.map((district) => ({
        label: district.name,
        value: district.code,
      })),
    []
  );

  return (
    <FormProvider {...form}>
      <div>
        <div className="flex items-center space-x-2">
          <ArrowLeft
            className="w-6 h-6 cursor-pointer text-[#008F83] hover:text-[#008F83]"
            onClick={handleBack}
          />
          <Text className="text-xl font-bold text-[#008F83]">
            Market plan reports
          </Text>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mt-4 grid grid-cols-4 gap-x-12 gap-y-7">
            <OlmsDropdownField
              control={control}
              name="season"
              label="Season"
              items={seasonDetails}
              placeholder="Season"
            />
            <OlmsMonthYearSelector
              control={control}
              name="year"
              label="Select Year"
              onlyYears={true}
            />
            <OlmsFormInput
              control={control}
              name="nameOfDealer"
              label="Name of Dealer"
              placeholder="Name of Dealer"
            />
            <OlmsFormInput
              control={control}
              name="address"
              label="Address"
              placeholder="Address"
            />
          </div>

          <div className="w-full bg-white rounded-lg border-2 border-[#C1C1C1] p-6 mt-6">
            <DynamicArrayInput
              form={form}
              name="marketDetails"
              defaultValue={{
                nameOfDistrict: "",
                nameOfCrop: undefined,
                nameOfVariety: "",
                maxSalePrice: "",
                quantityToBeMarketed: "",
                commercialRelease: "",
              }}
              addButton={<span className="text-white">+ Add Market Plan</span>}
              disable={!isLastEntryValid}
              title="Market Details"
            >
              {(index) => (
                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Market Plan {index + 1}
                  </Text>
                  <CropVariety
                    form={form}
                    level={level}
                    licenseId={licenseId}
                    subCategory={subCategory}
                    namePrefix={`marketDetails.${index}`}
                    isVarietyText={true}
                  />

                  <div className="grid grid-cols-3 gap-x-12 gap-y-7 mb-7 mt-6">
                    <OlmsDropdownField
                      control={control}
                      name={`marketDetails.${index}.nameOfDistrict`}
                      label="District"
                      items={districtData}
                      placeholder="Search District"
                    />
                    <OlmsFormInput
                      control={control}
                      name={`marketDetails.${index}.maxSalePrice`}
                      label="max Sale Price"
                      placeholder="max Sale Price"
                      />
                    <OlmsFormInput
                      control={control}
                      name={`marketDetails.${index}.quantityToBeMarketed`}
                      label="Quantity To Be Marketed"
                      placeholder="Quantity To Be Marketed"
                    />
                  </div>
                  <OlmsFormTextarea
                    control={control}
                    name={`marketDetails.${index}.commercialRelease`}
                    label="Commercial Release particular s In the case of transgenic crops"
                  />
                </div>
              )}
            </DynamicArrayInput>
          </div>

          {isLastEntryValid && (
            <>
              <div>
                <Text className="mb-6 mt-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                  Must download document(s){" "}
                  <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="mr-96 mt-6">
                  <PreviewModal
                    label="Download Market Plan doc."
                    onPreview={handlePreview}
                  />
                </div>
              </div>
              <Text className="mb-6 mt-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                Must upload the signed Market Plan document{" "}
                <span className="text-olms-secondary-red">*</span>
              </Text>
              <div className="mt-6">
                <OlmsFileUpload
                  control={control}
                  name="uploadSignedFormD"
                  label="uploadSignedFormD"
                  text="Upload signed market plan doc."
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
          fileName={"Market Plan Document"}
        />
      )}
    </FormProvider>
  );
}
