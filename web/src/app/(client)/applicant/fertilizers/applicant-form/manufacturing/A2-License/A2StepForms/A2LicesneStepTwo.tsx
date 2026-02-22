import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { z } from 'zod';
import { F2ApplicationType } from '@/sharedutilities/enum/fertilizers';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { toTitle } from '@/components/utils/helpers';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { findAllFertilizersCategories, getGradesBySubCategoryId } from '@/actions/fertilizers/products/fertilizersProducts';

export function A2LicenseStepTwo({
    onNext,
    onPrevious,
    applicationData,
    selectedType,
}: {
    onNext: (data: Partial<FertilizersManufacturingA2LicenseFormData>) => void;
    onPrevious: () => void;
    applicationData?: FertilizerManufacturingA2LicenseApplication | LegacyFertilizerDetails;
    selectedType?: string;
}) {
    const [modalVisible, setModalVisible] = useState(false);
    const [categories, setCategories] = useState<FertilizersSubcategory[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [gradeOptionsMap, setGradeOptionsMap] = useState<Record<string, DropdownItem[]>>({});

    const application = useMemo(
        () => (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.a2LicenseSubCategories ?? [],
        [(applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.a2LicenseSubCategories]
    );
    const productData = (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.productDetails ?? [];

    const FertilizersA2Step2Schema = z.object({
        businessDetails: z.object({
            nameOfConcern: z.string().nonempty('Firm Name is required'),
            f2ApplicationType: z.enum(
                [
                    F2ApplicationType.MANUFACTURER,
                    F2ApplicationType.IMPORTER,
                    F2ApplicationType.POOL_HANDLING_AGENCY,
                    F2ApplicationType.WHOLESALE_DEALER,
                    F2ApplicationType.RETAIL_DEALER,
                ],
                { message: 'Please select an application type' }
            ),
        }),
        productDetails: selectedType === 'LegacyMapping' ? z.array(z.any()).optional() : z
            .array(
                z.object({
                    nameOfProduct: z.string().nonempty('Product category is required'),
                    chooseGrades: z.array(z.string()).min(1, 'Please select at least one grade'),
                })
            )
            .min(1, 'At least one product must be added'),
        a2LicenseSubCategories: z.array(z.any()).optional(),
    });

    const form = useForm<Partial<FertilizersManufacturingA2LicenseFormData>>({
        resolver: zodResolver(FertilizersA2Step2Schema),
        mode: 'all',
        defaultValues: {
            businessDetails: {
                nameOfConcern: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails
                    ?.nameOfConcern || '',
                f2ApplicationType:
                    (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails?.f2ApplicationType ||
                    undefined,
            },
            productDetails: (productData.length > 0 && productData.length === 1 && productData[0].nameOfProduct === '') ? [] : productData.length > 0 ? productData : [],
            a2LicenseSubCategories: application,
        },
    });

    const { control, handleSubmit, formState, setValue, watch, reset, register } = form;
    const { errors } = formState;

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'productDetails',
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
        console.log('applicationDataapplicationData222222222', applicationData)
        if (applicationData && applicationData.formData) {
            reset({
                businessDetails: {
                    nameOfConcern:
                        (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails
                            ?.nameOfConcern || JSON.parse(JSON.stringify(applicationData?.formData)).firmDetails?.firmName || '',
                    f2ApplicationType:
                        (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails
                            ?.f2ApplicationType || undefined,
                },
                productDetails: (productData.length > 0 && productData.length === 1 && productData[0].nameOfProduct === '') ? [] :
                    productData.length > 0
                        ? productData
                        : application.map((cat) => ({
                            nameOfProduct: cat.name,
                            chooseGrades: [],
                        })),
                a2LicenseSubCategories: application,
            });

            // Fetch grades for existing categories
            application.forEach((cat) => {
                const category = categories.find((c) => c.name === cat.name);
                if (category && category.id) {
                    fetchGrades(category.id, cat.name);
                }
            });
        }
    }, [applicationData, reset, categories]);

    const onSubmit = async (data: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        const cats: FertilizersSubcategory[] = data.productDetails!.map((p) => {
            const category = categories.find((c) => c.name === p.nameOfProduct);
            return category || { id: '', categoryId: '', name: p.nameOfProduct! };
        }).filter((cat) => cat.id !== '' && cat.categoryId !== '');
        console.log('data in submit', { ...data, a2LicenseSubCategories: cats });
        onNext({ ...data, a2LicenseSubCategories: cats });
    };

    const handleErrors = (errors: unknown) => {
        console.log('Form errors:', errors);
    };

    const existingCategories = useMemo(() => fields.map((field) => field.nameOfProduct).filter(Boolean), [fields]);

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
                    nameOfProduct: cat,
                    chooseGrades: [],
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
        const category = watch(`productDetails.${index}.nameOfProduct`) as string | undefined;
        if (!category || !gradeOptionsMap[category]) {
            setValue(`productDetails.${index}.chooseGrades`, [], { shouldValidate: true });
            return;
        }

        const allOptions = gradeOptionsMap[category]
            .filter((item) => item.value !== 'All')
            .map((item) => item.value);

        if (values.includes('All')) {
            const currentGrades = watch(`productDetails.${index}.chooseGrades`) || [];
            const allSelected = allOptions.every((option) => currentGrades.includes(option));
            if (allSelected) {
                setValue(`productDetails.${index}.chooseGrades`, [], { shouldValidate: true });
            } else {
                setValue(`productDetails.${index}.chooseGrades`, allOptions, { shouldValidate: true });
            }
        } else {
            setValue(`productDetails.${index}.chooseGrades`, values, { shouldValidate: true });
        }
    };

    const accordionErrors = useMemo(() => {
        const errorIndices: string[] = [];
        if (errors.businessDetails?.nameOfConcern) errorIndices.push('business');
        if (errors.businessDetails?.f2ApplicationType) errorIndices.push('business');
        fields.forEach((_, index) => {
            if (errors.productDetails?.[index]?.nameOfProduct || errors.productDetails?.[index]?.chooseGrades) {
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

    return (
        <div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                    <div className="mt-8 mb-16">
                        <div className="w-full">
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                                Business details
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="mt-8 grid grid-cols-2 gap-x-12 gap-y-7">
                                <OlmsFormInput
                                    control={form.control}
                                    name="businessDetails.nameOfConcern"
                                    placeholder="Firm Name"
                                    label="Firm Name"
                                    disable={selectedType === 'LegacyMapping'}
                                />
                            </div>

                            <div className="mt-7">
                                <Text className="text-sm font-medium text-gray-700">
                                    Whether the application is for
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>
                                <div className="mt-2 space-y-2">
                                    {Object.values(F2ApplicationType).map((type: F2ApplicationType) => (
                                        <div key={type} className="flex items-center">
                                            <input
                                                {...register('businessDetails.f2ApplicationType')}
                                                type="radio"
                                                value={type}
                                                id={`f2ApplicationType-${type}`}
                                                className="h-6 w-6 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                                            />
                                            <label
                                                htmlFor={`f2ApplicationType-${type}`}
                                                className="ml-3 block text-md text-gray-700"
                                            >
                                                {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase().replace(/_/g, ' ')}
                                            </label>
                                        </div>
                                    ))}
                                    {errors.businessDetails?.f2ApplicationType && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.businessDetails.f2ApplicationType.message ||
                                                'Please select an application type'}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {selectedType !== 'LegacyMapping' && (
                                <>
                                    <div className="mt-8">
                                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                                            Product details
                                            <span className="text-olms-secondary-red">*</span>
                                        </Text>
                                    </div>
                                    <div className="mt-4">
                                        {fields.map((field, index) => (
                                            <div
                                                key={field.id}
                                                className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-white p-3"
                                            >
                                                <Accordion
                                                    type="multiple"
                                                    value={openAccordion}
                                                    onValueChange={(value) => setOpenAccordion(value)}
                                                >
                                                    <AccordionItem value={`item-${index}`}>
                                                        <AccordionTrigger className="w-[100%]">
                                                            <div className="w-[90%] flex flex-row items-center justify-between">
                                                                <Text className="text-md font-semibold text-[#000000]">
                                                                    {toTitle(field.nameOfProduct) || 'Select a Category'}
                                                                </Text>
                                                                <RiDeleteBin6Line
                                                                    className="text-[#FF0000] text-xl cursor-pointer"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        remove(index);
                                                                    }}
                                                                />
                                                            </div>
                                                        </AccordionTrigger>
                                                        <AccordionContent>
                                                            <div className="p-2 space-y-4">
                                                                <OLMSMultiSelectDropdown
                                                                    control={control}
                                                                    name={`productDetails.${index}.chooseGrades`}
                                                                    label="Choose grade & composition"
                                                                    items={gradeOptionsMap[field.nameOfProduct] || []}
                                                                    placeholder="Choose grade & composition"
                                                                    onChange={(values) => handleSubOptionsSelect(values, index)}
                                                                />
                                                                {errors.productDetails?.[index]?.nameOfProduct && (
                                                                    <p className="mt-1 text-sm text-red-600">
                                                                        {errors.productDetails[index].nameOfProduct.message}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </AccordionContent>
                                                    </AccordionItem>
                                                </Accordion>
                                            </div>
                                        ))}
                                        {errors.productDetails && errors.productDetails.message && (
                                            <p className="mt-2 text-sm text-red-600">{errors.productDetails.message}</p>
                                        )}
                                        <div className="mt-4">
                                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                                                Would you like to add more products?
                                            </Text>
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
                                                            name=""
                                                            label="Select Product Categories"
                                                            items={freshCategoryOptions}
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
                                </>
                            )}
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
                                backgroundColor: formState.isValid ? '#4BBA5C' : '#D9534F',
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
