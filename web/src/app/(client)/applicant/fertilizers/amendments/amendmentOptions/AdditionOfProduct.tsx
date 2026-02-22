import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { useEffect, useState } from 'react';
import { FieldValues, Path, useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { findAllFertilizersCategories, getGradesBySubCategoryId } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { DropdownItem } from '@/components/utils/dropdown-options';

type AdditionOfProductProps<T extends FieldValues> = {
    name: Path<T>;
    form: UseFormReturn<T>;
    index: number;
    amendmentApplication: FertilizerApplicationDataType;
};

const AdditionOfProduct = <T extends FieldValues>({
    name,
    form,
    index,
    amendmentApplication,
}: AdditionOfProductProps<T>) => {
    const [subcategories, setSubcategories] = useState<FertilizersSubcategory[]>([]);
    const [gradeOptionsMap, setGradeOptionsMap] = useState<Record<string, DropdownItem[]>>({});

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const result = await findAllFertilizersCategories(true);
                if (result) {
                    const a2LicenseCategories = result.find((item) => item.name === 'ManufacturingA2License')?.subcategories || [];
                    setSubcategories(a2LicenseCategories);
                }
            } catch (error) {
                console.error('Error fetching A2 license categories:', error);
            }
        };
        fetchCategories();
    }, []);

    const { watch, setValue } = useFormContext<T>();

    const category = watch(`${name}.nameOfProduct` as Path<T>);
    const allProducts = watch() as any;

    const selectedProducts = (allProducts?.additionOfA2Products?.productDetails || [])
        .map((p: any) => p?.nameOfProduct)
        .filter(Boolean);

    useEffect(() => {
        const nameOfProduct = amendmentApplication?.amendmentData?.additionOfA2Products?.productDetails?.[index]?.nameOfProduct;
        const selectedGrades = amendmentApplication?.amendmentData?.additionOfA2Products?.productDetails?.[index]?.chooseGrades || [];

        if (category === nameOfProduct && selectedGrades.length > 0) {
            const selectedSubcategory = subcategories.find((sub) => sub.name === nameOfProduct);
            if (selectedSubcategory && nameOfProduct && !gradeOptionsMap[nameOfProduct]) {
                fetchGrades(selectedSubcategory.id, nameOfProduct);
            }
            setValue(`${name}.chooseGrades` as Path<T>, selectedGrades as any, { shouldValidate: true });
        } else {
            setValue(`${name}.chooseGrades` as Path<T>, [] as any, { shouldValidate: true });
        }
    }, [category, setValue, name, amendmentApplication, subcategories, gradeOptionsMap]);

    const categoryItems = subcategories
        .filter((subcat) => !selectedProducts.includes(subcat.name) || subcat.name === category)
        .map((subcat) => ({
            label: subcat.name,
            value: subcat.name,
        }));

    const fetchGrades = async (categoryId: string, categoryName: string) => {
        try {
            const grades = await getGradesBySubCategoryId(categoryId);
            const gradeOptions = grades.map((grade) => ({
                label: grade.label,
                value: grade.key,
            }));
            setGradeOptionsMap((prev) => ({
                ...prev,
                [categoryName]: [{ label: 'All', value: 'All' }, ...gradeOptions],
            }));
        } catch (error) {
            console.error(`Error fetching grades for ${categoryName}:`, error);
        }
    };

    const handleCategorySelect = (value: string) => {
        const selectedSubcategory = subcategories.find((sub) => sub.name === value);
        if (selectedSubcategory) {
            fetchGrades(selectedSubcategory.id, value);
            setValue(`${name}.chooseGrades` as Path<T>, [] as any, { shouldValidate: true });
        }
    };

    const handleGradeSelect = (values: string[]) => {
        const allOptions = gradeOptionsMap[category]
            ?.filter((item) => item.value !== 'All')
            .map((item) => item.value) || [];

        if (values.includes('All')) {
            const currentGrades = (watch(`${name}.chooseGrades` as Path<T>) || []) as string[];
            const allSelected = allOptions.every((option) => currentGrades.includes(option));
            if (allSelected) {
                setValue(`${name}.chooseGrades` as Path<T>, [] as any, { shouldValidate: true });
            } else {
                setValue(`${name}.chooseGrades` as Path<T>, allOptions as any, { shouldValidate: true });
            }
        } else {
            setValue(`${name}.chooseGrades` as Path<T>, values as any, { shouldValidate: true });
        }
    };

    return (
        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
            <Text className="font-semibold text-md text-black text-left mb-4">Product {index + 1}</Text>
            <div className="p-4 grid grid-cols-2 gap-8">
                <OlmsDropdownField
                    control={form.control}
                    name={`${name}.nameOfProduct` as Path<T>}
                    label="Select Product Category"
                    placeholder="Choose product category"
                    items={categoryItems}
                    onChange={(value) => {
                        const selectedValue = value.target.value;
                        handleCategorySelect(selectedValue);
                    }}
                />
                <OLMSMultiSelectDropdown
                    control={form.control}
                    name={`${name}.chooseGrades` as Path<T>}
                    label="Choose grade & composition"
                    items={gradeOptionsMap[category] || []}
                    placeholder="Choose grade & composition"
                    onChange={handleGradeSelect}
                />
            </div>
        </div>
    );
};

export default AdditionOfProduct;