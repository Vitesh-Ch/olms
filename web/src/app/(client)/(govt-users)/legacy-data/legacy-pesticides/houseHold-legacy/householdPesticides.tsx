import React, { useMemo } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import { DatePickerViews } from "@/components/DatePicker";
import householdData from "@/sharedlocations/householdData.json";
import BannedListPesticides from "@/sharedlocations/bannedListPesticides.json";

export function HouseholdPesticidesLegacy({
  namePrefix,
  keyProp,
  headingText,
  form,
  index,
}: {
  namePrefix: string;
  keyProp?: string;
  headingText?: string;
  form: UseFormReturn<any>;
  index: number;
}) {
  const { watch, formState: { errors } } = useFormContext();

  const pesticidesApWatch = watch(`${namePrefix}`) || [];
  const pesticidesIndex = pesticidesApWatch.length - 1;
  const pesticidesEntry = pesticidesApWatch[pesticidesIndex] || {};
  const ispesticidesEntryValid =
    !!pesticidesEntry.name?.trim() &&
    !!pesticidesEntry.registrationNo?.trim() &&
    !!pesticidesEntry.dateOfLicenseIssue &&
    !!pesticidesEntry.pesticidesOption?.trim() &&
    !!pesticidesEntry.pesticidesCategory?.trim() &&
    !!pesticidesEntry.validity;

  const pesticidesOption = watch(
    `licenseData.householdInsecticideDetails.${index}.pesticidesOption`
  );
  const selectedCategory = watch(
    `licenseData.householdInsecticideDetails.${index}.pesticidesCategory`
  );
  const bannedList = watch(
    `licenseData.householdInsecticideDetails.${index}.nameOfInsecticide`
  );

  // Check if the insecticide is in the banned list
const isBanned = bannedList && (
  BannedListPesticides.pesticidesBannedInIndia.bannedForManufactureImportAndUse.includes(bannedList) ||
  BannedListPesticides.pesticidesBannedInIndia.bannedForUseButManufacturedForExport.includes(bannedList)
);

  const subCategoryData = useMemo(() => {
    if (!pesticidesOption) return [];

    return householdData.categories.map((item) => ({
      value: item.name,
      label: item.name,
    }));
  }, [pesticidesOption]);

  const productsData = useMemo(() => {
    if (!pesticidesOption || !selectedCategory) return [];

    const products = householdData.categories.find(
      (item) => item.name === selectedCategory
    );

    if (!products) return [];

    return products?.products.map((product) => ({
      value: product,
      label: product,
    }));
  }, [selectedCategory]);

  return (
    <div className="p-3 w-full mt-4">
      <Text className="text-md font-semibold text-olms-primary-black mb-2">
        Insecticide {index + 1}
      </Text>
      <div className="mb-3 mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsDropdownField
          control={form.control}
          name={`licenseData.householdInsecticideDetails.${index}.pesticidesOption`}
          label="Select Option"
          items={[
            { value: "text", label: "Enter Pesticides" },
            { value: "dropdown", label: "Choose Pesticides" },
          ]}
          placeholder="Select Option"
          onChange={(e) => {
            form.setValue(
              `licenseData.householdInsecticideDetails.${index}.pesticidesCategory`,
              ""
            );
            form.setValue(
              `licenseData.householdInsecticideDetails.${index}.nameOfInsecticide`,
              ""
            );
          }}
        />
        {pesticidesOption && (
          <>
            {pesticidesOption === "text" ? (
              <div>
                <OlmsFormInput
                  control={form.control}
                  name={`licenseData.householdInsecticideDetails.${index}.nameOfInsecticide`}
                  label="Name of the Insecticide"
                  placeholder="Name of the Insecticide"
                />
                {isBanned && (
                  <Text className="text-olms-secondary-red text-sm mt-1">
                    This Pesticide is banned
                  </Text>
                )}
              </div>
            ) : (
              <>
                <OlmsDropdownField
                  control={form.control}
                  name={`licenseData.householdInsecticideDetails.${index}.pesticidesCategory`}
                  label="Select Category"
                  items={subCategoryData}
                  placeholder="Select Category"
                />
                <div>
                  <OlmsDropdownField
                    control={form.control}
                    name={`licenseData.householdInsecticideDetails.${index}.nameOfInsecticide`}
                    label="Name of the Insecticide"
                    items={productsData}
                    placeholder="Name of the Insecticide"
                  />
                  {isBanned && (
                    <Text className="text-olms-secondary-red text-sm mt-1">
                      This Pesticide is banned
                    </Text>
                  )}
                </div>
              </>
            )}
          </>
        )}
        <OlmsFormInput
          control={form.control}
          name={`licenseData.householdInsecticideDetails.${index}.cibrcNumber`}
          label="CIB & RC Number"
          placeholder="CIB & RC Number"
        />
        <OlmsFormInput
          control={form.control}
          name={`licenseData.householdInsecticideDetails.${index}.nameOfManufacturer`}
          label="Name of the Manufacturer/Importer"
          placeholder="Name of the Manufacturer/Importer"
        />
        <OlmsFormInput
          control={form.control}
          name={`licenseData.householdInsecticideDetails.${index}.EndorsementCertificate`}
          label="Endorsement No of the Principal Certificate"
          placeholder="Endorsement No of the Principal Certificate"
        />
        <DatePickerViews
          control={form.control}
          name={`licenseData.householdInsecticideDetails.${index}.dateOfIssue`}
          label="Date of Issue"
          placeHolder="Date of Issue"
          hideFutureDates={true}
          views={["year", "month", "day"]}
        />
        <DatePickerViews
          control={form.control}
          name={`licenseData.householdInsecticideDetails.${index}.dateOfValidity`}
          label="Date of Validity"
          placeHolder="Date of validity"
          views={["year", "month", "day"]}
        />
      </div>
    </div>
  );
}