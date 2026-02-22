import React, { useMemo, useState } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import Pesticides from "@/sharedlocations/pesticidesData.json";
import { Text } from "@/components/ui/typography";
import BannedListPesticides from "@/sharedlocations/bannedListPesticides.json";
import { DropdownItem } from "@/components/utils/dropdown-options";
import { DatePickerViews } from "@/components/DatePicker";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";

export function SelfPesticidesForm({
  namePrefix,
  form,
  excludeDistrictsField = false,
  excludeAgreementField = false,
  disable,
}: {
  namePrefix: string;
  excludeDistrictsField?: boolean;
  excludeAgreementField?: boolean;
    form: UseFormReturn<any>;
  disable?: boolean;
}) {
  const {
    control,
    formState: { errors },
    watch
  } = useFormContext();

  const pesticidesOption =
    watch(`${namePrefix}.pesticidesOption`) ?? "";
  const selectedCategory =
    watch(`${namePrefix}.pesticidesCategory`) ?? "";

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
    `${namePrefix}.name`
  );
  const validtypes: DropdownItem[] = [
    { value: "date", label: "Date" },
    { value: "permanent", label: "Permanent" },
  ];
  const selectedTypeValidity = watch(`${namePrefix}.validityType`);
  // Check if the insecticide is in the banned list
const isBanned = bannedList && (
  BannedListPesticides.pesticidesBannedInIndia.bannedForManufactureImportAndUse.includes(bannedList) ||
  BannedListPesticides.pesticidesBannedInIndia.bannedForUseButManufacturedForExport.includes(bannedList)
);
  return (
    <div>
      <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsDropdownField
                  control={form.control}
                  name={`${namePrefix}.pesticidesOption`}
                  label="Selected Option"
                  placeholder="Select Option"
                  items={[
                    { value: "text", label: "Enter Pesticides" },
                    { value: "dropdown", label: "Choose Pesticides" },
                  ]}
                  onChange={() => {
                    form.setValue(`${namePrefix}.pesticidesCategory`, "");
                    form.setValue(`${namePrefix}.name`, "");
                  }}
                />
                {pesticidesOption && (
                  <>
                    {pesticidesOption === "text" ? (
                      <>
                       <OlmsFormInput
                        control={form.control}
                        name={`${namePrefix}.name`}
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
                          name={`${namePrefix}.pesticidesCategory`}
                          label="Select Category"
                          items={subCategoryData}
                          placeholder="Select Category"
                        />
                        <OlmsDropdownField
                          control={form.control}
                          name={`${namePrefix}.name`}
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
          control={control}
          name={`${namePrefix}.tradeName`}
          label="Trade Name"
          placeholder="Enter Trade Name"
          disable={disable}
        ></OlmsFormInput>

        <OlmsFormInput
          control={control}
          name={`${namePrefix}.cibrcRegistrationNo`}
          label="CIBRC Registration No."
          placeholder="Enter CIBRC Registration No."
          disable={disable}
        ></OlmsFormInput>

        <DatePickerViews
          control={control}
          name={`${namePrefix}.cibrcDateOfIssue`}
          label="CIB & RC Date of Issue"
          placeHolder={"CIB & RC Date of Issue"}
        />

                 <OlmsDropdownField
                  control={control}
                  name={`${namePrefix}.validityType`}
                  items={validtypes}
                  label="CIB & RC Validity"
                  placeholder="CIB & RC Validity"
                />
                {selectedTypeValidity === "date" && <DatePickerViews
                  control={control}
                  name={`${namePrefix}.licenseValidity`}
                  label="Validity"
                  views={["year", "month", "day"]}
                  placeHolder="Validity"
                /> }

        {!excludeAgreementField && (
          <OlmsFormInput
            control={control}
            name={`${namePrefix}.agreementPeriod`}
            label="Agreement Period"
            placeholder="Enter Agreement Period"
            disable={disable}
          ></OlmsFormInput>
        )}
        <div className="col-span-2">
        </div>
      </div>
    </div>
  );
}
