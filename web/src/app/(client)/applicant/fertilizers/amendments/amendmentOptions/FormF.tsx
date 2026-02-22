import React, { useEffect, useRef } from "react";
import { UseFormReturn } from "react-hook-form";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { FertilizersSubcategory } from "@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface";

export function FormF({
    form,
    namePrefix,
    fertilizerCategories,
}: {
    form: UseFormReturn<any>;
    namePrefix: string;
    fertilizerCategories: FertilizersSubcategory[];
}) {
    const { watch, setValue } = form;

    const formFOptions = fertilizerCategories
        .filter((category) => ['NPK granulated mixture fertiliser', 'AP mixtures of micronutrients'].includes(category.name))
        .map((category) => ({
            value: category.name,
            label: category.name,
        }));

    const category = watch(`${namePrefix}.category`);
    const selectedCategory = fertilizerCategories.find((cat) => cat.name === category);
    const gradeItems = selectedCategory
        ? selectedCategory.grades?.map((grade) => ({
            label: grade.name,
            value: grade.id,
        }))
        : [];
    const allGradeItems =
        gradeItems && gradeItems.length > 0
            ? [...gradeItems]
            : [];

    const handleSubOptionsSelect = (values: string[]) => {
        const category = watch(`${namePrefix}.category`) as string | undefined;
        const grades = watch(`${namePrefix}.gradeAndComposition`) as string[] | undefined;

        if (!category) {
            setValue(`${namePrefix}.gradeAndComposition`, [], { shouldValidate: true });
            return;
        }

        const selectedCategory = fertilizerCategories.find((cat) => cat.name === category);
        const allOptions = selectedCategory ? selectedCategory.grades?.map((grade) => grade.id) || [] : [];

        if (values.includes('All')) {
            const allSelected = allOptions.every((option) => grades?.includes(option));
            if (allSelected) {
                setValue(`${namePrefix}.gradeAndComposition`, [], {
                    shouldValidate: true,
                });
            } else {
                setValue(`${namePrefix}.gradeAndComposition`, allOptions, {
                    shouldValidate: true,
                });
            }
        } else {
            setValue(
                `${namePrefix}.gradeAndComposition`,
                values as string[],
                { shouldValidate: true }
            );
        }
    };

    const isInitialRender = useRef(true);
    const prevCategoryRef = useRef<string | undefined>(undefined);

    useEffect(() => {
        if (isInitialRender.current) {
            isInitialRender.current = false;
            prevCategoryRef.current = category;
            return;
        }
        if (category && category !== prevCategoryRef.current) {
            const currentGradeTypes = watch(`${namePrefix}.gradeAndComposition`) || [];

            if (currentGradeTypes.length > 0) {
                setValue(`${namePrefix}.gradeAndComposition`, [], { shouldValidate: false });
            }
        }
        prevCategoryRef.current = category;
    }, [category, setValue, watch, namePrefix]);

    return (
        <div className="border-2 border-[#D3D3D3] rounded-lg p-4 bg-white mt-4 grid grid-cols-2 gap-x-8">
            <OlmsDropdownField
                control={form.control}
                name={`${namePrefix}.category`}
                label="Fertilizer Category"
                items={formFOptions}
                placeholder="Select Category"
            />
            <OLMSMultiSelectDropdown
                control={form.control}
                name={`${namePrefix}.gradeAndComposition`}
                label="Select Grade & Composition"
                items={allGradeItems}
                placeholder="Select Grade & Composition"
                onChange={(values) =>
                    handleSubOptionsSelect(values)
                }
            />
        </div>
    );
}
