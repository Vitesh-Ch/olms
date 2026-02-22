import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import {
  BioPesticdesAmendmentDropDown,
  PcoAmendmentTypes,
} from "@/components/utils/dropdown-options";
import {
  BioPesticidesAendments,
  PcoAmendment,
} from "@/sharedutilities/enum/amendments";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Text } from "@/components/ui/typography";
import { redirect } from "next/navigation";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { ChangeOfFirmNameOrPremises } from "@/sharedinterfaces/pesticides/amendment/manufacturing/changeOfFirmName.interface";
import { InclusionOfStorageStockPointForm } from "../manufacturing/manufacturingOptions/inclusionOfStorageStockPoint";
import {
  changeOfFirmNameOrPremisesSchema,
  deletionOfChemistSchema,
  deletionOfInsecticidePesticideFormulationSchema,
  deletionOfStorageStockPointSchema,
  inclusionOfChemistSchema,
  inclusionOfInsecticidePesticideFormulationSchema,
  inclusionOfResponsibleAndLegalPersonSchema,
  inclusionOfStorageStockPointSchema,
  inclusionOfMarketerLicenseSchema,
  deletionOfResponsibleAndLegalPersonSchema,
  deletionOfMarketerLicenseSchema,
} from "@/sharedvalidation/pesticidesManufacturingAmendmentSchema";
import {
  DeletionOfInsecticidePesticideFormulation,
  DeletionOfInsecticidePesticideTechnical,
  DeletionOfStorageStockPoint,
  InclusionOfInsecticidePesticideFormulation,
  InclusionOfInsecticidePesticideTechnical,
  InclusionOfResponsibleAndLegalPerson,
  InclusionOfStorageStockPoint,
  InclusionOrDeletionOfChemist,
} from "@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface";
import { ManufactureInclusionOfChemist } from "../manufacturing/manufacturingOptions/InclusionOfChemist";
import { ManufactureInclusionOfInsecticideOrPesticidesFormulations } from "../manufacturing/manufacturingOptions/InclusionOfInsecticideOrPesticideFormulation";
import { InclusionOfResponsiblePersonAndLegalForm } from "../manufacturing/manufacturingOptions/inclusionOfPersonResponsibleAndLegal";
import { InclusionOfMarketerInTheLicense } from "../manufacturing/manufacturingOptions/inclusionOfMarketer";
import { DeletionOfMfgMarketerLicense, InclusionOfMarketerLicense } from "@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation";
import { ManufactureDeletionOfInsecticideOrPesticidesFormulations } from "../manufacturing/manufacturingOptions/DeletionOfInsecticidesOrPesticidesOfFormulation";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { DeletionOfStorageStockPointForm } from "../manufacturing/manufacturingOptions/deletionOfStorageStockPoint";
import { DeletionOfChemist } from "../manufacturing/manufacturingOptions/deletionOfChemist";
import { DeletionOfResponsibleAndLegalPersonForm } from "../manufacturing/manufacturingOptions/deletionOfResponsibleAndLegalPerson";
import { LeaveLicenseAmendmentType } from "@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface";
import { BioPesticdesChangeOfFirmNameOrAddresss } from "../bio-pesticides/bio-pesticides-options/ChangeOfFirmOrAddress";
import { de } from "date-fns/locale";
import { DeletionOfMarketerInTheLicense } from "../manufacturing/manufacturingOptions/deletionOfMarketer";

