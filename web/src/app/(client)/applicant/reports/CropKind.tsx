import React, { useEffect } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import { CropVariety } from "./seeds/CropVariety";

export function CropKind({
  form,
  level,
  licenseId,
  subCategory,
  namePrefix,
}: {
  form: UseFormReturn<any>;
  level: Level;
  licenseId: string;
  subCategory: SubCategory;
  namePrefix: string;
}) {
  const { watch } = useFormContext();
  const openingStock = watch(`${namePrefix}.openingStock`);
  const quantityPurchased = watch(`${namePrefix}.quantityPurchased`);
  const totalQuantityImported = watch(`${namePrefix}.totalQuantityImported`);
  const totalCount = watch(`${namePrefix}.totalCount`);
  const totalQuantitySold = watch(`${namePrefix}.totalQuantitySold`);
  const totalQuantityExported = watch(`${namePrefix}.totalQuantityExported`);

  useEffect(() => {
    if (openingStock && quantityPurchased && totalQuantityImported) {
      form.setValue(
        `${namePrefix}.totalCount`,
        (
          Number(openingStock) +
          Number(quantityPurchased) +
          Number(totalQuantityImported)
        ).toString()
      );
    }
  }, [openingStock, quantityPurchased, totalQuantityImported]);

  useEffect(() => {
    if (totalCount && totalQuantitySold && totalQuantityExported) {
      form.setValue(
        `${namePrefix}.closingStock`,
        (
          Number(totalCount) -
          (Number(totalQuantitySold) + Number(totalQuantityExported))
        ).toString()
      );
    }
  }, [totalCount, totalQuantitySold, totalQuantityExported]);

  return (
    <div className="bg-white">
      <CropVariety
        form={form}
        level={level}
        licenseId={licenseId}
        subCategory={subCategory}
        namePrefix={namePrefix}
      />
      <div className="grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.openingStock`}
          label="Opening Stock"
          placeholder="Opening stock"
          type="number"
        />
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.quantityPurchased`}
          label="Quantity Purchased during the month"
          placeholder="Quantity purchased during the month"
          type="number"
        />
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.totalQuantityImported`}
          label="Total quantity imported"
          placeholder="Total quantity imported"
          type="number"
        />
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.totalCount`}
          label="Total"
          placeholder="Total"
          disable
          type="number"
        />
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.totalQuantitySold`}
          label="Total quantity sold"
          placeholder="Total quantity sold"
          type="number"
        />
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.totalQuantityExported`}
          label="Total quantity exported"
          placeholder="Total quantity exported"
          type="number"
        />
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.closingStock`}
          label="Closing stock"
          placeholder="Closing stock"
          type="number"
          disable
        />
      </div>
    </div>
  );
}
