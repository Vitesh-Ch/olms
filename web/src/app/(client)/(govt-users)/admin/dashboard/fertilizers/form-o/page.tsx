'use client';

import { useState, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { OlmsFormInput } from '@/components/olmsInputField';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { findLicenseByLicenseNumber } from '@/actions/application/application';
import { updateFLicenseData } from '@/actions/fertilizers/admin-changes/fertilizersFormOChanges';
import { useSession } from 'next-auth/react';
import { DatePickerViews } from '@/components/DatePicker';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Text } from '@/components/ui/typography';
import ResponsibleFertilizerForm from '../../../../../applicant/fertilizers/ResponsibleFertilizerForm';
import { AddressComponents } from '@/components/addressFields';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { FertilizersFormOAndA2 } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizersFormInterfaces.interface';
import { findAllFertilizersSubcategories } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersGrade, FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { useShowErrorToast } from '@/components/shared/toasts';
import { useLoading } from '@/hooks/use-loading';

// Zod schema for form validation
const formSchema = z.object({
    category: z.string().optional(),
    subCategory: z.string().optional(),
    licenseNumber: z
        .string()
        .optional()
        .refine((val) => {
            if (val && val.trim() !== '') {
                return val.trim().length >= 1;
            }
            return true;
        }, 'License number must be at least 1 character when provided'),
    licenseIssuanceDate: z.date().optional().nullable(),
    licenseValidity: z.any().optional(),
    firmName: z
        .string()
        .optional()
        .refine((val) => {
            if (val && val.trim() !== '') {
                return val.trim().length >= 1;
            }
            return true;
        }, 'Firm name must be at least 1 character when provided'),
    manufacturingUnitAddress: z
        .object({
            doorNo: z.string().optional(),
            location: z.string().optional(),
            vtc: z.string().optional(),
            mmc: z.string().optional(),
            subDivision: z.string().optional(),
            district: z.string().optional(),
            state: z.string().optional(),
            pinCode: z.string().optional(),
            jurisdiction: z.any().optional(),
            coordinates: z.string().optional(),
            isOutsideAp: z.boolean().optional(),
        })
        .optional(),
    responsiblePerson: z
        .array(
            z.object({
                id: z.number().optional(),
                name: z
                    .string()
                    .optional()
                    .refine((val) => {
                        if (val && val.trim() !== '') {
                            return val.trim().length >= 1;
                        }
                        return true;
                    }, 'Name must be at least 1 character when provided'),
                designation: z
                    .string()
                    .optional()
                    .refine((val) => {
                        if (val && val.trim() !== '') {
                            return val.trim().length >= 1;
                        }
                        return true;
                    }, 'Designation must be at least 1 character when provided'),
                mobileNumber: z
                    .string()
                    .optional()
                    .refine((val) => {
                        if (val && val.trim() !== '') {
                            return /^[6-9]\d{9}$/.test(val.trim());
                        }
                        return true;
                    }, 'Mobile number must be a valid 10-digit number when provided'),
                email: z
                    .string()
                    .optional()
                    .refine((val) => {
                        if (val && val.trim() !== '') {
                            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
                        }
                        return true;
                    }, 'Email must be valid when provided'),
            })
        )
        .optional(),
    applicantFullName: z
        .string()
        .optional()
        .refine((val) => {
            if (val && val.trim() !== '') {
                return val.trim().length >= 1;
            }
            return true;
        }, 'Full name must be at least 1 character when provided'),
    applicantMobileNumber: z
        .string()
        .optional()
        .refine((val) => {
            if (val && val.trim() !== '') {
                return /^[6-9]\d{9}$/.test(val.trim());
            }
            return true;
        }, 'Mobile number must be a valid 10-digit number when provided'),
    importedProducts: z
        .array(
            z.object({
                chooseFertilizerCategory: z
                    .string()
                    .optional()
                    .refine((val) => {
                        if (val && val.trim() !== '') {
                            return val.trim().length >= 1;
                        }
                        return true;
                    }, 'Fertilizer category must be selected when provided'),
                gradeAndComposition: z
                    .array(z.string())
                    .optional()
                    .refine((val) => {
                        if (val && val.length > 0) {
                            return val.every((grade) => grade && grade.trim() !== '');
                        }
                        return true;
                    }, 'Grade and composition must be selected when provided'),
            })
        )
        .optional(),
    ownProducts: z
        .array(
            z.object({
                nameOfProduct: z
                    .string()
                    .optional()
                    .refine((val) => {
                        if (val && val.trim() !== '') {
                            return val.trim().length >= 1;
                        }
                        return true;
                    }, 'Fertilizer category must be selected when provided'),
                chooseGrades: z
                    .array(z.string())
                    .optional()
                    .refine((val) => {
                        if (val && val.length > 0) {
                            return val.every((grade) => grade && grade.trim() !== '');
                        }
                        return true;
                    }, 'Grade and composition must be selected when provided'),
            })
        )
        .optional(),
});

