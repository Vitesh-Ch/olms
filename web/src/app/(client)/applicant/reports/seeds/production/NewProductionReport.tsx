import { Button } from "@/components/ui/button";
import React, { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { Text } from "@/components/ui/typography";
import { useRouter } from "next/navigation";
import { OlmsFormInput } from "@/components/olmsInputField";
import { yearlyReportsDataSchema } from "@/sharedvalidation/reports-schema";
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
import {productionDoc} from "@/actions/pdf-forms/seed/reports/production";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import AddressComponents from "@/components/addressFields";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormTextarea } from "@/components/olms-textarea-field";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import { CropVariety } from "../CropVariety";

export function NewProductionReport({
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
    production:
      reportsData?.production && reportsData?.production?.length > 0
        ? reportsData?.production
        : [
            {
              nameOfFarmer: "",
              fatherName: "",
              address: {
                vtc: "",
                mmc: "",
                district: "",
                subDivision: "",
              },
              syNumber: "",
              nameOfCrop: "",
              nameOfVariety: "",
              areaOfProduction: "",
              classOfSeed: "",
              yeildInQtls: "",
              commercialRelease: "",
              whetherFarmerRegistered: "",
            },
          ],
    uploadSignedFormD: reportsData?.uploadSignedFormD,
  };

  const form = useForm({
    resolver: zodResolver(yearlyReportsDataSchema()),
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
          production:
            currentData.production ??
            reportsApplicationData.reportsData?.production,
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
    console.log("data data", data);
    onNext(data);
  };

  const productionReports = watch("production") || [];
  const lastIndex = productionReports.length - 1;
  const lastEntry = productionReports[lastIndex] || {};

  const isLastEntryValid =
    lastEntry.nameOfCrop?.length > 0 &&
    lastEntry.nameOfVariety?.trim() &&
    lastEntry.classOfSeed?.trim() &&
    lastEntry.nameOfFarmer?.trim() &&
    lastEntry.fatherName?.trim() &&
    lastEntry.syNumber &&
    lastEntry.areaOfProduction?.trim() &&
    lastEntry.yeildInQtls?.trim() &&
    lastEntry.commercialRelease?.trim() &&
    lastEntry.whetherFarmerRegistered?.trim() &&
    lastEntry.address?.vtc?.trim() &&
    lastEntry.address?.mmc?.trim() &&
    lastEntry.address?.subDivision?.trim() &&
    lastEntry.address?.district?.trim();

  const generateDeclarationPdf = useCallback(
    (Details: SeedsReportsData) => {
      if (!reportsApplicationData.id) {
        return Promise.reject(
          new Error("reportsApplicationData.id is missing")
        );
      }
      return productionDoc(Details as SeedsReportsData);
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
            Production Reports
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
              name="production"
              defaultValue={{
                nameOfFarmer: "",
                fatherName: "",
                address: {
                  vtc: "",
                  mmc: "",
                  district: "",
                },
                syNumber: "",
                nameOfCrop: "",
                nameOfVariety: "",
                areaOfProduction: "",
                classOfSeed: "",
                yeildInQtls: "",
                commercialRelease: "",
                whetherFarmerRegistered: "",
              }}
              addButton={<span className="text-white">+ Add Production</span>}
              disable={!isLastEntryValid}
              title="Production"
            >
              {(index) => (
                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Production {index + 1}
                  </Text>

                  <AddressComponents
                    namePrefix={`production.${index}.address`}
                    control={control}
                    isDoorNumber={false}
                    isLocation={false}
                    isPincode={false}
                  />
                  <div className="grid grid-cols-3 gap-x-12 gap-y-7 mb-7 mt-6">
                    <OlmsFormInput
                      control={control}
                      name={`production.${index}.nameOfFarmer`}
                      label="Name of the Farmer"
                      placeholder="Name of the Farmer"
                    />
                    <OlmsFormInput
                      control={control}
                      name={`production.${index}.fatherName`}
                      label="Father Name"
                      placeholder="Father Name"
                    />
                    <OlmsFormInput
                      control={control}
                      name={`production.${index}.syNumber`}
                      label="Sy.Number"
                      placeholder="Sy.Number"
                    />
                  </div>
                  <CropVariety
                    form={form}
                    level={level}
                    licenseId={licenseId}
                    subCategory={subCategory}
                    namePrefix={`production.${index}`}
                    isVarietyText={true}
                  />
                  <div className="grid grid-cols-3 gap-x-12 gap-y-7 mb-7">
                    <OlmsFormInput
                      control={control}
                      name={`production.${index}.areaOfProduction`}
                      label="Area of production"
                      placeholder="Area of production"
                    />
                    <OlmsFormInput
                      control={control}
                      name={`production.${index}.yeildInQtls`}
                      label="Yield in Qtls"
                      placeholder="Yield in Qtls"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-x-12 gap-y-7 mb-7">
                    <OlmsFormTextarea
                      control={control}
                      name={`production.${index}.commercialRelease`}
                      label="Commercial release particular's in the case of transgenic crops"
                    />
                    <OlmsFormTextarea
                      control={control}
                      name={`production.${index}.whetherFarmerRegistered`}
                      label="Whether the farmer registered in the RBK concern"
                    />
                  </div>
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
                    label="Download production program doc."
                    onPreview={handlePreview}
                  />
                </div>
              </div>
              <Text className="mb-6 mt-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                Must upload the signed Production document{" "}
                <span className="text-olms-secondary-red">*</span>
              </Text>
              <div className="mt-6">
                <OlmsFileUpload
                  control={control}
                  name="uploadSignedFormD"
                  label="uploadSignedFormD"
                  text="Upload signed production program doc."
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
          fileName={"Production Document"}
        />
      )}
    </FormProvider>
  );
}
