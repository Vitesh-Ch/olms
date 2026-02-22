'use client';

import { UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import React from "react";
import { FertilizerApplicationDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import AdditionOfProduct from "./AdditionOfProduct";

export function AdditionOfA2ProductsForm({
    amendmentApplication,
    form,
}: {
    amendmentApplication: FertilizerApplicationDataType;
    form: UseFormReturn<any>;
}) {
    return (
        <div>
            <div className="mt-8 mb-16">
                <div className="mt-8">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        Product details
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                </div>
                <DynamicArrayInput
                    form={form}
                    name="additionOfA2Products.productDetails"
                    defaultValue={{
                        nameOfProduct: '',
                        chooseGrades: [] as string[],
                    }}
                    addButton={<span className="text-white">+ Add Product</span>}
                    title="Product"
                >
                    {(index) => (
                        <AdditionOfProduct form={form} name={`additionOfA2Products.productDetails.${index}`} index={index} amendmentApplication={amendmentApplication} />
                    )}
                </DynamicArrayInput>
            </div>
        </div>
    );
}