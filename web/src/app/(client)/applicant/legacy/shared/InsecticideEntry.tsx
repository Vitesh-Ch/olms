import React, { useMemo } from "react";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import { UseFormReturn, useFormContext } from "react-hook-form";
import Pesticides from "@/sharedlocations/pesticidesData.json";
import { Text } from "@/components/ui/typography";
import BannedListPesticides from "@/sharedlocations/bannedListPesticides.json";
import { DropdownItem } from "@/components/utils/dropdown-options";
import { DatePickerViews } from "@/components/DatePicker";

export function InsecticideEntry({
  index,
  namePrefix,
  form,
  disable,
}: {
  index: number;
  namePrefix: string;
  form: UseFormReturn<any>;
  disable?: boolean;
}) {
  const { watch } = useFormContext();

  const pesticidesOption =
    watch(`${namePrefix}.${index}.pesticidesOption`) ?? "";
  const selectedCategory =
    watch(`${namePrefix}.${index}.pesticidesCategory`) ?? "";

  const subCategoryData = useMemo(() => {
    return Pesticides.pesticides.map((item) => ({
      value: item.name,
      label: item.name,
    }));
  }, []);

  const productsData = useMemo(() => {
    const products = Pesticides.pesticides.find(
      (item) => item.name === selectedCategory
    );
    return products
      ? products.products.map((product) => ({
          value: product,
          label: product,
        }))
      : [];
  }, [selectedCategory]);

  const bannedList = watch(
    `${namePrefix}.${index}.name`
  );
  const validtypes: DropdownItem[] = [
    { value: "date", label: "Date" },
    { value: "permanent", label: "Permanent" },
  ];
  const selectedTypeValidity = watch(`${namePrefix}.${index}.validityType`);
  // Check if the insecticide is in the banned list
const isBanned = bannedList && (
  BannedListPesticides.pesticidesBannedInIndia.bannedForManufactureImportAndUse.includes(bannedList) ||
  BannedListPesticides.pesticidesBannedInIndia.bannedForUseButManufacturedForExport.includes(bannedList)
);

  return (
    <div className="p-3 w-full mt-4">
      <Text className="text-md font-semibold text-olms-primary-black mb-2">
        Insecticide {index + 1}
      </Text>
      <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsDropdownField
          control={form.control}
          name={`${namePrefix}.${index}.pesticidesOption`}
          label="Select Option"
          items={[
            { value: "text", label: "Enter Pesticides" },
            { value: "dropdown", label: "Choose Pesticides" },
          ]}
          placeholder="Select Option"
          onChange={() => {
            form.setValue(`${namePrefix}.${index}.pesticidesCategory`, "");
            form.setValue(`${namePrefix}.${index}.name`, "");
          }}
        />
        {pesticidesOption && (
          <>
            {pesticidesOption === "text" ? (
              <>
               <OlmsFormInput
                control={form.control}
                name={`${namePrefix}.${index}.name`}
                label="Name of the Insecticide"
                placeholder="Name of the Insecticide"
              />
              {isBanned && (
                <Text className="text-olms-secondary-red text-sm mt-1">
                  This Pesticide is banned
                </Text>
              )}
              </>
             
            ) : (
              <>
                <OlmsDropdownField
                  control={form.control}
                  name={`${namePrefix}.${index}.pesticidesCategory`}
                  label="Select Category"
                  items={subCategoryData}
                  placeholder="Select Category"
                />
                <OlmsDropdownField
                  control={form.control}
                  name={`${namePrefix}.${index}.name`}
                  label="Name of the Insecticide"
                  items={productsData}
                  placeholder="Name of the Insecticide"
                />
                 {isBanned && (
                  <Text className="text-olms-secondary-red text-sm mt-1">
                    This Pesticide is banned
                  </Text>
                )}
              </>
            )}
          </>
        )}
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.${index}.tradeName`}
          label="Trade Name"
          placeholder="Enter Trade Name"
          disable={disable}
        />
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.${index}.cibrcRegistrationNo`}
          label="CIBRC Registration No."
          placeholder="Enter CIBRC Registration No."
          disable={disable}
        />
         <OlmsDropdownField
          control={form.control}
          name={`${namePrefix}.${index}.validityType`}
          items={validtypes}
          label="Validity"
        />
        {selectedTypeValidity === "date" && <DatePickerViews
          control={form.control}
          name={`${namePrefix}.${index}.licenseValidity`}
          label="Validity"
          views={["year", "month", "day"]}
          placeHolder="Validity"
        /> }
      </div>
    </div>
  );
}
