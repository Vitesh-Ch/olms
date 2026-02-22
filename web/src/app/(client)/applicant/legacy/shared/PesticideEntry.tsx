"use client";
import React, { useEffect, useMemo } from "react";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import { UseFormReturn, useFormContext } from "react-hook-form";
import Pesticides from "@/sharedlocations/pesticidesData.json";
import { Text } from "@/components/ui/typography";
import { DatePickerViews } from "@/components/DatePicker";
import BannedListPesticides from "@/sharedlocations/bannedListPesticides.json";
import { DropdownItem } from "@/components/utils/dropdown-options";

export function PesticideEntry({
  index,
  namePrefix,
  form,
  isBioPesticide = false,
}: {
  index: number;
  namePrefix: string;
  form: UseFormReturn<any>;
  isBioPesticide?: boolean;
}) {
  const { watch } = useFormContext();

  const pesticidesOption =
    watch(`${namePrefix}.${index}.pesticidesOption`) ?? "";
  const selectedCategory =
    watch(`${namePrefix}.${index}.pesticidesCategory`) ?? "";
  const validtypes: DropdownItem[] = [
    { value: "date", label: "Date" },
    { value: "permanent", label: "Permanent" },
  ];
  const selectedTypeValidity = watch(`${namePrefix}.${index}.validityType`);

  useEffect(() => {
    if (selectedTypeValidity) {
      form.setValue(`${namePrefix}.${index}.validity`, "", {
        shouldValidate: true,
      });
    }
  }, [selectedTypeValidity, form, namePrefix, index]);

  // Filter subCategoryData based on isBioPesticide
  const subCategoryData = useMemo(() => {
    const categories = isBioPesticide
      ? ["BIO-INSECTICIDES", "BIO-FUNGICIDES"]
      : Pesticides.pesticides.map((item) => item.name);
    return categories.map((name) => ({
      value: name,
      label: name,
    }));
  }, [isBioPesticide]);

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

  // Clear category and name when switching to bio-pesticide mode
  useEffect(() => {
    if (isBioPesticide && pesticidesOption === "dropdown") {
      // Reset category to ensure it's a valid bio-pesticide category
      if (
        selectedCategory !== "BIO-INSECTICIDES" &&
        selectedCategory !== "BIO-FUNGICIDES"
      ) {
        form.setValue(`${namePrefix}.${index}.pesticidesCategory`, "", {
          shouldValidate: true,
        });
        form.setValue(`${namePrefix}.${index}.name`, "", {
          shouldValidate: true,
        });
      }
    }
  }, [
    isBioPesticide,
    pesticidesOption,
    selectedCategory,
    form,
    namePrefix,
    index,
  ]);

  const bannedList = watch(`${namePrefix}.${index}.name`);

  // Check if the insecticide is in the banned list
  const isBanned =
    bannedList &&
    (BannedListPesticides.pesticidesBannedInIndia.bannedForManufactureImportAndUse.includes(
      bannedList
    ) ||
      BannedListPesticides.pesticidesBannedInIndia.bannedForUseButManufacturedForExport.includes(
        bannedList
      ));

  return (
    <div className="p-3 w-full mt-4">
      <Text className="text-md font-semibold text-olms-primary-black mb-2">
        Pesticide {index + 1}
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
          onChange={(e) => {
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
                  // disabled={isBioPesticide && subCategoryData.length === 0}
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
          name={`${namePrefix}.${index}.registrationNo`}
          label="Registration number"
          placeholder="Registration number"
        />
        <DatePickerViews
          control={form.control}
          name={`${namePrefix}.${index}.dateOfLicenseIssue`}
          label="CIB & RC issue"
          hideFutureDates={true}
          views={["year", "month", "day"]}
          placeHolder="CIB & RC issue"
        />
        <OlmsDropdownField
          control={form.control}
          name={`${namePrefix}.${index}.validityType`}
          items={validtypes}
          label="Validity"
        />
        {selectedTypeValidity === "date" && (
          <DatePickerViews
            control={form.control}
            name={`${namePrefix}.${index}.validity`}
            label="CIB & RC validity"
            views={["year", "month", "day"]}
            placeHolder="CIB & RC validity"
          />
        )}
      </div>
    </div>
  );
}