export default function LeaveLicenseAmendmentForm({
  onNext,
  amendmentApplication,
}: {
  onNext: (data: Partial<LeaveLicenseAmendmentType>, isReset?: boolean) => void;
  amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) {
  const [selectedAmendment, setSelectedAmendment] = useState<string | null>(
    null
  );

  function getSchema(selectedAmendment: string) {
    switch (selectedAmendment) {
      case BioPesticidesAendments.CHANGE_OF_FIRM_NAME_OR_PREMISES:
        return changeOfFirmNameOrPremisesSchema;
      case BioPesticidesAendments.INCLUSION_OF_STORAGE_STOCK_POINT:
        return inclusionOfStorageStockPointSchema;
      case BioPesticidesAendments.DELETION_OF_STORAGE_STOCK_POINT:
        return deletionOfStorageStockPointSchema;
      case BioPesticidesAendments.INCLUSION_OF_CHEMIST:
        return inclusionOfChemistSchema;
      case BioPesticidesAendments.INCLUSION_OF_PESTICIDES:
        return inclusionOfInsecticidePesticideFormulationSchema;
      case BioPesticidesAendments.INCLUSION_OF_PERSON_RESPONSIBLE:
        return inclusionOfResponsibleAndLegalPersonSchema;
      case BioPesticidesAendments.INCLUSION_OF_MARKETER_LICENSE:
        return inclusionOfMarketerLicenseSchema;
      case BioPesticidesAendments.DELETION_OF_MARKETER_LICENSE:
        return deletionOfMarketerLicenseSchema;
      case BioPesticidesAendments.DELETION_OF_PESTICIDES:
        return deletionOfInsecticidePesticideFormulationSchema;
      case BioPesticidesAendments.DELETION_OF_CHEMIST:
        return deletionOfChemistSchema;
      case BioPesticidesAendments.DELETION_OF_PERSON_RESPONSIBLE:
        return deletionOfResponsibleAndLegalPersonSchema;
      default:
        return changeOfFirmNameOrPremisesSchema;
    }
  }

  const form = useForm({
    mode: "all",
    resolver: zodResolver(getSchema(selectedAmendment || "")),
  });
  const { handleSubmit, reset, setValue } = form;

  const onSubmit = (data: Partial<LeaveLicenseAmendmentType>) => {
    console.log("Form submitted successfully:", data);
    const firmType = data.firmType || selectedAmendment;

    const completeData = {
      firmType: firmType || "",
      changeOfFirmNameOrPremises: {},
      inclusionOfStorageStockPoint: {},
      deletionOfStorageStockPoint: {},
      inclusionOfPesticide: {},
      deletionOfPesticide: {},
      inclusionOfChemist: {},
      deletionOfChemist: {},
      inclusionOfResponsibleAndLegalPerson: {},
      deletionOfResponsibleAndLegalPerson: {},
      inclusionOfMarketerLicense: {},
      deletionOfMarketerLicense: {},
      challanDetails: {},
    };

    // Assign the relevant amendment data from the form based on firmType
    switch (firmType) {
      case BioPesticidesAendments.CHANGE_OF_FIRM_NAME_OR_PREMISES:
        completeData.changeOfFirmNameOrPremises =
          data.changeOfFirmNameOrPremises || ({} as ChangeOfFirmNameOrPremises);
        break;
      case BioPesticidesAendments.INCLUSION_OF_STORAGE_STOCK_POINT:
        completeData.inclusionOfStorageStockPoint =
          data.inclusionOfStorageStockPoint ||
          ({} as InclusionOfStorageStockPoint);
        break;
      case BioPesticidesAendments.DELETION_OF_STORAGE_STOCK_POINT:
        completeData.deletionOfStorageStockPoint =
          data.deletionOfStorageStockPoint ||
          ({} as DeletionOfStorageStockPoint);
        break;
      case BioPesticidesAendments.INCLUSION_OF_CHEMIST:
        completeData.inclusionOfChemist =
          data.inclusionOfChemist || ({} as InclusionOrDeletionOfChemist);
        break;
      case BioPesticidesAendments.INCLUSION_OF_PESTICIDES:
        completeData.inclusionOfPesticide =
          data.inclusionOfPesticide ||
          ({} as InclusionOfInsecticidePesticideFormulation);
        break;
      case BioPesticidesAendments.INCLUSION_OF_PERSON_RESPONSIBLE:
        completeData.inclusionOfResponsibleAndLegalPerson =
          data.inclusionOfResponsibleAndLegalPerson ||
          ({} as InclusionOfResponsibleAndLegalPerson);
        break;
      case BioPesticidesAendments.INCLUSION_OF_MARKETER_LICENSE:
        completeData.inclusionOfMarketerLicense =
          data.inclusionOfMarketerLicense || ({} as InclusionOfMarketerLicense);
        break;
      case BioPesticidesAendments.DELETION_OF_MARKETER_LICENSE:
        completeData.deletionOfMarketerLicense =
          data.deletionOfMarketerLicense || ({} as DeletionOfMfgMarketerLicense);
        break;
      case BioPesticidesAendments.DELETION_OF_PESTICIDES:
        completeData.deletionOfPesticide =
          data.deletionOfPesticide ||
          ({} as DeletionOfInsecticidePesticideFormulation);
      case BioPesticidesAendments.DELETION_OF_CHEMIST:
        completeData.deletionOfChemist =
          data.deletionOfChemist || ({} as InclusionOrDeletionOfChemist);
      default:
        break;
    }

    // Pass the complete data with nullified fields to onNext
    onNext(completeData as LeaveLicenseAmendmentType);
  };

  const handleDropdownChange = (e: { target: { value: string } }) => {
    const value = e.target.value as BioPesticidesAendments;
    setSelectedAmendment(value);
    setValue("firmType", value);
  };

  const onerror = (errors: unknown) => {
    console.log("errors amendement", errors)
  };
  useEffect(() => {
    if (amendmentApplication?.amendmentData) {
      // Reset the form only if amendmentData is not null
      reset({
        ...form.getValues(),
        firmType: amendmentApplication?.amendmentData?.firmType,
        changeOfFirmNameOrPremises:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.changeOfFirmNameOrPremises || {},
        inclusionOfStorageStockPoint:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.inclusionOfStorageStockPoint || {},
        deletionOfStorageStockPoint:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.deletionOfStorageStockPoint || {},
        inclusionOfPesticide:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.inclusionOfPesticide || {},
        deletionOfPesticide:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.deletionOfPesticide || {},
        inclusionOfChemist:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.inclusionOfChemist || {},
        deletionOfChemist:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.deletionOfChemist || {},
        inclusionOfResponsibleAndLegalPerson:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.inclusionOfResponsibleAndLegalPerson || {},
        deletionOfResponsibleAndLegalPerson:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.deletionOfResponsibleAndLegalPerson || {},
        inclusionOfMarketerLicense:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.inclusionOfMarketerLicense || {},
        deletionOfMarketerLicense:
          (amendmentApplication?.amendmentData as LeaveLicenseAmendmentType)
            ?.deletionOfMarketerLicense || {},
        challanDetails:
          amendmentApplication?.amendmentData?.challanDetails || {},
      });
      setSelectedAmendment(amendmentApplication?.amendmentData?.firmType);
    }
  }, [amendmentApplication?.amendmentData, reset]);
  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit, onerror)}>
        <div className="container my-10">
          <div className="mb-4">
            <Text className="text-left text-[#0B5F72] text-2xl font-bold">
              Pesticide Leave license amendments
            </Text>
          </div>
          <OlmsDropdownField
            control={form.control}
            name="firmType"
            label="Amendment Type"
            items={BioPesticdesAmendmentDropDown}
            placeholder="Choose Amendment"
            onChange={handleDropdownChange}
          />

          {selectedAmendment ===
            BioPesticidesAendments.CHANGE_OF_FIRM_NAME_OR_PREMISES && (
            <BioPesticdesChangeOfFirmNameOrAddresss
              amendmentApplication={amendmentApplication}
              form={form}
            />
          )}
          {selectedAmendment ===
            BioPesticidesAendments.INCLUSION_OF_STORAGE_STOCK_POINT && (
            <InclusionOfStorageStockPointForm
              form={form}
              amendmentApplication={amendmentApplication}
            />
          )}
          {selectedAmendment ===
            BioPesticidesAendments.INCLUSION_OF_CHEMIST && (
            <ManufactureInclusionOfChemist
              form={form}
              amendmentApplication={amendmentApplication}
            />
          )}
          {selectedAmendment ===
            BioPesticidesAendments.INCLUSION_OF_PESTICIDES && (
            <ManufactureInclusionOfInsecticideOrPesticidesFormulations
              form={form}
              amendmentApplication={amendmentApplication}
            />
          )}
          {selectedAmendment ===
            BioPesticidesAendments.INCLUSION_OF_PERSON_RESPONSIBLE && (
            <InclusionOfResponsiblePersonAndLegalForm
              form={form}
              amendmentApplication={amendmentApplication}
            />
          )}
          {selectedAmendment ===
            BioPesticidesAendments.INCLUSION_OF_MARKETER_LICENSE && (
            <InclusionOfMarketerInTheLicense
              form={form}
              amendmentApplication={amendmentApplication}
            />
          )}
          {selectedAmendment ===
            BioPesticidesAendments.DELETION_OF_MARKETER_LICENSE && (
            <DeletionOfMarketerInTheLicense
              form={form}
              amendmentApplication={amendmentApplication}
            />
          )}
          {selectedAmendment ===
            BioPesticidesAendments.DELETION_OF_PESTICIDES &&
            ((amendmentApplication?.formData as BioPesticidesFormData)
              ?.cibrcDetails?.length > 1 ? (
              <ManufactureDeletionOfInsecticideOrPesticidesFormulations
                form={form}
                amendmentApplication={amendmentApplication}
              />
            ) : (
              <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                This license has only one insecticide/pesticide unit and cannot
                be deleted
              </Text>
            ))}
          {selectedAmendment ===
            BioPesticidesAendments.DELETION_OF_STORAGE_STOCK_POINT &&
            ((amendmentApplication?.formData as BioPesticidesFormData)
              ?.storageAddress ? (
              <DeletionOfStorageStockPointForm
                form={form}
                amendmentApplication={amendmentApplication}
              />
            ) : (
              <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                This license has only one storage/processing unit and cannot be
                deleted
              </Text>
            ))}
          {selectedAmendment === BioPesticidesAendments.DELETION_OF_CHEMIST &&
            ((amendmentApplication?.formData as BioPesticidesFormData)
              ?.chemistQualification?.length > 1 ? (
              <DeletionOfChemist
                form={form}
                amendmentApplication={amendmentApplication}
              />
            ) : (
              <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                This license has only one Chemist and cannot be deleted
              </Text>
            ))}
          {selectedAmendment ===
            BioPesticidesAendments.DELETION_OF_PERSON_RESPONSIBLE &&
            ((amendmentApplication?.formData as BioPesticidesFormData)
              ?.responsiblePersonQualification ? (
              <DeletionOfResponsibleAndLegalPersonForm
                form={form}
                amendmentApplication={amendmentApplication}
              />
            ) : (
              <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                This license has only one Responsible Person and cannot be deleted
              </Text>
            ))}

          <div className="flex justify-between mb-52 items-center w-full">
            <Button
              type="button"
              onClick={() => redirect("/applicant/my-licence")}
              className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
              style={{
                background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
              }}
            >
              <span className="flex-grow text-center">Back</span>
            </Button>

            {selectedAmendment && selectedAmendment?.length > 0 && (
              <Button
                type="submit"
                className="w-48 h-14 bg-olms-linear-gradient text-white text-xl mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                style={{
                  background:
                    "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                }}
              >
                <span className="flex-grow text-center">Next</span>
                <ChevronRight style={{ width: "30px", height: "30px" }} />
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
