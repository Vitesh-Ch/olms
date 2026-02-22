"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import ConfirmLicenseSubmission from "@/components/shared/models/confirmLicenseSubmission";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import { SubCategory } from "@/sharedutilities/enum/type";
import { PesticidesReportApplication, PesticidesReportsData } from "@/sharedinterfaces/pesticides/reports/pesticidesReportApplication.interface";
import { findPesticidesReportsById, updatePesticideReports } from "@/actions/pesticides/reports/pesticidesReport";
import { FormProvider, useForm } from "react-hook-form";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsMonthYearSelector } from "@/components/OLMSMonthYearSelector";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { ConfirmDialog } from "@/components/shared/models/ConfirmDialog";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { pesticidesReportSchema } from "@/sharedvalidation/reports-schema";
import { appendixB } from "@/actions/pdf-forms/pesticides/reports/appendix-b";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { DatePickerViews } from "@/components/DatePicker";
import { OlmsFormTextarea } from "@/components/olms-textarea-field";
import { DropdownItem } from "@/components/utils/dropdown-options";

export default function ReportsFormScreen() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? '';
  const router = useRouter();

  const [reports, setReports] = useState<PesticidesReportApplication>(
    {} as PesticidesReportApplication
  );
  const [insecticides, setinsecticides] = useState<DropdownItem[]>([]);
  const { showLoading, hideLoading } = useLoading();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showModal, setShowModal] = useState<boolean>(false);

  const handleBack = () => {
    setIsDialogOpen(true);
  };

  useEffect(() => {
    if (id) {
      fetchReports();
    }
  }, [id]);

  async function fetchReports() {
    try {
      showLoading();
      const response = await findPesticidesReportsById(id as string, accessToken);
      setReports(response);

      const fd = response.formData;
      const ck = [];

      if ('nonFumigationInsecticideDetails' in fd) {
        for (const x of fd.nonFumigationInsecticideDetails) {
          if (x.nameOfInsecticide != null) {
            const cropStr = String(x.nameOfInsecticide);
            ck.push({ label: cropStr, value: cropStr });
          }
        }
        setinsecticides(ck);
      }

      if('insecticideDetails' in fd){
        const  insecticides = fd?.insecticideDetails
        if(insecticides?.insecticideAluminumPhosphine){
          const aluminimumInsecticide = insecticides?.insecticideAluminumPhosphine
          ck.push({label:aluminimumInsecticide.nameOfInsecticide, value:aluminimumInsecticide.nameOfInsecticide})
        }
        if(insecticides?.insecticideMethylBromide){
          const methylInsecticide = insecticides?.insecticideMethylBromide
          ck.push({label:methylInsecticide.nameOfInsecticide, value:methylInsecticide.nameOfInsecticide})
        }

      }

      if (
        'manufactureUnitDetail' in fd &&
        Array.isArray(fd?.manufactureUnitDetail?.pesticides)
      ) {
        for (const x of fd.manufactureUnitDetail.pesticides) {
          if (x.name != null) {
            const cropStr = String(x.name);
            ck.push({ label: cropStr, value: cropStr });
          }
        }
      }

      if ('manufactureUnitDetails' in fd) {
        for (const x of fd.manufactureUnitDetails) {
          if (Array.isArray(x.pesticides)) {
            // console.log('manufactureUnitDetails', x.pesticides);
            for (const p of x.pesticides) {
              if (p.name != null) {
                const cropStr = String(p.name);
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }
        }
      }

      if ('mainManufactureUnitDetails' in fd && Array.isArray(fd?.mainManufactureUnitDetails)) {
        for (const unit of fd.mainManufactureUnitDetails) {
          if (Array.isArray(unit.pesticides)) {
            for (const p of unit.pesticides) {
              if (p.name != null) {
                const cropStr = String(p.name);
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }
        }
      }
      if ('ownManufactureUnitDetails' in fd && Array.isArray(fd.ownManufactureUnitDetails)) {
        for (const unit of fd.ownManufactureUnitDetails) {
          if (Array.isArray(unit.pesticides)) {
            for (const p of unit.pesticides) {
              if (p.name != null) {
                const cropStr = p.name;
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }
        }
      }

      if (
        'otherManufactureUnitDetails' in fd &&
        Array.isArray(fd.otherManufactureUnitDetails)
      ) {
        for (const unit of fd.otherManufactureUnitDetails) {
          if (Array.isArray(unit.pesticides)) {
            for (const p of unit.pesticides) {
              if (p.name != null) {
                const cropStr = String(p.name);
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }
        }
      }

      if (
        'coMarketingManufactureUnitDetails' in fd &&
        Array.isArray(fd.coMarketingManufactureUnitDetails)
      ) {
        for (const unit of fd.coMarketingManufactureUnitDetails) {
          if (Array.isArray(unit.pesticides)) {
            for (const p of unit.pesticides) {
              if (p.name != null) {
                const cropStr = p.name;
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }
        }
      }

      if ('manufacturingUnitWithinAp' in fd && Array.isArray(fd.manufacturingUnitWithinAp)) {
        for (const unit of fd.manufacturingUnitWithinAp) {
          if (Array.isArray(unit.pesticides)) {
            for (const p of unit.pesticides) {
              if (p.name != null) {
                const cropStr = String(p.name);
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }
        }
      }

      if (
        'mainManufacturingUnitWithinAp' in fd &&
        Array.isArray(fd.mainManufacturingUnitWithinAp)
      ) {
        for (const unit of fd.mainManufacturingUnitWithinAp) {
          if (Array.isArray(unit.pesticides)) {
            for (const p of unit.pesticides) {
              if (p.name != null) {
                const cropStr = String(p.name);
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }
        }
      }

      if (
        'coMarketingbyOthersManufacturingUnit' in fd &&
        Array.isArray(fd.coMarketingbyOthersManufacturingUnit)
      ) {
        for (const unit of fd.coMarketingbyOthersManufacturingUnit) {
          if (Array.isArray(unit.pesticides)) {
            for (const p of unit.pesticides) {
              if (p.name != null) {
                const cropStr = String(p.name);
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }
        }
      }

      if (fd && 'mainManufacturingUnitWithinAp' in fd) {
        const pk = fd.mainManufacturingUnitWithinAp;
        const pesticides = pk?.pesticides;

        if (Array.isArray(pesticides)) {
          for (const x of pesticides) {
            if (x?.name) {
              ck.push({ label: x.name, value: x.name });
            }
          }
        }
      }

      if ('cibrcDetails' in fd && Array.isArray(fd.cibrcDetails)) {
        for (const unit of fd.cibrcDetails) {
          const cropStr = String(unit.name);
          ck.push({ label: cropStr, value: cropStr });
        }
      }

      setinsecticides(ck);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  }

  const _defaultValues: PesticidesReportsData = {
    month: '',
    year: '',
    insecticideDetails: reports.reportsData?.insecticideDetails?.length > 0 ? reports.reportsData.insecticideDetails : [{
      nameOfInsecticide: '',
      dateOfReceipt: undefined,
      nameOfManufacturer: '',
      nameOfSupplier: '',
      batchNumber: '',
      dateOfManufacture: undefined,
      dateOfExpiry: undefined,
      invoiceNumber: '',
      quantity: {
        previousBalance: '',
        received: '',
        sold: '',
        balance: '',
      },
      billNumber: '',
      billDate: undefined,
      quantitySold: '',
      purchaseName: '',
      purchaseAddress: '',
      remarks: '',
    }],
    uploadSignedDoc: reports.reportsData?.uploadSignedDoc || [],
  }

  const form = useForm({
    resolver: zodResolver(pesticidesReportSchema),
    defaultValues: _defaultValues
  });
  const { control, handleSubmit, getValues, formState: { isValid }, reset, watch } = form;

  useEffect(() => {
    if (reports?.reportsData) {
      reset(_defaultValues);
    }
  }, [reports, reset]);

  const insecticidesDetails = watch('insecticideDetails');
  const lastIndex = insecticidesDetails.length - 1;
  const lastEntry = insecticidesDetails[lastIndex];

  const isLastEntryValid =
    lastEntry.nameOfInsecticide?.trim() &&
    lastEntry.dateOfReceipt !== undefined &&
    lastEntry.nameOfManufacturer?.trim() &&
    lastEntry.nameOfSupplier?.trim() &&
    lastEntry.batchNumber?.trim() &&
    lastEntry.dateOfManufacture !== undefined &&
    lastEntry.dateOfExpiry !== undefined &&
    lastEntry.invoiceNumber?.trim() &&
    lastEntry.quantity?.previousBalance?.trim() &&
    lastEntry.quantity?.received?.trim() &&
    lastEntry.quantity?.sold?.trim() &&
    lastEntry.quantity?.balance?.trim() &&
    lastEntry.billNumber?.trim() &&
    lastEntry.billDate !== undefined &&
    lastEntry.quantitySold?.trim() &&
    lastEntry.purchaseName?.trim() &&
    lastEntry.purchaseAddress?.trim() &&
    lastEntry.remarks?.trim();

  const [uploadDocuments, setUploadDocuments] = useState<
    Partial<PesticidesReportsData>
  >({
    uploadSignedDoc:
      reports.reportsData?.uploadSignedDoc || [],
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

  const confirmSaveAsDraft = async () => {
    const currentData = getValues();
    try {
      showLoading();
      const updatedFormData: PesticidesReportApplication = {
        ...reports,
        reportsData: {
          ...reports.reportsData,
          month: currentData.month ?? reports.reportsData?.month ?? '',
          year: currentData.year ?? reports.reportsData?.year ?? '',
          insecticideDetails: currentData.insecticideDetails ?? reports.reportsData?.insecticideDetails ?? [],
          uploadSignedDoc: currentData.uploadSignedDoc ?? reports.reportsData?.uploadSignedDoc ?? [],
        },
      };

      await updatePesticideReports(id, updatedFormData, accessToken);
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

  const onSubmit = async (newData: Partial<PesticidesReportsData>) => {
    if (!reports.id) return;

    const updatedFormData: PesticidesReportApplication = {
      ...reports,
      status: FormStatus.SUBMITTED,
      reportsData: {
        ...reports.reportsData,
        ...newData,
      },
    };

    try {
      showLoading();
      const response = await updatePesticideReports(
        reports.id as string,
        updatedFormData,
        accessToken
      );
      setReports(response);
      setIsModalOpen(true);
      router.back();
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const generateDeclarationPdf = useCallback(
    (Details: PesticidesReportsData) => {
      if (!id) {
        return Promise.reject(
          new Error("reports.id is missing")
        );
      }
      return appendixB(
        // reports?.id,
        Details,
        accessToken
      );
    },
    [reports]
  );

  const memoizedGeneratePdf = useCallback(
    () => generateDeclarationPdf(getValues() as PesticidesReportsData),
    [generateDeclarationPdf]
  );

  const handlePreview = () => {
    setShowModal(true);
  };

  return (
    <FormProvider {...form}>
      <div className="container my-10">
        <div className="flex items-center space-x-2">
          <ArrowLeft
            className="w-6 h-6 cursor-pointer text-[#008F83] hover:text-[#008F83]"
            onClick={handleBack}
          />
          <Text className="text-xl font-bold text-[#008F83]">
            Appendix B report
          </Text>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mt-4 grid grid-cols-2 gap-x-12 gap-y-7">
            <OlmsMonthYearSelector
              control={control}
              name={`month`}
              label="Select Month"
              onlyMonths={true}
            />
            <OlmsMonthYearSelector
              control={control}
              name={`year`}
              label="Select Year"
              onlyYears={true}
            />
          </div>
          <div className="w-full bg-white rounded-lg border-2 border-[#C1C1C1] p-6 mt-6">
            <DynamicArrayInput
              form={form}
              name="insecticideDetails"
              defaultValue={{
                nameOfInsecticide: '',
                dateOfReceipt: undefined,
                nameOfManufacturer: '',
                nameOfSupplier: '',
                batchNumber: '',
                dateOfManufacture: undefined,
                dateOfExpiry: undefined,
                invoiceNumber: '',
                quantity: {
                  previousBalance: '',
                  received: '',
                  sold: '',
                  balance: '',
                },
                billNumber: '',
                billDate: undefined,
                quantitySold: '',
                purchaseName: '',
                purchaseAddress: '',
                remarks: '',
              }}
              addButton={<span className="text-white">+ Add Insecticide</span>}
              disable={!isLastEntryValid}
              title="Insecticide"
            >
              {(index) => (
                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Insecticide {index + 1}
                  </Text>
                  <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                    {reports.applicationForm?.subCategory === SubCategory.PESTICIDE_RETAIL ? (
                      <OlmsFormInput control={control} name={`insecticideDetails.${index}.nameOfInsecticide`} label="Name of the Insecticide" placeholder="Name of the Insecticide" />
                    ) : (
                      <OlmsDropdownField control={control} name={`insecticideDetails.${index}.nameOfInsecticide`} items={insecticides} label="Name of the Insecticide" placeholder="Name of the Insecticide" />
                    )}

                    <DatePickerViews control={control} name={`insecticideDetails.${index}.dateOfReceipt`} label="Date of Receipt" placeHolder="Date of Receipt" hideFutureDates={true}/>
                    <OlmsFormInput
                      control={control}
                      name={`insecticideDetails.${index}.nameOfManufacturer`}
                      label="Name of the Manufacturer"
                      placeholder="Name of the Manufacturer"
                    />
                    <OlmsFormInput control={control} name={`insecticideDetails.${index}.nameOfSupplier`} label="Name of the Supplier" placeholder="Name of the Supplier" />
                    <OlmsFormInput control={control} name={`insecticideDetails.${index}.batchNumber`} label="Batch No." placeholder="Batch No." />
                    <DatePickerViews control={control} name={`insecticideDetails.${index}.dateOfManufacture`} label="Date of Manufacture" placeHolder="Date of Manufacture" />
                    <DatePickerViews control={control} name={`insecticideDetails.${index}.dateOfExpiry`} label="Date of expiry" placeHolder="Date of expiry" hidePastDates={true}/>
                    <OlmsFormInput control={control} name={`insecticideDetails.${index}.invoiceNumber`} label="Invoice No, Date and Quantity Received" placeholder="Invoice No, Date and Quantity Received" />
                  </div>
                  <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                    <Text className="text-md mb-4 text-left font-semibold text-black">
                      Quantity (Metric Tonnes)
                    </Text>
                    <div className="mt-4 grid grid-cols-2 gap-x-12 gap-y-7">
                      <OlmsFormInput control={control} name={`insecticideDetails.${index}.quantity.previousBalance`} label="Previous Balance if any" placeholder="Previous Balance if any" />
                      <OlmsFormInput control={control} name={`insecticideDetails.${index}.quantity.received`} label="Received" placeholder="Received" />
                      <OlmsFormInput control={control} name={`insecticideDetails.${index}.quantity.sold`} label="Sold/Distributed" placeholder="Sold/Distributed" />
                      <OlmsFormInput control={control} name={`insecticideDetails.${index}.quantity.balance`} label="Balance" placeholder="Balance" />
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                    <OlmsFormInput
                      control={control}
                      name={`insecticideDetails.${index}.billNumber`}
                      label="Bill No"
                      placeholder="Bill No"
                    />
                    <DatePickerViews control={control} name={`insecticideDetails.${index}.billDate`} label="Bill date" placeHolder="Bill date" />
                    <OlmsFormInput control={control} name={`insecticideDetails.${index}.quantitySold`} label="Quantity Sold" placeholder="Quantity Sold" />
                    <OlmsFormInput control={control} name={`insecticideDetails.${index}.purchaseName`} label="Purchaser name" placeholder="Purchaser name" />
                    <OlmsFormInput control={control} name={`insecticideDetails.${index}.purchaseAddress`} label="Purchaser address" placeholder="Purchaser address" />
                  </div>
                  <div className="mt-4">
                    <OlmsFormTextarea control={control} name={`insecticideDetails.${index}.remarks`} label="Remarks" placeholder="Remarks" />
                  </div>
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
                Must upload the signed APPENDIX - B Document{" "}
                <span className="text-olms-secondary-red">*</span>
              </Text>
              <div className="mt-6">
                <OlmsFileUpload
                  control={control}
                  name="uploadSignedDoc"
                  label="uploadSignedDoc"
                  text="Upload the signed APPENDIX - B Document."
                  onFileUpload={(files) =>
                    handleFilesUpload(files, "uploadSignedDoc")
                  }
                  onRemove={(doc) =>
                    handleFilesRemove(
                      doc,
                      "uploadSignedDoc",
                      reports.id || '',
                      reports,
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
          fileName={"Appendix Document"}
        />
      )}
    </FormProvider>
  );
}
