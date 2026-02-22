import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { UseFormReturn, useFieldArray } from 'react-hook-form';
import React, { useEffect, useState } from 'react';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { ChevronUp, ChevronDown, ChevronDownIcon } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import DynamicProductCard from '../../applicant-form/DynamicProductCard';
import { useSearchParams } from 'next/navigation';
import { findAllFertilizersCategories, findAllOtherSubcategories, getGradesBySubCategoryId } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';

export function AdditionOfFertilizers({
    amendmentApplication,
    form,
    selectedTypes,
}: {
    amendmentApplication: FertilizerApplicationDataType;
    form: UseFormReturn<any>;
    selectedTypes: (subCategories: FertilizersSubcategory[]) => void
}) {
    const {
        control,
        formState: { errors },
        watch,
        setValue,
        trigger,
    } = form;

    const searchParams = useSearchParams();
    const id = searchParams.get("applicationId") ?? "";

    const application =
        (amendmentApplication?.amendmentData)?.additionOfFertilizers?.fertilizersType ?? [];

    const [cardOption, setCardOption] = useState(true);
    const [otherApcard, setOtherApcard] = useState(true);
    const [setCategories, setSetCategories] = useState<FertilizersSubcategory[]>([]);
    const [subOptionsMap, setSubOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
    const [otherSubOptionsMap, setOtherSubOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
    const [isExpanded, setIsExpanded] = useState(true);
    const [rawSubcategories, setRawSubcategories] = useState<FertilizersSubcategory[]>(application);
    const [setOtherCategories, setSetOtherCategories] = useState<FertilizersSubcategory[]>([]);

    const fertilizerTypes: FertilizersSubcategory[] = watch('additionOfFertilizers.fertilizersType') ?? rawSubcategories;

    useEffect(() => {
        selectedTypes(fertilizerTypes);
    }, [fertilizerTypes]);

    useEffect(() => {
        const initializeForm = async () => {
            const amendmentData = amendmentApplication?.amendmentData as FertilizersManufacturingLicenseAmendments;

            const initialData = {
                additionOfFertilizers: {
                    fertilizersType: amendmentData?.additionOfFertilizers?.fertilizersType || [],
                    productWithInAPStore: amendmentData?.additionOfFertilizers?.productWithInAPStore || [],
                    productWithOtherThanAP: amendmentData?.additionOfFertilizers?.productWithOtherThanAP || [],
                },
            };

            form.reset(initialData);
        };

        initializeForm();
    }, [amendmentApplication, form]);

    useEffect(() => {
        const fetchExistingGrades = async () => {
            const apProducts = watch('additionOfFertilizers.productWithInAPStore') || [];
            for (const product of apProducts) {
                const { category } = product;
                if (category && !subOptionsMap[category]) {
                    const selectedSubcategory = rawSubcategories.find((sub) => sub.name === category);
                    if (selectedSubcategory) {
                        await fetchGrades(selectedSubcategory.id, category, setSubOptionsMap);
                    }
                }
            }

            const otherProducts = watch('additionOfFertilizers.productWithOtherThanAP') || [];
            for (const product of otherProducts) {
                const { category } = product;
                if (category && !otherSubOptionsMap[category]) {
                    const selectedSubcategory = setOtherCategories.find((sub) => sub.name === category);
                    if (selectedSubcategory) {
                        await fetchGrades(selectedSubcategory.id, category, setOtherSubOptionsMap);
                    }
                }
            }
        };

        fetchExistingGrades();
    }, [watch, rawSubcategories, setOtherCategories, subOptionsMap, otherSubOptionsMap]);

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'additionOfFertilizers.productWithInAPStore',
    });

    const {
        fields: otherAp,
        append: appendOther,
        remove: removeOther,
    } = useFieldArray({
        control,
        name: 'additionOfFertilizers.productWithOtherThanAP',
    });

    const toggleExpanded = () => setIsExpanded((prev) => !prev);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await findAllFertilizersCategories(true);
                if (result) {
                    const FlicenseCategories = result.find((item) => item.name === "ManufacturingFLicense")?.subcategories;
                    if (FlicenseCategories) {
                        const allcategories = [{ id: 'All', name: "All", categoryId: 'All' }, ...FlicenseCategories];
                        setSetCategories(allcategories);
                        const res = await findAllOtherSubcategories();
                        setSetOtherCategories(res);
                    }
                }
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        const categories = watch('additionOfFertilizers.fertilizersType');
        if (categories) {
            setRawSubcategories(categories);
        }
    }, [watch('additionOfFertilizers.fertilizersType')]);

    const hasOtherStateFormulations = rawSubcategories.find((subCategory) => subCategory.name === 'Other State mixtures of micronutrients');
    const withinApFormulations =
        rawSubcategories.find((subCategory) => subCategory.name === 'NPK granulated mixture fertiliser') ||
        rawSubcategories.find((subCategory) => subCategory.name === 'AP mixtures of micronutrients');

    const getAvailableCategoryOptions = (currentIndex: number, fieldName: 'productWithInAPStore' | 'productWithOtherThanAP') => {
        const currentSelections = watch(`additionOfFertilizers.${fieldName}`) || [];
        const selectedCategories = currentSelections
            ?.filter((_: any, idx: number) => idx !== currentIndex)
            .map((item: { category: any }) => item.category);

        const filteredSubcategories = rawSubcategories.filter((sub) =>
            fieldName === 'productWithInAPStore'
                ? ['NPK granulated mixture fertiliser', 'AP mixtures of micronutrients'].includes(sub.name)
                : sub.name === 'Other State mixtures of micronutrients'
        );

        if (filteredSubcategories.some(item => item.name === 'Other State mixtures of micronutrients') && fieldName === 'productWithOtherThanAP') {
            return setOtherCategories.filter((sub) => !selectedCategories.includes(sub.name))
                .map((sub) => ({
                    label: sub.name,
                    value: sub.name,
                }));
        }

        return filteredSubcategories
            .filter((sub) => !selectedCategories.includes(sub.name))
            .map((sub) => ({
                label: sub.name,
                value: sub.name,
            }));
    };

    const handleCategorySelect = (value: string, index: number, fieldName: 'productWithInAPStore' | 'productWithOtherThanAP') => {
        setValue(`additionOfFertilizers.${fieldName}.${index}.category`, value, { shouldValidate: true });
        setValue(`additionOfFertilizers.${fieldName}.${index}.gradeAndComposition`, [], { shouldValidate: true });

        if (fieldName === 'productWithInAPStore') {
            const selectedSubcategory = rawSubcategories.find((sub) => sub.name === value);
            if (selectedSubcategory) {
                fetchGrades(selectedSubcategory.id, value, setSubOptionsMap);
            }
        }
        if (fieldName === 'productWithOtherThanAP') {
            const selectedSubcategory = setOtherCategories.find((sub) => sub.name === value);
            if (selectedSubcategory) {
                fetchGrades(selectedSubcategory.id, value, setOtherSubOptionsMap);
            }
        }
    };

    const fetchGrades = async (categoryId: string, subcategoryName: string, setMap: React.Dispatch<React.SetStateAction<Record<string, { label: string; value: string }[]>>>) => {
        try {
            const subcategories = await getGradesBySubCategoryId(categoryId);
            const grades = subcategories.map((grade) => ({
                label: grade.label,
                value: grade.key,
            }));
            setMap((prev) => ({
                ...prev,
                [subcategoryName]: [{ label: 'All', value: 'All' }, ...grades],
            }));
        } catch (error) {
            console.error('Error fetching grades:', error);
        }
    };

    const handleSubOptionsSelect = (values: string[], index: number, fieldName: 'productWithInAPStore' | 'productWithOtherThanAP') => {
        const category = watch(`additionOfFertilizers.${fieldName}.${index}.category`) as string | undefined;
        const gradeAndCompositions = watch(`additionOfFertilizers.${fieldName}.${index}.gradeAndComposition`) as string[] | undefined;
        const currentMap = fieldName === 'productWithInAPStore' ? subOptionsMap : otherSubOptionsMap;

        if (!category || !currentMap[category]) {
            setValue(`additionOfFertilizers.${fieldName}.${index}.gradeAndComposition`, [], { shouldValidate: true });
            return;
        }

        const allOptions = currentMap[category]
            .filter((item) => item.value !== 'All')
            .map((item) => item.value);

        if (values.includes('All')) {
            const allSelected = allOptions.every((option) => gradeAndCompositions?.includes(option));
            if (allSelected) {
                setValue(`additionOfFertilizers.${fieldName}.${index}.gradeAndComposition`, [], { shouldValidate: true });
            } else {
                setValue(`additionOfFertilizers.${fieldName}.${index}.gradeAndComposition`, allOptions, { shouldValidate: true });
            }
        } else {
            setValue(`additionOfFertilizers.${fieldName}.${index}.gradeAndComposition`, values, { shouldValidate: true });
        }
    };

    const handleAddProduct = async (fieldName: 'productWithInAPStore' | 'productWithOtherThanAP', appendFn: Function) => {
        const lastIndex = fields.length - 1;

        const isValid = await trigger([
            `additionOfFertilizers.productWithInAPStore.${lastIndex}.category`,
            `additionOfFertilizers.productWithInAPStore.${lastIndex}.gradeAndComposition`,
        ]);

        if (!isValid) return;

        const availableCategories = getAvailableCategoryOptions(fieldName === 'productWithInAPStore' ? fields.length : otherAp.length, fieldName);

        if (availableCategories.length > 0) {
            appendFn({
                category: '',
                gradeAndComposition: [] as string[],
            });
        }
    };

    const handleRemoveProduct = (index: number) => {
        remove(index);
    };

    const handleRemoveProductOtherAp = (index: number) => {
        removeOther(index);
    };

    useEffect(() => {
        if (fields.length === 0 && withinApFormulations) {
            append({
                category: '',
                gradeAndComposition: [] as string[],
            });
        }
    }, [fields.length, withinApFormulations, append]);

    useEffect(() => {
        if (otherAp.length === 0 && hasOtherStateFormulations) {
            appendOther({
                category: '',
                gradeAndComposition: [] as string[],
            });
        }
    }, [otherAp.length, hasOtherStateFormulations, appendOther]);

    const handleCheckboxChange = (item: FertilizersSubcategory, isChecked: boolean) => {
        let updatedCategories: FertilizersSubcategory[] = [...rawSubcategories];

        if (item.id === 'All') {
            updatedCategories = isChecked ? [] : setCategories.map(cat => ({
                id: cat.id,
                categoryId: cat.categoryId,
                name: cat.name,
            }));
        } else {
            if (isChecked) {
                updatedCategories = rawSubcategories.filter((v) => v.id !== item.id);
            } else {
                updatedCategories = [...rawSubcategories, {
                    id: item.id,
                    categoryId: item.categoryId,
                    name: item.name,
                }];
            }

            const allExceptAll = setCategories.filter(opt => opt.id !== 'All').map(opt => opt.id);
            const hasAllSelected = allExceptAll.every((val) => updatedCategories.some(cat => cat.id === id));

            if (hasAllSelected) {
                updatedCategories = [...updatedCategories.filter((val) => val.id !== 'All'), {
                    id: 'All',
                    categoryId: 'All',
                    name: 'All',
                }];
            } else {
                updatedCategories = updatedCategories.filter(val => val.id !== 'All');
            }
        }

        setRawSubcategories(updatedCategories);
        setValue('additionOfFertilizers.fertilizersType', updatedCategories, { shouldValidate: true });

        trigger('additionOfFertilizers.fertilizersType');
    };

    useEffect(() => {
        const currentSubcategories = (watch('additionOfFertilizers.fertilizersType') ?? []) as FertilizersSubcategory[]; // Use watch to get the latest value
        const isNPKSelected = currentSubcategories.some((item) => item.name === 'NPK granulated mixture fertiliser');
        const isAPMicroSelected = currentSubcategories.some((item) => item.name === 'AP mixtures of micronutrients');
        const isOtherState = currentSubcategories.some((item) => item.name === 'Other State mixtures of micronutrients');

        fields.forEach((_, index) => {
            const selectedCategory = watch(`additionOfFertilizers.productWithInAPStore.${index}.category`) as string;

            if (!isNPKSelected && selectedCategory === 'NPK granulated mixture fertiliser') {
                setValue(`additionOfFertilizers.productWithInAPStore.${index}.category`, '');
                setValue(`additionOfFertilizers.productWithInAPStore.${index}.gradeAndComposition`, []);
                remove(index);
            }
            if (!isAPMicroSelected && selectedCategory === 'AP mixtures of micronutrients') {
                setValue(`additionOfFertilizers.productWithInAPStore.${index}.category`, '');
                setValue(`additionOfFertilizers.productWithInAPStore.${index}.gradeAndComposition`, []);
                remove(index);
            }
        });

        if (!isOtherState) {
            otherAp.forEach((_, index) => {
                setValue(`additionOfFertilizers.productWithOtherThanAP.${index}.category`, '', { shouldValidate: true });
                setValue(`additionOfFertilizers.productWithOtherThanAP.${index}.gradeAndComposition`, [], { shouldValidate: true });
                removeOther(index);
            });
        }

    }, [watch('additionOfFertilizers.fertilizersType')]);

    return (
        <div>
            <div className="border rounded-xl shadow-sm mt-5">
                <button
                    type="button"
                    className="w-full flex justify-between items-center p-4 bg-gray-100 text-left font-semibold"
                    onClick={toggleExpanded}
                >
                    Type of Fertilizer
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>

                {isExpanded && (
                    <div className="p-4 space-y-3 bg-white">
                        {setCategories.map((item) => {
                            const isChecked = rawSubcategories.some((subCategory) => subCategory.id === item.id);

                            return (
                                <label key={item.id} className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        value={item.id}
                                        checked={isChecked}
                                        onChange={(e) => handleCheckboxChange(item, isChecked)}
                                        className="peer hidden"
                                    />
                                    <div
                                        className={`w-5 h-5 rounded border-2 flex items-center justify-center 
              ${isChecked ? 'bg-[#008F83] border-[#008F83]' : 'border-[#008F83]'}
              m-[2px]`}
                                    >
                                        {isChecked && (
                                            <svg
                                                className="w-3 h-3 text-white"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M5 13l4 4L19 7"
                                                />
                                            </svg>
                                        )}
                                    </div>
                                    <span>{item.name}</span>
                                </label>
                            );
                        })}
                        <p className="text-red-500 text-sm mt-2">
                            {errors.additionOfFertilizers &&
                                (errors.additionOfFertilizers as any)['fertilizersType']?.message?.toString()}
                        </p>
                    </div>
                )}
            </div>
            <div>
                <Text className="text-2xl font-normal text-olms-black mt-5">
                    Full particulars regarding specifications of the physical/granulated/special mixtures of fertilizers/organic
                    fertilisers/bio fertilizers for which the certificate is required & the raw materials used in making the
                    mixture
                    <span className="text-olms-secondary-red"> *</span>
                </Text>
            </div>
            <div className="mt-6 mb-6 p-6">
                <div className="flex flex-row gap-4 flex-wrap md:flex-nowrap">
                    {withinApFormulations && (
                        <div
                            className={`bg-white border-1 border-[#C1C1C1] rounded-[8px] w-full md:w-1/2 transition-all duration-300 ${cardOption ? 'h-auto' : 'h-[100px]'
                                }`}
                        >
                            <div className="border border-gray-300 rounded-md p-4 h-full min-h-[100px]">
                                <div
                                    className="flex justify-between items-center cursor-pointer"
                                    onClick={() => setCardOption(!cardOption)}
                                >
                                    <Text className="text-xl font-semibold">Andhra Pradesh Fertilizer Grades</Text>
                                    <ChevronDownIcon className="h-5 w-5 text-black" />
                                </div>

                                {cardOption && (
                                    <div className="mt-4 space-y-4">
                                        {fields.map((field, index) => {
                                            const selectedCategory = watch(`additionOfFertilizers.productWithInAPStore.${index}.category`);
                                            const selectedSubOptions = watch(`additionOfFertilizers.productWithInAPStore.${index}.gradeAndComposition`);
                                            const availableCategoryOptions = getAvailableCategoryOptions(index, 'productWithInAPStore');

                                            return (
                                                <DynamicProductCard
                                                    key={field.id}
                                                    index={index}
                                                    title="Product"
                                                    control={control}
                                                    options={availableCategoryOptions}
                                                    selectedCategory={selectedCategory}
                                                    subOptionsMap={subOptionsMap}
                                                    selectedSubOptions={selectedSubOptions as unknown as string[]}
                                                    onCategorySelect={(value) => handleCategorySelect(value, index, 'productWithInAPStore')}
                                                    onSubOptionsSelect={(values) => handleSubOptionsSelect(values, index, 'productWithInAPStore')}
                                                    onAddPress={() => handleAddProduct('productWithInAPStore', append)}
                                                    isAddVisible={
                                                        index === fields.length - 1}
                                                    namePrefix={`additionOfFertilizers.productWithInAPStore.${index}`}
                                                    onRemove={handleRemoveProduct}
                                                    isChangeColor={
                                                        index === fields.length - 1 &&
                                                        fields.every((_, i) => {
                                                            const category =
                                                                watch(
                                                                        `additionOfFertilizers.productWithInAPStore.${i}.category`
                                                                    );
                                                            const gradeAndComposition =
                                                                watch(
                                                                        `additionOfFertilizers.productWithInAPStore.${i}.gradeAndComposition`
                                                                    );
                                                            return (
                                                                category &&
                                                                gradeAndComposition &&
                                                                gradeAndComposition.length > 0
                                                            );
                                                        })
                                                    }
                                                    totalCount={fields.length}
                                                />
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {hasOtherStateFormulations && (
                        <div
                            className={`bg-white border-1 border-[#C1C1C1] rounded-[8px] w-full md:w-1/2 transition-all duration-300 ${otherApcard ? 'h-auto' : 'h-[100px]'
                                }`}
                        >
                            <div className="border border-gray-300 rounded-md p-4 h-full min-h-[100px]">
                                <div
                                    className="flex justify-between items-center cursor-pointer"
                                    onClick={() => setOtherApcard(!otherApcard)}
                                >
                                    <Text className="text-xl font-semibold">Other State Fertilizer Grades</Text>
                                    <ChevronDownIcon className="h-5 w-5 text-black" />
                                </div>

                                {otherApcard && (
                                    <div className="mt-4 space-y-4">
                                        {otherAp.map((item, index) => {
                                            const selectedCategory = watch(`additionOfFertilizers.productWithOtherThanAP.${index}.category`);
                                            const selectedSubOptions = watch(`additionOfFertilizers.productWithOtherThanAP.${index}.gradeAndComposition`);
                                            const availableCategoryOptions = getAvailableCategoryOptions(index, 'productWithOtherThanAP');

                                            return (
                                                <DynamicProductCard
                                                    key={item.id}
                                                    index={index}
                                                    title="Product"
                                                    control={control}
                                                    options={availableCategoryOptions}
                                                    selectedCategory={selectedCategory}
                                                    subOptionsMap={otherSubOptionsMap}
                                                    selectedSubOptions={selectedSubOptions as unknown as string[]}
                                                    onCategorySelect={(value) => handleCategorySelect(value, index, 'productWithOtherThanAP')}
                                                    onSubOptionsSelect={(values) => handleSubOptionsSelect(values, index, 'productWithOtherThanAP')}
                                                    onAddPress={() => handleAddProduct('productWithOtherThanAP', appendOther)}
                                                    isAddVisible={
                                                        index === otherAp.length - 1}
                                                    namePrefix={`additionOfFertilizers.productWithOtherThanAP.${index}`}
                                                    onRemove={handleRemoveProductOtherAp}
                                                    isChangeColor={
                                                        index === otherAp.length - 1 &&
                                                        otherAp.every((_: any, i: any) => {
                                                            const category =
                                                                watch(
                                                                        `additionOfFertilizers.productWithOtherThanAP.${i}.category`
                                                                    );
                                                            const gradeAndComposition =
                                                                watch(
                                                                        `additionOfFertilizers.productWithOtherThanAP.${i}.gradeAndComposition`
                                                                    );
                                                            return (
                                                                category && gradeAndComposition && gradeAndComposition.length > 0
                                                            );
                                                        })
                                                    }
                                                    totalCount={otherAp.length}
                                                />
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
