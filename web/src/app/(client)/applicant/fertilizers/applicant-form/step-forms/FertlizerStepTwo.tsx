import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronDownIcon, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { z } from 'zod';
import DynamicProductCard from '../DynamicProductCard';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import {
    findAllFertilizersCategories,
    findAllOtherSubcategories,
    getGradesBySubCategoryId,
} from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';

export function FertilizerStepTwo({
    onNext,
    onPrevious,
    fertilizersApplication,
}: {
    onNext: (data: Partial<FertilizersManufacturingFLicenseFormData>) => void;
    onPrevious: () => void;
    fertilizersApplication: FertilizersManufacturingFLicenseApplication | LegacyFertilizerDetails;
}) {
    const [cardOption, setCardOption] = useState(true);
    const [otherApcard, setOtherApcard] = useState(true);
    const [setCategories, setSetCategories] = useState<FertilizersSubcategory[]>([]);
    const [subOptionsMap, setSubOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
    const [otherSubOptionsMap, setOtherSubOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
    const [noMatches, setNoMatches] = useState(false);
    const [isExpanded, setIsExpanded] = useState(true);
    const [setOtherCategories, setSetOtherCategories] = useState<FertilizersSubcategory[]>([]);

    const application =
        (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.fLicenseSubCategories ?? [];
    const npkData = (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.productWithInAPStore ?? [];
    const otherApData =
        (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.productWithOtherThanAP ?? [];

    const [rawSubcategories, setRawSubcategories] = useState<FertilizersSubcategory[]>(application);

    const _defaultValues: Partial<FertilizersManufacturingFLicenseFormData> = {
        fLicenseSubCategories: application,
        productWithInAPStore: npkData.length > 0 ? npkData : [{ category: '', gradeAndComposition: [] }],
        productWithOtherThanAP: otherApData.length > 0 ? otherApData : [{ category: '', gradeAndComposition: [] }],
    };

    const createProductDetailsSchema = (subcategory: string) => {
        let schema: z.ZodType<{
            category?: string | undefined;
            gradeAndComposition?: string[] | undefined;
        }> = z.object({
            category: z.string().optional(),
            gradeAndComposition: z.array(z.string()).optional(),
        });

        if (
            subcategory === 'NPK granulated mixture fertiliser' ||
            subcategory === 'AP mixtures of micronutrients' ||
            subcategory === 'Other State mixtures of micronutrients'
        ) {
            schema = schema
                .refine((data) => !!data.category, {
                    message: 'Please select a category',
                    path: ['category'],
                })
                .refine((data) => Array.isArray(data.gradeAndComposition) && data.gradeAndComposition.length > 0, {
                    message: 'Please select at least one grade and composition',
                    path: ['gradeAndComposition'],
                });
        }

        return schema;
    };

    const getSchema = (rawSubcategories: FertilizersSubcategory[]) => {
        const subcategories = Array.isArray(rawSubcategories) ? rawSubcategories : [];
        const hasNPKGranulated = subcategories?.find((subCategory) => subCategory.name === 'NPK granulated mixture fertiliser');
        const hasAPMicroNutrients = subcategories?.find((subCategory) => subCategory.name === 'AP mixtures of micronutrients');
        const hasOtherStateFormulations = subcategories?.find(
            (subCategory) => subCategory.name === 'Other State mixtures of micronutrients'
        );

        const npkSchema = createProductDetailsSchema('NPK granulated mixture fertiliser');
        const otherSchema = createProductDetailsSchema('Other State mixtures of micronutrients');

        const productWithInAPStore = z.array(npkSchema);

        const validatedInAPStore =
            hasNPKGranulated && hasAPMicroNutrients
                ? productWithInAPStore.refine(
                      (items) => {
                          const filled = items.filter(
                              (item) =>
                                  !!item.category &&
                                  Array.isArray(item.gradeAndComposition) &&
                                  item.gradeAndComposition.length > 0
                          );
                          return filled.length >= 2;
                      },
                      {
                          message: 'Please fill at least two valid products when both NPK and AP Micro Nutrients are selected.',
                          path: ['productWithInAPStore'],
                      }
                  )
                : productWithInAPStore;

        const schemas = {
            stepTwoAPSchema: z.object({
                productWithInAPStore: z.array(npkSchema),
            }),
            otherAPSchema: z.object({
                productWithOtherThanAP: z.array(otherSchema),
            }),
            fullSchema: z.object({
                productWithInAPStore: z.array(npkSchema),
                productWithOtherThanAP: z.array(otherSchema),
            }),
            validatedFullSchema: z.object({
                productWithInAPStore: validatedInAPStore,
                productWithOtherThanAP: z.array(otherSchema),
            }),
        };

        if (hasNPKGranulated && hasAPMicroNutrients && hasOtherStateFormulations) {
            return schemas.validatedFullSchema;
        } else if ((hasNPKGranulated || hasAPMicroNutrients) && hasOtherStateFormulations) {
            return schemas.fullSchema;
        } else if (hasNPKGranulated && hasOtherStateFormulations) {
            return schemas.stepTwoAPSchema;
        } else if (hasOtherStateFormulations) {
            return schemas.otherAPSchema;
        } else if (hasNPKGranulated && hasAPMicroNutrients) {
            return z.object({
                productWithInAPStore: validatedInAPStore,
            });
        } else if (hasNPKGranulated || hasAPMicroNutrients) {
            return schemas.stepTwoAPSchema;
        }
        return schemas.stepTwoAPSchema;
    };

    const form = useForm({
        resolver: zodResolver(getSchema(rawSubcategories)),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        setValue,
        watch,
        trigger,
        reset,
    } = form;

    useEffect(() => {
        if (fertilizersApplication) {
            reset(_defaultValues);
        }
    }, [fertilizersApplication, reset]);

    useEffect(() => {
        const fetchExistingGrades = async () => {
            const apProducts = watch('productWithInAPStore') || [];
            for (const product of apProducts) {
                const { category } = product;
                if (category && !subOptionsMap[category]) {
                    const selectedSubcategory = rawSubcategories.find((sub) => sub.name === category);
                    if (selectedSubcategory) {
                        await fetchGrades(selectedSubcategory.id, category, setSubOptionsMap);
                    }
                }
            }

            const otherProducts = watch('productWithOtherThanAP') || [];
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

    const onSubmit = async (data: Partial<FertilizersManufacturingFLicenseFormData>) => {
        data.fLicenseSubCategories = rawSubcategories.filter((item) => item.id !== 'All');

        const isNPKSelected = rawSubcategories.find((subCategory) => subCategory.name === 'NPK granulated mixture fertiliser');
        const isAPMicroSelected = rawSubcategories.find((subCategory) => subCategory.name === 'AP mixtures of micronutrients');
        const isOtherSelected = rawSubcategories.find(
            (subCategory) => subCategory.name === 'Other State mixtures of micronutrients'
        );

        if (!isNPKSelected && !isAPMicroSelected) {
            data.productWithInAPStore = [];
        }
        if (!isOtherSelected) {
            data.productWithOtherThanAP = [];
        }
        console.log('data in submit step two', data);
        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        if (rawSubcategories.length === 0) {
            setNoMatches(true);
        }
        console.log(errors);
    };

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'productWithInAPStore',
    });

    const {
        fields: otherAp,
        append: appendOther,
        remove: removeOther,
    } = useFieldArray({
        control,
        name: 'productWithOtherThanAP',
    });

    const hasOtherStateFormulations = Array.isArray(rawSubcategories)
        ? rawSubcategories.find((subCategory) => subCategory?.name === 'Other State mixtures of micronutrients')
        : undefined;

    const withinApFormulations = Array.isArray(rawSubcategories)
        ? rawSubcategories.find(
              (subCategory) =>
                  subCategory?.name === 'NPK granulated mixture fertiliser' ||
                  subCategory?.name === 'AP mixtures of micronutrients'
          )
        : undefined;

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

    const getAvailableCategoryOptions = (currentIndex: number, fieldName: 'productWithInAPStore' | 'productWithOtherThanAP') => {
        const currentSelections = watch(fieldName) || [];
        const selectedCategories = currentSelections.filter((_, idx) => idx !== currentIndex).map((item) => item.category);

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
        setValue(`${fieldName}.${index}.category`, value, { shouldValidate: true });
        setValue(`${fieldName}.${index}.gradeAndComposition`, [], { shouldValidate: true });

        // Fetch grades for the selected category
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

    const fetchGrades = async (
        categoryId: string,
        subcategoryName: string,
        setMap: React.Dispatch<React.SetStateAction<Record<string, { label: string; value: string }[]>>>
    ) => {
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

    const handleSubOptionsSelect = (
        values: string[],
        index: number,
        fieldName: 'productWithInAPStore' | 'productWithOtherThanAP'
    ) => {
        const category = watch(`${fieldName}.${index}.category`) as string | undefined;
        const currentMap = fieldName === 'productWithInAPStore' ? subOptionsMap : otherSubOptionsMap;

        if (!category || !currentMap[category]) {
            setValue(`${fieldName}.${index}.gradeAndComposition`, [], { shouldValidate: true });
            return;
        }

        const allOptions = currentMap[category].filter((item) => item.value !== 'All').map((item) => item.value);

        if (values.includes('All')) {
            const allSelected = allOptions.every((option) => values.includes(option));
            if (allSelected) {
                setValue(`${fieldName}.${index}.gradeAndComposition`, [], { shouldValidate: true });
            } else {
                setValue(`${fieldName}.${index}.gradeAndComposition`, allOptions, { shouldValidate: true });
            }
        } else {
            setValue(`${fieldName}.${index}.gradeAndComposition`, values, { shouldValidate: true });
        }
    };

    const handleAddProduct = async (fieldName: 'productWithInAPStore' | 'productWithOtherThanAP', appendFn: Function) => {
        const lastIndex = fieldName === 'productWithInAPStore' ? fields.length - 1 : otherAp.length - 1;

        const isValid = await trigger([`${fieldName}.${lastIndex}.category`, `${fieldName}.${lastIndex}.gradeAndComposition`]);

        if (!isValid) return;

        const availableCategories = getAvailableCategoryOptions(
            fieldName === 'productWithInAPStore' ? fields.length : otherAp.length,
            fieldName
        );
        if (availableCategories.length > 0) {
            appendFn({
                category: '',
                gradeAndComposition: [],
            });
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await findAllFertilizersCategories(true);
                if (result) {
                    const FlicenseCategories = result.find((item) => item.name === 'ManufacturingFLicense')?.subcategories as unknown as FertilizersSubcategory[];
                    if (FlicenseCategories) {
                        const allcategories = [{ id: 'All', name: 'All', categoryId: 'All' }, ...FlicenseCategories];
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
        const categories = watch('fLicenseSubCategories');
        if (categories) {
            setRawSubcategories(categories);
        }
    }, [watch('fLicenseSubCategories')]);

    useEffect(() => {
        const currentSubcategories = Array.isArray(watch('fLicenseSubCategories')) ? watch('fLicenseSubCategories') : [];
        const isNPKSelected = currentSubcategories?.some((item) => item?.name === 'NPK granulated mixture fertiliser');
        const isAPMicroSelected = currentSubcategories?.some((item) => item?.name === 'AP mixtures of micronutrients');
        const isOtherState = currentSubcategories?.some((item) => item?.name === 'Other State mixtures of micronutrients');

        // Filter and remove invalid fields from productWithInAPStore
        fields.forEach((_, index) => {
            const selectedCategory = watch(`productWithInAPStore.${index}.category`) as string;

            if (!isNPKSelected && selectedCategory === 'NPK granulated mixture fertiliser') {
                setValue(`productWithInAPStore.${index}.category`, '');
                setValue(`productWithInAPStore.${index}.gradeAndComposition`, []);
                remove(index);
            }
            if (!isAPMicroSelected && selectedCategory === 'AP mixtures of micronutrients') {
                setValue(`productWithInAPStore.${index}.category`, '');
                setValue(`productWithInAPStore.${index}.gradeAndComposition`, []);
                remove(index);
            }
        });

        // Handle productWithOtherThanAP
        if (!isOtherState) {
            otherAp.forEach((_, index) => {
                setValue(`productWithOtherThanAP.${index}.category`, '');
                setValue(`productWithOtherThanAP.${index}.gradeAndComposition`, []);
                removeOther(index);
            });
        }
    }, [watch('fLicenseSubCategories'), fields, otherAp, remove, removeOther, setValue, watch]);

    return (
        <div>
            <div className="border rounded-xl shadow-sm mt-5">
                <button
                    type="button"
                    className="w-full flex justify-between items-center p-4 bg-gray-100 text-left font-semibold"
                    onClick={() => setIsExpanded((prev) => !prev)}
                >
                    Type of the applicant
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>

                {isExpanded && (
                    <div className="p-4 space-y-3 bg-white">
                        {setCategories.map((item) => {
                            const isChecked = Array.isArray(rawSubcategories)
                                ? rawSubcategories.some((subCategory) => subCategory?.id === item.id)
                                : false;

                            return (
                                <label key={item.id} className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        value={item.id}
                                        checked={isChecked}
                                        onChange={() => {
                                            let updated: FertilizersSubcategory[] = [];

                                            if (item.id === 'All') {
                                                if (isChecked) {
                                                    updated = [];
                                                } else {
                                                    updated = setCategories.map((cat) => ({
                                                        id: cat.id,
                                                        categoryId: cat.categoryId,
                                                        name: cat.name,
                                                    }));
                                                }
                                            } else {
                                                if (isChecked) {
                                                    updated = rawSubcategories.filter((v) => v.id !== item.id);
                                                } else {
                                                    updated = [
                                                        ...rawSubcategories,
                                                        {
                                                            id: item.id,
                                                            categoryId: item.categoryId,
                                                            name: item.name,
                                                        },
                                                    ];
                                                }

                                                const allExceptAll = setCategories
                                                    .filter((opt) => opt.id !== 'All')
                                                    .map((opt) => opt.id);
                                                const hasAllSelected = allExceptAll.every((id) =>
                                                    updated.some((cat) => cat.id === id)
                                                );

                                                if (hasAllSelected) {
                                                    updated = [
                                                        ...updated.filter((val) => val.id !== 'All'),
                                                        {
                                                            id: 'All',
                                                            categoryId: 'All',
                                                            name: 'All',
                                                        },
                                                    ];
                                                } else {
                                                    updated = updated.filter((val) => val.id !== 'All');
                                                }
                                            }

                                            setNoMatches(false);
                                            setValue('fLicenseSubCategories', updated, { shouldValidate: true });
                                            setRawSubcategories(updated);
                                        }}
                                        className="peer hidden"
                                    />
                                    <div
                                        className={`w-5 h-5 rounded border-2 flex items-center justify-center 
                    ${isChecked ? 'bg-[#008F83] border-[#008F83]' : 'border-[#008F83]'}`}
                                    >
                                        {isChecked && (
                                            <svg
                                                className="w-3 h-3 text-white"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={3}
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                    <span className={`text-sm ${isChecked ? 'text-[#008F83] font-medium' : 'text-black'}`}>
                                        {item.name}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="mt-7 flex flex-row content-center items-center justify-between">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    {hasOtherStateFormulations && withinApFormulations ? (
                        <>
                            Product details for NPK granulated mixture fertiliser, AP mixtures of micronutrients & Other State
                            mixtures of micronutrients
                            <span className="text-olms-secondary-red">*</span>
                        </>
                    ) : hasOtherStateFormulations ? (
                        <>
                            Product details for Other State mixtures of micronutrients
                            <span className="text-olms-secondary-red">*</span>
                        </>
                    ) : withinApFormulations ? (
                        <>
                            Product details for NPK granulated mixture fertiliser
                            <span className="text-olms-secondary-red">*</span>
                        </>
                    ) : null}
                </Text>
            </div>

            {noMatches && <p style={{ color: 'red' }}>Please select at least one type of applicant.</p>}

            <div>
                <Text className="text-2xl font-semibold text-olms-black mt-5">
                    Full particulars regarding specifications of the physical/granulated/special mixtures of fertilizers/organic
                    fertilisers/bio fertilizers for which the certificate is required & the raw materials used in making the
                    mixture
                    <span className="text-olms-secondary-red"> *</span>
                </Text>
            </div>

            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                    <div className="mt-6 mb-6 p-6">
                        <div className="flex flex-row gap-4 flex-wrap md:flex-nowrap">
                            {withinApFormulations && (
                                <div
                                    className={`bg-white border-1 border-[#C1C1C1] rounded-[8px] w-full md:w-1/2 transition-all duration-300 ${cardOption ? 'h-auto' : 'h-[100px]'}`}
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
                                                {fields.map((field, index) => (
                                                    <DynamicProductCard
                                                        key={field.id}
                                                        index={index}
                                                        title="Product"
                                                        control={control}
                                                        options={getAvailableCategoryOptions(index, 'productWithInAPStore')}
                                                        subOptionsMap={subOptionsMap}
                                                        selectedCategory={watch(`productWithInAPStore.${index}.category`)}
                                                        selectedSubOptions={
                                                            watch(`productWithInAPStore.${index}.gradeAndComposition`) as string[]
                                                        }
                                                        onCategorySelect={(value) =>
                                                            handleCategorySelect(value, index, 'productWithInAPStore')
                                                        }
                                                        onSubOptionsSelect={(values) =>
                                                            handleSubOptionsSelect(values, index, 'productWithInAPStore')
                                                        }
                                                        onAddPress={() => handleAddProduct('productWithInAPStore', append)}
                                                        isAddVisible={index === fields.length - 1}
                                                        namePrefix={`productWithInAPStore.${index}`}
                                                        errors={errors.productWithInAPStore?.[index]}
                                                        onRemove={remove}
                                                        isChangeColor={
                                                            index === fields.length - 1 &&
                                                            fields.every((_, i) => {
                                                                const category = watch(`productWithInAPStore.${i}.category`);
                                                                const gradeAndComposition = watch(
                                                                    `productWithInAPStore.${i}.gradeAndComposition`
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
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {hasOtherStateFormulations && (
                                <div
                                    className={`bg-white border-1 border-[#C1C1C1] rounded-[8px] w-full md:w-1/2 transition-all duration-300 ${otherApcard ? 'h-auto' : 'h-[100px]'}`}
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
                                                {otherAp.map((item, index) => (
                                                    <DynamicProductCard
                                                        key={item.id}
                                                        index={index}
                                                        title="Product"
                                                        control={control}
                                                        options={getAvailableCategoryOptions(index, 'productWithOtherThanAP')}
                                                        subOptionsMap={otherSubOptionsMap}
                                                        selectedCategory={watch(`productWithOtherThanAP.${index}.category`)}
                                                        selectedSubOptions={
                                                            watch(
                                                                `productWithOtherThanAP.${index}.gradeAndComposition`
                                                            ) as string[]
                                                        }
                                                        onCategorySelect={(value) =>
                                                            handleCategorySelect(value, index, 'productWithOtherThanAP')
                                                        }
                                                        onSubOptionsSelect={(values) =>
                                                            handleSubOptionsSelect(values, index, 'productWithOtherThanAP')
                                                        }
                                                        onAddPress={() =>
                                                            handleAddProduct('productWithOtherThanAP', appendOther)
                                                        }
                                                        isAddVisible={index === otherAp.length - 1}
                                                        namePrefix={`productWithOtherThanAP.${index}`}
                                                        errors={errors.productWithOtherThanAP?.[index]}
                                                        onRemove={removeOther}
                                                        isChangeColor={
                                                            index === otherAp.length - 1 &&
                                                            otherAp.every((_, i) => {
                                                                const category = watch(`productWithOtherThanAP.${i}.category`);
                                                                const gradeAndComposition = watch(
                                                                    `productWithOtherThanAP.${i}.gradeAndComposition`
                                                                );
                                                                return (
                                                                    category &&
                                                                    gradeAndComposition &&
                                                                    gradeAndComposition.length > 0
                                                                );
                                                            })
                                                        }
                                                        totalCount={otherAp.length}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mb-52 flex justify-between">
                        <Button
                            onClick={onPrevious}
                            type="button"
                            className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                            style={{
                                backgroundColor: isValid ? '#4BBA5C' : '#D9534F',
                            }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