export default function AddFormO() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [licenseNumber, setLicenseNumber] = useState('');
    const [licenses, setLicenses] = useState<any[]>([]);
    const [selectedLicense, setSelectedLicense] = useState<any>(null);
    const [isLicenseSelected, setIsLicenseSelected] = useState(false);
    const { showErrorToast } = useShowErrorToast();
    const { showLoading, hideLoading } = useLoading();

    const form = useForm({
        resolver: zodResolver(formSchema),
        mode: 'all',
    });

    const { control, handleSubmit, reset, watch, setValue, getValues } = form;

    const watchedImportedProducts = watch('importedProducts');

    const handleLicenseSearch = async () => {
        showLoading();
        try {
            const res = await findLicenseByLicenseNumber(licenseNumber, accessToken);
            console.log('Raw license search response:', res);

            if (res.length > 0) {
                setLicenses(res);
                setSelectedLicense(null);
                setIsLicenseSelected(false);
            } else {
                showErrorToast('License not found');
                setLicenses([]);
                setSelectedLicense(null);
                setIsLicenseSelected(false);
            }
        } catch (error: Error | any) {
            showErrorToast(error?.message || 'Failed to fetch licenses');
            setLicenses([]);
            setSelectedLicense(null);
            setIsLicenseSelected(false);
        } finally {
            hideLoading();
        }
    };

    const [fertilizerData, setFertilizerData] = useState<FertilizersSubcategory[]>([]);
    const [fertilizerDropdownOptions, setFertilizerDropdownOptions] = useState<{ label: string; value: string }[]>([]);

    useEffect(() => {
        const fetchFertilizerData = async () => {
            try {
                const response = await findAllFertilizersSubcategories();
                console.log('Fertilizer subcategories:', response);
                setFertilizerData(response);
                const options = response.map((cat) => ({
                    label: cat.name,
                    value: cat.name,
                }));
                setFertilizerDropdownOptions(options);
            } catch (error) {
                console.error('Error fetching fertilizer data:', error);
            }
        };

        fetchFertilizerData();
    }, []);

    // Watch for category changes and clear invalid grades
    useEffect(() => {
        if (!fertilizerData || fertilizerData.length === 0) return;

        if (watchedImportedProducts) {
            watchedImportedProducts.forEach((product: any, index: number) => {
                if (product?.chooseFertilizerCategory) {
                    const currentGrade = getValues(`importedProducts.${index}.gradeAndComposition`);
                    if (currentGrade && currentGrade.length > 0) {
                        const selectedCategory = fertilizerData.find((cat) => cat.name === product.chooseFertilizerCategory);
                        if (selectedCategory) {
                            const validGradeIds = selectedCategory.grades?.map((grade: any) => grade.id) || [];
                            const validGrades = currentGrade.filter((gradeId: string) => validGradeIds.includes(gradeId));
                            if (validGrades.length !== currentGrade.length) {
                                setValue(`importedProducts.${index}.gradeAndComposition`, validGrades);
                            }
                        }
                    }
                }
            });
        }
    }, [watchedImportedProducts, fertilizerData, setValue, getValues]);

    const normalizeCategory = (str: string) =>
        str
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .replace(/\s+/g, ' ')
            .replace(/\bfertilizers?\b/g, 'fertiliser')
            .replace(/\bmixtures?\b/g, 'mixture')
            .replace(/\bmicro\s*nutrients\b/g, 'micronutrients')
            .trim();

    const findMatchingFertilizer = (
        licenseCategory: string,
        chooseFertilizerCategory?: string
    ): FertilizersSubcategory | null => {
        if (!licenseCategory && !chooseFertilizerCategory) return null;

        const categoryToMatch = licenseCategory || chooseFertilizerCategory || '';
        if (!categoryToMatch) return null;

        const normalizedLicenseCategory = normalizeCategory(categoryToMatch);

        const matchingFertilizer = fertilizerData.find((fertilizer) => {
            const normalizedFertilizerName = normalizeCategory(fertilizer.name);

            return (
                normalizedFertilizerName === normalizedLicenseCategory ||
                normalizedFertilizerName.includes(normalizedLicenseCategory) ||
                normalizedLicenseCategory.includes(normalizedFertilizerName)
            );
        });

        if (!matchingFertilizer) {
            console.warn(`No matching fertilizer found for category: ${categoryToMatch}`, {
                normalizedLicenseCategory,
                availableCategories: fertilizerData.map((cat) => normalizeCategory(cat.name)),
            });
        }

        return matchingFertilizer || null;
    };

    const autoFillMatchingGrades = (
        licenseGradeNames: string[],
        matchingFertilizer: FertilizersSubcategory,
        productIndex: number,
        source: string
    ) => {
        if (!licenseGradeNames?.length || !matchingFertilizer?.grades?.length) return;

        const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

        let matchingGrades: FertilizersGrade[] = [];

        if (licenseGradeNames.every(isUUID)) {
            matchingGrades = matchingFertilizer.grades.filter((grade) =>
                licenseGradeNames.includes(grade.id)
            );
        } else {
            matchingGrades = matchingFertilizer.grades.filter((grade) => {
                const normalizedGradeName = normalizeCategory(grade.name);
                return licenseGradeNames.some((licenseGrade) => {
                    const normalizedLicenseGrade = normalizeCategory(licenseGrade);
                    return (
                        normalizedGradeName === normalizedLicenseGrade ||
                        normalizedGradeName.includes(normalizedLicenseGrade) ||
                        normalizedLicenseGrade.includes(normalizedGradeName)
                    );
                });
            });
        }

        if (matchingGrades.length > 0) {
            const gradeIds = matchingGrades.map((g) => g.id);
            setValue(`importedProducts.${productIndex}.gradeAndComposition`, gradeIds);
        } else {
            console.warn(`No matching grades found for product ${productIndex} in category ${matchingFertilizer.name}`, {
                licenseGradeNames,
                fertilizerGrades: matchingFertilizer.grades.map((g) => ({ id: g.id, name: g.name })),
            });
        }
    };

    const processProductArray = (products: any[], source: string, productIndexOffset: number = 0) => {
        if (!products?.length) return [];

        return products.map((product: any, index: number) => {
            let category = '';
            let grades: string[] = []

            if (source === 'importedProducts') {
                category = product.importCategory.chooseFertilizerCategory || '';
                grades = product.importCategory.gradeTypes || [];
            } else {
                category = product.category || '';
                grades = product.gradeAndComposition || [];
            }

            const matchingFertilizer = findMatchingFertilizer(category);
            let autoFilledCategory = '';
            let autoFilledGrade: string[] = [];

            if (matchingFertilizer) {
                autoFilledCategory = matchingFertilizer.name;

                if (grades.length) {
                    autoFillMatchingGrades(grades, matchingFertilizer, productIndexOffset + index, source);
                    autoFilledGrade = getValues(`importedProducts.${productIndexOffset + index}.gradeAndComposition`) || [];
                }
            } else {
                console.warn(`No matching fertilizer category for product ${index} in ${source}`, {
                    product,
                    availableCategories: fertilizerData.map((cat) => cat.name),
                });
            }

            return {
                chooseFertilizerCategory: autoFilledCategory,
                gradeAndComposition: autoFilledGrade,
            };
        });
    };

    const autoFillMatchingOwnProductsGrades = (
        licenseGradeNames: string[],
        matchingFertilizer: FertilizersSubcategory,
        productIndex: number,
    ) => {
        if (!licenseGradeNames?.length || !matchingFertilizer?.grades?.length) return;

        const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

        let matchingGrades: FertilizersGrade[] = [];

        if (licenseGradeNames.every(isUUID)) {
            matchingGrades = matchingFertilizer.grades.filter((grade) =>
                licenseGradeNames.includes(grade.id)
            );
        } else {
            matchingGrades = matchingFertilizer.grades.filter((grade) => {
                const normalizedGradeName = normalizeCategory(grade.name);
                return licenseGradeNames.some((licenseGrade) => {
                    const normalizedLicenseGrade = normalizeCategory(licenseGrade);
                    return (
                        normalizedGradeName === normalizedLicenseGrade ||
                        normalizedGradeName.includes(normalizedLicenseGrade) ||
                        normalizedLicenseGrade.includes(normalizedGradeName)
                    );
                });
            });
        }

        if (matchingGrades.length > 0) {
            const gradeIds = matchingGrades.map((g) => g.id);
            setValue(`ownProducts.${productIndex}.chooseGrades`, gradeIds);
            return gradeIds;
        } else {
            console.warn(`No matching grades found for product ${productIndex} in category ${matchingFertilizer.name}`, {
                licenseGradeNames,
                fertilizerGrades: matchingFertilizer.grades.map((g) => ({ id: g.id, name: g.name })),
            });
        }
    };

    const processOwnProductArray = (products: any[]) => {
        if (!products?.length) return [];

        return products.map((product: any, index: number) => {
            let category = '';
            let grades: string[] = []

            category = product.nameOfProduct || '';
            grades = product.chooseGrades || [];

            const matchingFertilizer = findMatchingFertilizer(category);
            let autoFilledCategory = '';
            let autoFilledGrade: string[] = [];

            if (matchingFertilizer) {
                autoFilledCategory = matchingFertilizer.name;
                autoFilledGrade = autoFillMatchingOwnProductsGrades(grades, matchingFertilizer, index) || [];
            }

            return {
                nameOfProduct: autoFilledCategory,
                chooseGrades: autoFilledGrade,
            };
        });
    };

    useEffect(() => {
        if (!selectedLicense || !fertilizerData.length) return;

        const subCategory = selectedLicense?.subCategory || selectedLicense?.licenseData.retailLicenseType || '';
        const category = selectedLicense?.category || '';
        let productIndexOffset = 0;

        const productWithInAPStoreProducts = processProductArray(
            selectedLicense?.licenseData?.productWithInAPStore || [],
            'productWithInAPStore',
            productIndexOffset
        );
        productIndexOffset += productWithInAPStoreProducts.length;

        const productWithOtherThanAPProducts = processProductArray(
            selectedLicense?.licenseData?.productWithOtherThanAP || [],
            'productWithOtherThanAP',
            productIndexOffset
        );
        productIndexOffset += productWithOtherThanAPProducts.length;
        const importedProducts = processProductArray(
            selectedLicense?.licenseData?.importedProducts || [],
            'importedProducts',
            productIndexOffset
        );
        productIndexOffset += importedProducts.length;
        const importedProductsWithAutoFill = [
            ...productWithInAPStoreProducts,
            ...productWithOtherThanAPProducts,
            ...importedProducts,
        ];

        const ownProductsDetails = processOwnProductArray(selectedLicense?.licenseData?.productDetails || []);

        reset({
            category: category || '',
            subCategory: subCategory,
            licenseNumber: selectedLicense?.licenseNumber || '',
            licenseIssuanceDate: selectedLicense?.updatedTimeStamp ? new Date(selectedLicense.updatedTimeStamp) : null,
            licenseValidity: selectedLicense?.validity
                ? new Date(selectedLicense.validity)
                : selectedLicense?.dateOfValidity
                    ? new Date(selectedLicense.dateOfValidity)
                    : null,
            firmName:
                subCategory === 'MANUFACTURING_F_LICENSE'
                    ? (
                        selectedLicense?.licenseData?.firmName ||
                        selectedLicense?.licenseData?.firmDetails?.firmName ||
                        selectedLicense?.firmName ||
                        ''
                    )
                    : subCategory === 'MANUFACTURING_A2_LICENSE'
                        ? (
                            selectedLicense?.licenseData?.businessDetails?.nameOfConcern ||
                            selectedLicense?.licenseData?.firmDetails?.firmName ||
                            selectedLicense?.firmName ||
                            ''
                        )
                        : (category === 'WHOLESALE' || category === 'RETAIL')
                            ? (
                                selectedLicense?.licenseData?.businessDetails?.nameOfConcern ||
                                selectedLicense?.licenseData?.firmDetails?.firmName ||
                                selectedLicense?.firmName ||
                                ''
                            )
                            : (
                                selectedLicense?.firmName || ''
                            ),


            manufacturingUnitAddress: {
                doorNo:
                    selectedLicense?.licenseData?.saleAddress?.doorNo ||
                    selectedLicense?.saleAddress?.doorNo ||
                    selectedLicense?.licenseData?.premisesAddress?.doorNo ||
                    selectedLicense?.premisesAddress?.doorNo ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.doorNo ||
                    selectedLicense?.addressOfManufacturingUnit?.doorNo ||
                    '',
                location:
                    selectedLicense?.licenseData?.saleAddress?.location ||
                    selectedLicense?.saleAddress?.location ||
                    selectedLicense?.licenseData?.premisesAddress?.location ||
                    selectedLicense?.premisesAddress?.location ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.location ||
                    selectedLicense?.addressOfManufacturingUnit?.location ||
                    '',
                vtc:
                    selectedLicense?.licenseData?.saleAddress?.vtc ||
                    selectedLicense?.saleAddress?.vtc ||
                    selectedLicense?.licenseData?.premisesAddress?.vtc ||
                    selectedLicense?.premisesAddress?.vtc ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.vtc ||
                    selectedLicense?.addressOfManufacturingUnit?.vtc ||
                    '',
                mmc:
                    selectedLicense?.licenseData?.saleAddress?.mmc ||
                    selectedLicense?.saleAddress?.mmc ||
                    selectedLicense?.licenseData?.premisesAddress?.mmc ||
                    selectedLicense?.premisesAddress?.mmc ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.mmc ||
                    selectedLicense?.addressOfManufacturingUnit?.mmc ||
                    '',
                subDivision:
                    selectedLicense?.licenseData?.saleAddress?.subDivision ||
                    selectedLicense?.saleAddress?.subDivision ||
                    selectedLicense?.licenseData?.premisesAddress?.subDivision ||
                    selectedLicense?.premisesAddress?.subDivision ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.subDivision ||
                    selectedLicense?.addressOfManufacturingUnit?.subDivision ||
                    '',
                district:
                    selectedLicense?.licenseData?.saleAddress?.district ||
                    selectedLicense?.saleAddress?.district ||
                    selectedLicense?.licenseData?.premisesAddress?.district ||
                    selectedLicense?.premisesAddress?.district ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.district ||
                    selectedLicense?.addressOfManufacturingUnit?.district ||
                    '',
                state:
                    selectedLicense?.licenseData?.saleAddress?.state ||
                    selectedLicense?.saleAddress?.state ||
                    selectedLicense?.licenseData?.premisesAddress?.state ||
                    selectedLicense?.premisesAddress?.state ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.state ||
                    selectedLicense?.addressOfManufacturingUnit?.state ||
                    '',
                pinCode:
                    selectedLicense?.licenseData?.saleAddress?.pinCode ||
                    selectedLicense?.saleAddress?.pinCode ||
                    selectedLicense?.licenseData?.premisesAddress?.pinCode ||
                    selectedLicense?.premisesAddress?.pinCode ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.pinCode ||
                    selectedLicense?.addressOfManufacturingUnit?.pinCode ||
                    '',
                jurisdiction:
                    selectedLicense?.licenseData?.saleAddress?.jurisdiction ||
                    selectedLicense?.saleAddress?.jurisdiction ||
                    selectedLicense?.licenseData?.premisesAddress?.jurisdiction ||
                    selectedLicense?.premisesAddress?.jurisdiction ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.jurisdiction ||
                    selectedLicense?.addressOfManufacturingUnit?.jurisdiction ||
                    undefined,
                coordinates:
                    selectedLicense?.licenseData?.saleAddress?.coordinates ||
                    selectedLicense?.saleAddress?.coordinates ||
                    selectedLicense?.licenseData?.premisesAddress?.coordinates ||
                    selectedLicense?.premisesAddress?.coordinates ||
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.coordinates ||
                    selectedLicense?.addressOfManufacturingUnit?.coordinates ||
                    '',
                isOutsideAp:
                    selectedLicense?.licenseData?.saleAddress?.isOutsideAp ??
                    selectedLicense?.saleAddress?.isOutsideAp ??
                    selectedLicense?.licenseData?.premisesAddress?.isOutsideAp ??
                    selectedLicense?.premisesAddress?.isOutsideAp ??
                    selectedLicense?.licenseData?.addressOfManufacturingUnit?.isOutsideAp ??
                    selectedLicense?.addressOfManufacturingUnit?.isOutsideAp ??
                    false,
            },
            responsiblePerson: selectedLicense?.licenseData?.responsiblePerson || [],
            applicantFullName: selectedLicense?.licenseData?.applicantDetails?.fullName || '',
            applicantMobileNumber: selectedLicense?.licenseData?.applicantDetails?.mobileNumber || '',
            importedProducts: importedProductsWithAutoFill,
            ownProducts: ownProductsDetails,
        });
    }, [selectedLicense, reset, fertilizerData, getValues, setValue]);

    const getUsageGradeOptions = (index: number, category: string) => {
        // const selectedId = watch(`importedProducts.${index}.chooseFertilizerCategory`);
        if (!category) {
            console.log(`No category selected for product ${index}`);
            return [];
        }

        const selectedCategory = fertilizerData.find((cat) => cat.name === category);
        if (!selectedCategory) {
            console.warn(`No category found for selected ID: ${category}`, {
                availableCategories: fertilizerData.map((cat) => cat.name),
            });
            return [];
        }

        const gradeOptions =
            selectedCategory.grades?.map((grade) => ({
                label: grade.name,
                value: grade.id,
            })) || [];

        return gradeOptions;
    };

    const onSubmit = async (formData: Partial<FertilizersFormOAndA2>) => {
        try {
            const currentFormValues = getValues();

            if (!formData?.licenseNumber) {
                showErrorToast('License number is required');
                return;
            }

            const licenseId = selectedLicense.id;
            const finalFormData = {
                ...formData,
                licenseId: licenseId,
                importedProducts: currentFormValues.importedProducts,
                ownProducts: formData.ownProducts,
                firmName: currentFormValues.firmName,
                manufacturingUnitAddress: currentFormValues.manufacturingUnitAddress,
                responsiblePerson: currentFormValues.responsiblePerson,
                applicantFullName: currentFormValues.applicantFullName,
                applicantMobileNumber: currentFormValues.applicantMobileNumber,
            } as FertilizersFormOAndA2;
            console.log('Final form data:', finalFormData);
            const result = await updateFLicenseData(finalFormData, licenseId);
            reset({ licenseNumber: '' });
            setLicenseNumber('');
            setSelectedLicense(null);
            setLicenses([]);
            setIsLicenseSelected(false);
        } catch (error) {
            console.error('Error updating license data:', error);
            showErrorToast('Failed to update license data');
        }
    };

    const handleCardClick = (license: any) => {
        console.log('Selected license:', license);
        setSelectedLicense(license);
        setIsLicenseSelected(true);
    };

    const handleBack = () => {
        setSelectedLicense(null);
        setIsLicenseSelected(false);
        reset({ licenseNumber: '' });
        setLicenseNumber('');
        setLicenses([]);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault(); // Prevent form submission or other default behavior
            handleLicenseSearch();
        }
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-6 mt-20">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Form O</h1>
                        <p className="text-gray-600">
                            Search existing license to view and edit firm details (Read-only for Form O)
                        </p>
                    </div>

                    {!isLicenseSelected && (
                        <>
                            <Card className="bg-white shadow-lg rounded-2xl border border-gray-100">
                                <CardHeader>
                                    <CardTitle className="text-2xl font-bold text-gray-800">License Search</CardTitle>
                                </CardHeader>
                                <CardContent>

                                    <div className="flex gap-4">
                                        <div className="flex-1">
                                            <input
                                                type="text"
                                                value={licenseNumber}
                                                onChange={(e) => setLicenseNumber(e.target.value)}
                                                onKeyDown={handleKeyDown}
                                                placeholder="Enter license number to search"
                                                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={handleLicenseSearch}
                                            className="h-10 bg-olms-linear-gradient text-white py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                            style={{ background: `linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)` }}
                                        >
                                            {'Search'}
                                        </Button>
                                    </div>

                                </CardContent>
                            </Card>
                            {licenses.length > 0 && (
                                <Card className="bg-white shadow-lg rounded-2xl border border-gray-100">
                                    <CardHeader>
                                        <CardTitle className="text-2xl font-bold text-gray-800">Available Licenses</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {licenses.map((license, index) => (
                                                <Card
                                                    key={index}
                                                    className={`rounded-2xl border transition-all duration-300 cursor-pointer
                                                 ${selectedLicense?.id === license.id
                                                            ? 'border-2 border-green-500 shadow-md'
                                                            : 'border border-gray-200 hover:border-green-400 hover:shadow-md'
                                                        }`}
                                                    onClick={() => handleCardClick(license)}
                                                >
                                                    <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-green-100/40 to-transparent pointer-events-none rounded-2xl"></div>

                                                    <CardHeader className="pb-3 relative z-10">
                                                        <CardTitle
                                                            className={`text-lg sm:text-xl font-semibold truncate transition-colors duration-300 
                                                      ${selectedLicense?.id === license.id ? 'text-green-700' : 'text-gray-800 group-hover:text-green-600'}`}
                                                        >
                                                            {license.licenseNumber}
                                                        </CardTitle>
                                                    </CardHeader>

                                                    <CardContent className="relative z-10">
                                                        <div className="space-y-3 text-sm sm:text-base text-gray-700">
                                                            <div className="flex justify-between">
                                                                <span className="font-medium text-gray-600">Company Name</span>
                                                                <span className="text-gray-900 font-semibold text-right truncate max-w-[55%]">
                                                                    {license?.subCategory === 'MANUFACTURING_F_LICENSE'
                                                                        ? (
                                                                            license?.licenseData?.firmName ||
                                                                            license?.licenseData?.firmDetails?.firmName ||
                                                                            license?.firmName ||
                                                                            'N/A'
                                                                        )
                                                                        : license?.subCategory === 'MANUFACTURING_A2_LICENSE'
                                                                            ? (
                                                                                license?.licenseData?.businessDetails?.nameOfConcern ||
                                                                                license?.licenseData?.firmDetails?.firmName ||
                                                                                license?.firmName ||
                                                                                'N/A'
                                                                            )
                                                                            : (license?.category === 'WHOLESALE' || license?.category === 'RETAIL')
                                                                                ? (
                                                                                    license?.licenseData?.businessDetails?.nameOfConcern ||
                                                                                    license?.licenseData?.firmDetails?.firmName ||
                                                                                    license?.firmName ||
                                                                                    'N/A'
                                                                                )
                                                                                : (
                                                                                    license?.firmName || 'N/A'
                                                                                )
                                                                    }
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="font-medium text-gray-600">Category</span>
                                                                <span className="text-gray-900 font-semibold text-right truncate max-w-[55%]">
                                                                    {license.category || 'N/A'}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="font-medium text-gray-600">Subcategory</span>
                                                                <span className="text-gray-900 font-semibold text-right truncate max-w-[55%]">
                                                                    {license.subCategory || license?.licenseData?.retailLicenseType}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </>
                    )}

                    {isLicenseSelected && selectedLicense && (
                        <>
                            <Button
                                type="button"
                                onClick={handleBack}
                                className="mb-4 px-6 py-2 rounded-xl font-semibold bg-gray-600 hover:bg-gray-700 text-white shadow-md transition-all"
                            >
                                Back to Search
                            </Button>

                            <Card style={{ backgroundColor: 'white' }}>
                                <CardHeader>
                                    <CardTitle>License Details</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <OlmsFormInput
                                                control={control}
                                                name="licenseNumber"
                                                label="License Number"
                                                placeholder="License Number"
                                                disable
                                            />
                                        </div>
                                        <div>
                                            <OlmsFormInput
                                                control={control}
                                                name="firmName"
                                                label="Firm Name"
                                                placeholder="Enter firm name"
                                            />
                                        </div>
                                        <div>
                                            <DatePickerViews
                                                control={control}
                                                name="licenseIssuanceDate"
                                                label="License Issuance Date"
                                                placeHolder="License Issuance Date"
                                                disabled
                                            />
                                        </div>
                                        <div>
                                            <DatePickerViews
                                                control={control}
                                                name="licenseValidity"
                                                label="License Validity Date"
                                                placeHolder="License Validity Date"
                                            />
                                        </div>
                                        <div>
                                            <OlmsFormInput
                                                control={control}
                                                name="category"
                                                label="License Category"
                                                placeholder="Enter license category"
                                                disable
                                            />
                                        </div>
                                        <div>
                                            <OlmsFormInput
                                                control={control}
                                                name="subCategory"
                                                label="License Sub Category"
                                                placeholder="Enter license sub category"
                                                disable
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="text-lg font-semibold">Firm Address</h3>
                                        <AddressComponents
                                            control={control}
                                            namePrefix="manufacturingUnitAddress"
                                            isGeolocation
                                        />
                                    </div>

                                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                                        <DynamicArrayInput
                                            form={form}
                                            name="responsiblePerson"
                                            defaultValue={{
                                                personResponsibleDetails: {
                                                    name: '',
                                                    fatherName: '',
                                                    age: undefined,
                                                    mobileNumber: '',
                                                    designation: '',
                                                    qualification: '',
                                                    email: '',
                                                },
                                                presentAddressOfResponsiblePerson: {
                                                    doorNo: '',
                                                    location: '',
                                                    vtc: '',
                                                    mmc: '',
                                                    subDivision: '',
                                                    district: '',
                                                    state: 'Andhra Pradesh',
                                                    pinCode: '',
                                                    jurisdiction: undefined,
                                                    coordinates: '',
                                                    isOutsideAp: false,
                                                },
                                                permanentAddressOfresponsiblePersons: {
                                                    doorNo: '',
                                                    location: '',
                                                    vtc: '',
                                                    mmc: '',
                                                    subDivision: '',
                                                    district: '',
                                                    state: 'Andhra Pradesh',
                                                    pinCode: '',
                                                    jurisdiction: undefined,
                                                    coordinates: '',
                                                    isOutsideAp: false,
                                                },
                                            }}
                                            addButton={<span className="text-white">+ Add responsible person</span>}
                                            title="Responsible Person"
                                        >
                                            {(index: number) => (
                                                <div>
                                                    <Text className="text-left font-medium text-black">
                                                        Person Responsible {index + 1}
                                                    </Text>
                                                    <ResponsibleFertilizerForm
                                                        name={`responsiblePerson.${index}`}
                                                        accessToken={accessToken}
                                                        form={form}
                                                    />
                                                </div>
                                            )}
                                        </DynamicArrayInput>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="text-lg font-semibold">Owner Details</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <OlmsFormInput
                                                    control={control}
                                                    name="applicantFullName"
                                                    label="Owner Name"
                                                    placeholder="Enter owner name"
                                                />
                                            </div>
                                            <div>
                                                <OlmsFormInput
                                                    control={control}
                                                    name="applicantMobileNumber"
                                                    label="Owner's Registered Mobile Number"
                                                    placeholder="Enter registered mobile number"
                                                    disable={true}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {selectedLicense.subCategory !== 'MANUFACTURING_F_LICENSE' && selectedLicense.subCategory !== 'WHOLESALE_DISTRICT' && selectedLicense.subCategory !== 'WHOLESALE_DIVISIONAL' && selectedLicense.category !== 'RETAIL' ? (
                                <Card style={{ backgroundColor: 'white' }}>
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <CardTitle>Own Products</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                            <DynamicArrayInput
                                                form={form}
                                                name="ownProducts"
                                                defaultValue={{
                                                    nameOfProduct: '',
                                                    chooseGrades: [],
                                                }}
                                                addButton={<span className="text-white">+ Add Own Product</span>}
                                                title="Own Products"
                                            >
                                                {(index: number) => {
                                                    return (
                                                        <div>
                                                            <Text className="text-[#000000] text-lg font-semibold mb-4">
                                                                Own Products {index + 1}
                                                            </Text>
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <OlmsDropdownField
                                                                    control={control}
                                                                    label="Choose Fertilizer Category"
                                                                    items={fertilizerDropdownOptions}
                                                                    name={`ownProducts.${index}.nameOfProduct`}
                                                                    placeholder="Select Fertiliser Category"
                                                                    onChange={() => {
                                                                        setValue(`ownProducts.${index}.chooseGrades`, []);
                                                                    }}
                                                                />
                                                                <OLMSMultiSelectDropdown
                                                                    control={control}
                                                                    label="Grades and Composition"
                                                                    name={`ownProducts.${index}.chooseGrades`}
                                                                    items={getUsageGradeOptions(index, watch(`ownProducts.${index}.nameOfProduct`))}
                                                                    placeholder="Select grades"
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                }}
                                            </DynamicArrayInput>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <></>
                            )}

                            {selectedLicense.subCategory !== 'WHOLESALE_DISTRICT' && selectedLicense.subCategory !== 'WHOLESALE_DIVISIONAL' && selectedLicense.category !== 'RETAIL' ? (
                                <Card style={{ backgroundColor: 'white' }}>
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <CardTitle>{selectedLicense.subCategory == 'MANUFACTURING_F_LICENSE' ? 'Products' : 'Imported Products'}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                            <DynamicArrayInput
                                                form={form}
                                                name="importedProducts"
                                                defaultValue={{
                                                    chooseFertilizerCategory: '',
                                                    gradeAndComposition: [],
                                                }}
                                                addButton={<span className="text-white">+ Add Fertilizer</span>}
                                                title="Imported Products"
                                            >
                                                {(index: number) => {
                                                    return (
                                                        <div>
                                                            <Text className="text-[#000000] text-lg font-semibold mb-4">
                                                                Fertilizer {index + 1}
                                                            </Text>
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <OlmsDropdownField
                                                                    control={control}
                                                                    label="Choose Fertilizer Category"
                                                                    items={fertilizerDropdownOptions}
                                                                    name={`importedProducts.${index}.chooseFertilizerCategory`}
                                                                    placeholder="Select Fertiliser Category"
                                                                    onChange={() => {
                                                                        setValue(`importedProducts.${index}.gradeAndComposition`, []);
                                                                    }}
                                                                />
                                                                <OLMSMultiSelectDropdown
                                                                    control={control}
                                                                    label="Grades and Composition"
                                                                    name={`importedProducts.${index}.gradeAndComposition`}
                                                                    items={getUsageGradeOptions(index, watch(`importedProducts.${index}.chooseFertilizerCategory`))}
                                                                    placeholder="Select grades"
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                }}
                                            </DynamicArrayInput>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <></>
                            )}

                            <div className="grid grid-cols-3 items-center justify-center w-full">
                                <div></div>
                                <div className="flex items-center justify-center">
                                    <Button
                                        type="submit"
                                        className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                        style={{
                                            background: `linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)`,
                                        }}
                                    >
                                        {'Update'}
                                    </Button>
                                </div>
                                <div></div>
                            </div>
                        </>
                    )}
                </div>
            </form>
        </FormProvider>
    );
}