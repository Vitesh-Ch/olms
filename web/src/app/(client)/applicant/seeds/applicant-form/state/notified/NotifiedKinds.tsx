import React, { useEffect } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsFormInput } from "@/components/olmsInputField";
import { formatTitleCase } from "@/components/utils/helpers";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { ClassOfSeed, cropData } from "@/components/utils/dropdown-options";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import {DatePickerViews} from "@/components/DatePicker";

export function NotifiedKinds({
  namePrefix,
  form,
}: {
  namePrefix: string;
  form?: UseFormReturn<any>;
}) {
  const { control, watch, setValue, getValues } = useFormContext();
  const entries = watch(namePrefix) || [];

  const requiredFields = [
    "crop",
    "variety",
    "classOfSeed",
    "quantity",
    "billNo",
    "billDate",
    "universityDetails",
    "tagNo",
  ];

  const isLastEntryValid =
    entries.length === 0 ||
    requiredFields.every((field) => {
      const value = entries[entries.length - 1]?.[field];
      return value !== "" && value !== undefined && value !== null;
    });

  const calculatePermittedDate = (
    classOfSeed: string,
    purchaseDate: string | Date
  ) => {
    if (!classOfSeed || !purchaseDate) return undefined;

    const date = new Date(purchaseDate);
    if (isNaN(date.getTime())) return undefined;

    let yearsToAdd = 0;
    switch (classOfSeed) {
      case "BREEDER_SEED":
        yearsToAdd = 4;
        break;
      case "FOUNDATION_SEED":
        yearsToAdd = 3;
        break;
      case "CERTIFIED_SEED":
        yearsToAdd = 1;
        break;
      default:
        return undefined;
    }

    const resultDate = new Date(date);
    resultDate.setFullYear(date.getFullYear() + yearsToAdd);
    return resultDate;
  };

  useEffect(() => {
    entries.forEach((entry: any, index: number) => {
      const classOfSeed = getValues(`${namePrefix}.${index}.classOfSeed`);
      const billDate = getValues(`${namePrefix}.${index}.billDate`);

      if (classOfSeed && billDate) {
        const permittedDate = calculatePermittedDate(classOfSeed, billDate);
        if (permittedDate) {
          setValue(
            `${namePrefix}.${index}.permittedForSaleUpTo`,
            permittedDate,
            { shouldValidate: true }
          );
        } else {
          setValue(`${namePrefix}.${index}.permittedForSaleUpTo`, "", {
            shouldValidate: true,
          });
        }
      } else {
        setValue(`${namePrefix}.${index}.permittedForSaleUpTo`, "", {
          shouldDirty: true,
        });
      }
    });
  }, [JSON.stringify(entries)]);

  return (
    <div className="space-y-4">
      <DynamicArrayInput
        form={form}
        name={namePrefix}
        defaultValue={{
          crop: "",
          variety: "",
          classOfSeed: "",
          quantity: undefined,
          billNo: "",
          billDate: "",
          universityDetails: "",
          permittedForSaleUpTo: "",
        }}
        addButton={<span className="text-white">+ Add Notifed Kind</span>}
        disable={!isLastEntryValid}
        title={formatTitleCase(namePrefix)}
      >
        {(index: number) => (
          <div className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
            <Text className="text-md mb-4 text-left font-semibold text-black">
              Notified Kind {index + 1}
            </Text>

            <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
              <OlmsDropdownField
                control={control}
                name={`${namePrefix}.${index}.crop`}
                label="Name of the Crop"
                items={cropData}
                placeholder="Name of the Crop"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.variety`}
                label="Variety"
                placeholder="Variety"
              />
              <OlmsDropdownField
                control={control}
                items={ClassOfSeed}
                name={`${namePrefix}.${index}.classOfSeed`}
                label="Class Of Seed"
                placeholder="Class Of Seed"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.quantity`}
                label="Purchased Quantity(Kgs)"
                placeholder="Purchased Quantity(Kgs)"
                // type="number"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.billNo`}
                label="Bill No"
                placeholder="Bill Number"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.universityDetails`}
                label="Purchase from(Name of university/ any Govt Org)"
                placeholder="Purchase from(Name of university/ any Govt Org)"
              />
              <DatePickerViews
                control={control}
                name={`${namePrefix}.${index}.billDate`}
                label="Date of Purchase"
                placeHolder="Date of Purchase"
                hideFutureDates
              />
              <DatePickerViews
                control={control}
                name={`${namePrefix}.${index}.permittedForSaleUpTo`}
                label="Permitted for sale up to"
                disabled={true}
                placeHolder="Permitted for sale up to"

              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.tagNo`}
                label="Tag No"
                placeholder="Tag No"
              />
            </div>
          </div>
        )}
      </DynamicArrayInput>
    </div>
  );
}
