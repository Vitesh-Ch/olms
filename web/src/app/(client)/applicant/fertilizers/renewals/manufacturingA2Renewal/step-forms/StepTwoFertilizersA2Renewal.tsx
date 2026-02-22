import { Controller, FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import { useEffect, useState, useMemo, use } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { F2ApplicationType } from '@/sharedutilities/enum/fertilizers';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { toTitle } from '@/components/utils/helpers';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { A2RenewalStepTwoSchema } from '@/sharedvalidation/schemas';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { findAllFertilizersCategories, getGradesBySubCategoryId } from '@/actions/fertilizers/products/fertilizersProducts';

export function StepTwoFertilizersA2Renewal({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<ManufacturingA2RenewalFormData>) => void;
    onPrevious: () => void;
    applicationData?: FertilizerManufacturingA2LicenseApplication;
}) {
    const [modalVisible, setModalVisible] = useState(false);
    const [categories, setCategories] = useState<FertilizersSubcategory[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [gradeOptionsMap, setGradeOptionsMap] = useState<Record<string, DropdownItem[]>>({});

    const productData = applicationData?.renewalData?.renewalFormData.praposedData?.productDetails ?? [];

    const form = useForm<Partial<ManufacturingA2RenewalFormData>>({
        resolver: zodResolver(A2RenewalStepTwoSchema),
        mode: 'all',
        defaultValues: {
            praposedData: {
                isNameOfTheFirmChanged: applicationData?.renewalData?.renewalFormData.praposedData?.isNameOfTheFirmChanged || false,
                businessDetails: {
                    nameOfConcern: applicationData?.renewalData?.renewalFormData.praposedData?.businessDetails?.nameOfConcern || undefined,
                    f2ApplicationType: applicationData?.renewalData?.renewalFormData.praposedData?.businessDetails?.f2ApplicationType || undefined,
                },
                productDetails: productData.length > 0 ? productData : [],
            },
            exsistingData: {
                isNameOfTheFirmChanged: false,
                businessDetails: {
                    nameOfConcern: applicationData?.formData?.businessDetails?.nameOfConcern || '',
                    f2ApplicationType: applicationData?.formData?.businessDetails?.f2ApplicationType || undefined,
                },
                productDetails: applicationData?.renewalData?.renewalFormData?.exsistingData?.productDetails || [],
            },
        },
    });

    const { control, handleSubmit, formState: { errors, isValid }, setValue, watch, trigger, register } = form;

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'praposedData.productDetails',
    });

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const result = await findAllFertilizersCategories(true);
                if (result) {
                    const a2LicenseCategories = result.find((item) => item.name === 'ManufacturingA2License')?.subcategories || [];
                    const allCategories = [{ id: 'All', name: 'All', categoryId: 'All' }, ...a2LicenseCategories];
                    setCategories(allCategories);
                }
            } catch (error) {
                console.error('Error fetching A2 license categories:', error);
            }
        };
        fetchCategories();
    }, []);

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

    useEffect(() => {
        console.log('applicationData in step two renewal', applicationData)
        if (applicationData?.renewalData?.renewalFormData) {
            form.reset({
                praposedData: {
                    isNameOfTheFirmChanged: applicationData.renewalData.renewalFormData.praposedData?.isNameOfTheFirmChanged || false,
                    businessDetails: {
                        nameOfConcern: applicationData.renewalData.renewalFormData.praposedData?.businessDetails?.nameOfConcern || undefined,
                        f2ApplicationType: applicationData.renewalData.renewalFormData.praposedData?.businessDetails?.f2ApplicationType || undefined,
                    },
                    productDetails: productData.length > 0 ? productData : [],
                },
                exsistingData: {
                    isNameOfTheFirmChanged: applicationData.renewalData.renewalFormData.exsistingData?.isNameOfTheFirmChanged || false,
                    businessDetails: {
                        nameOfConcern: applicationData.formData?.businessDetails?.nameOfConcern || '',
                        f2ApplicationType: applicationData.formData?.businessDetails?.f2ApplicationType || undefined,
                    },
                    productDetails: applicationData.renewalData.renewalFormData.exsistingData?.productDetails || [],
                },
            });

            productData.forEach((product) => {
                const category = categories.find((c) => c.name === product.category);
                if (category && category.id) {
                    fetchGrades(category.id, product.category);
                }
            })
        }
    }, [applicationData, form, categories]);

    const isNameOfTheFirmChanged = watch('praposedData.isNameOfTheFirmChanged');

    const onSubmit = async (data: Partial<ManufacturingA2RenewalFormData>) => {
        const cats = data.praposedData?.productDetails!.map((p) => p.category!);
        console.log('dgfsgfsgfsgfsdgf', data, 'cats', cats)
        onNext(data);
    };

    const handleDeleteCategory = (index: number) => {
        remove(index);
        setSelectedCategories([]);
    };

    const existingCategories = useMemo(() => fields.map((p) => p.category!).filter(Boolean), [fields]);

    const freshCategoryOptions = useMemo(
        () =>
            categories
                .filter((cat) => !existingCategories.includes(cat.name) && cat.id !== 'All')
                .map((cat) => ({
                    label: cat.name,
                    value: cat.name,
                })),
        [categories, existingCategories]
    );

    const handleAddCategory = (newCats: string[]) => {
        const catsToAdd = newCats.includes('All')
            ? categories
                .filter((cat) => cat.id !== 'All' && !existingCategories.includes(cat.name))
                .map((cat) => cat.name)
            : newCats;

        catsToAdd.forEach((cat) => {
            if (!existingCategories.includes(cat)) {
                append({
                    category: cat,
                    gradeAndComposition: [],
                });
                const selectedCategory = categories.find((c) => c.name === cat);
                if (selectedCategory && selectedCategory.id) {
                    fetchGrades(selectedCategory.id, cat);
                }
            }
        });
        setSelectedCategories([]);
        setModalVisible(false);
    };

    const handleSubOptionsSelect = (values: string[], index: number) => {
        const category = watch(`praposedData.productDetails.${index}.category`) as string | undefined;
        if (!category || !gradeOptionsMap[category]) {
            setValue(`praposedData.productDetails.${index}.gradeAndComposition`, [], { shouldValidate: true });
            return;
        }

        const allOptions = gradeOptionsMap[category]
            .filter((item) => item.value !== 'All')
            .map((item) => item.value);

        if (values.includes('All')) {
            const currentGrades = watch(`praposedData.productDetails.${index}.gradeAndComposition`) || [];
            const allSelected = allOptions.every((option) => currentGrades.includes(option));
            if (allSelected) {
                setValue(`praposedData.productDetails.${index}.gradeAndComposition`, [], { shouldValidate: true });
            } else {
                setValue(`praposedData.productDetails.${index}.gradeAndComposition`, allOptions, { shouldValidate: true });
            }
        } else {
            setValue(`praposedData.productDetails.${index}.gradeAndComposition`, values, { shouldValidate: true });
        }
    };

    const accordionErrors = useMemo(() => {
        const errorIndices: string[] = [];
        if (errors.praposedData?.businessDetails?.nameOfConcern) errorIndices.push('business');
        if (errors.praposedData?.businessDetails?.f2ApplicationType) errorIndices.push('business');
        fields.forEach((_, index) => {
            if (errors.praposedData?.productDetails?.[index]?.category || errors.praposedData?.productDetails?.[index]?.gradeAndComposition) {
                errorIndices.push(`item-${index}`);
            }
        });
        return errorIndices;
    }, [errors, fields]);

    const [openAccordion, setOpenAccordion] = useState<string[]>(accordionErrors);

    useEffect(() => {
        setOpenAccordion((prev) => {
            const newOpen = [...new Set([...prev, ...accordionErrors])];
            return newOpen.filter((id) => id.startsWith('item-') && fields.some((_, i) => `item-${i}` === id));
        });
    }, [accordionErrors, fields]);

    const onErrors = (errors: unknown) => {
        console.log('errprs', errors)
    }

    return (
        <div>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                Manufacturing 'A2' licence application form
            </Text>

            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onErrors)}>
                    <div className="mt-8 mb-16">
                        <div className="w-full">
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                                Business details
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="mt-8 grid grid-cols-2 gap-x-12 gap-y-7">
                                <OlmsFormInput
                                    control={form.control}
                                    name="exsistingData.businessDetails.nameOfConcern"
                                    placeholder="Name of the firm"
                                    label="Name of the firm"
                                    disable={true}
                                />
                            </div>

                            <div className="mb-4 mt-5">
                                <Controller
                                    control={control}
                                    name="praposedData.isNameOfTheFirmChanged"
                                    render={({ field }) => (
                                        <label className="flex items-center">
                                            <input
                                                type="checkbox"
                                                checked={field.value || false}
                                                onChange={(e) => {
                                                    field.onChange(e.target.checked);
                                                    if (!e.target.checked) {
                                                        setValue('praposedData.businessDetails.nameOfConcern', '');
                                                    }
                                                    trigger('praposedData.businessDetails.nameOfConcern');
                                                }}
                                                className="mr-2 h-5 w-5 accent-green-600 border-gray-300 focus:ring-green-500"
                                            />
                                            Would you like to change the firm name?
                                        </label>
                                    )}
                                />
                            </div>

                            {isNameOfTheFirmChanged && (
                                <div className="mt-5 grid grid-cols-2 gap-x-12 gap-y-7">
                                    <OlmsFormInput
                                        control={form.control}
                                        name="praposedData.businessDetails.nameOfConcern"
                                        placeholder="Enter new firm name"
                                        label="New name of the firm"
                                    />
                                </div>
                            )}

                            <div className="mt-7">
                                <Text className="text-sm font-medium text-gray-700">
                                    Whether the application is for
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>
                                <div className="mt-2 space-y-2">
                                    {Object.values(F2ApplicationType).map((type: F2ApplicationType) => (
                                        <div key={type} className="flex items-center">
                                            <input
                                                {...register('praposedData.businessDetails.f2ApplicationType')}
                                                type="radio"
                                                value={type}
                                                id={`f2ApplicationType-${type}`}
                                                className="h-6 w-6 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                                                onChange={() => {
                                                    console.log(`Selected F2 Application Type: ${type}`);
                                                    setValue('praposedData.businessDetails.f2ApplicationType', type);
                                                    trigger('praposedData.businessDetails.f2ApplicationType')
                                                }}
                                            />
                                            <label
                                                htmlFor={`f2ApplicationType-${type}`}
                                                className="ml-3 block text-md text-gray-700"
                                            >
                                                {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase().replace(/_/g, ' ')}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                {errors.praposedData?.businessDetails?.f2ApplicationType && (
                                    <Text className="text-sm text-olms-secondary-red mt-2">
                                        {errors.praposedData.businessDetails.f2ApplicationType.message}
                                    </Text>
                                )}
                            </div>

                            <div className="mt-8">
                                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                                    Product details
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>
                                {errors.praposedData?.productDetails && (
                                    <Text className="text-sm text-olms-secondary-red mt-2">
                                        {errors.praposedData.productDetails.message}
                                    </Text>
                                )}
                            </div>
                            <div className="mt-4">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-white p-3">
                                        <Accordion type="multiple" value={openAccordion}
                                            onValueChange={(value) => setOpenAccordion(value)}>
                                            <AccordionItem value={`item-${index}`}>
                                                <AccordionTrigger className="w-[100%]">
                                                    <div className="w-[90%] flex flex-row items-center justify-between">
                                                        <Text className="text-md font-semibold text-[#000000]">
                                                            {toTitle(field.category)}
                                                        </Text>
                                                        <RiDeleteBin6Line
                                                            className="text-[#FF0000] text-xl cursor-pointer"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeleteCategory(index);
                                                            }}
                                                        />
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="p-2">
                                                        <OLMSMultiSelectDropdown
                                                            control={control}
                                                            name={`praposedData.productDetails.${index}.gradeAndComposition`}
                                                            label="Choose grade & composition"
                                                            items={gradeOptionsMap[field.category] || []}
                                                            placeholder="Choose grade & composition"
                                                            onChange={(values) => handleSubOptionsSelect(values, index)}
                                                        />
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    </div>
                                ))}
                                <div className="mt-4">
                                    <Button
                                        type="button"
                                        className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                        onClick={() => setModalVisible(true)}
                                        disabled={freshCategoryOptions.length === 0}
                                        style={{
                                            background:
                                                freshCategoryOptions.length === 0
                                                    ? '#D3D3D3'
                                                    : 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                        }}
                                    >
                                        + Add Product
                                    </Button>
                                    <Dialog
                                        open={modalVisible}
                                        onOpenChange={(open) => {
                                            setModalVisible(open);
                                            if (!open) {
                                                setSelectedCategories([]);
                                            }
                                        }}
                                    >
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Add New Products</DialogTitle>
                                            </DialogHeader>
                                            <div className="p-4">
                                                <OLMSMultiSelectDropdown
                                                    control={control}
                                                    defaultValue={selectedCategories}
                                                    label="Select Product Categories"
                                                    items={freshCategoryOptions}
                                                    name=""
                                                    onChange={(values) => {
                                                        setSelectedCategories(values);
                                                    }}
                                                    placeholder="Choose product categories"
                                                />
                                            </div>
                                            <DialogFooter>
                                                <Button
                                                    type="button"
                                                    onClick={() => {
                                                        setModalVisible(false);
                                                        setSelectedCategories([]);
                                                    }}
                                                    className="h-12 w-32 border-2 border-olms-primary-green bg-olms-primary-white text-olms-primary-green"
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    type="button"
                                                    onClick={() => {
                                                        if (selectedCategories.length > 0) {
                                                            handleAddCategory(selectedCategories);
                                                        }
                                                    }}
                                                    className="h-12 w-32 bg-olms-linear-gradient text-white"
                                                    style={{
                                                        background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                                    }}
                                                >
                                                    Add
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-row items-center justify-between">
                        <Button
                            onClick={onPrevious}
                            type="button"
                            className="h-14 w-48 rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-4 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="h-14 w-48 bg-olms-linear-gradient px-4 py-4 rounded-md text-xl text-white hover:opacity-90 focus:outline-none"
                            style={{
                                background: isValid ? 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)' : '#D9534F',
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