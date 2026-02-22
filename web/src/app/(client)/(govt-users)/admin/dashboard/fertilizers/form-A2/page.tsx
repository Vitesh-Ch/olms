'use client';

import { useState, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import {
    FertilizersFormOAndA2,
    ImportCategory,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizersFormInterfaces.interface';
import { findAllFertilizersSubcategories } from '@/actions/fertilizers/products/fertilizersProducts';
import {
    createFormA2License,
    findAllOtherStateA2LicensesByLicenseNumber,
    findOtherStateA2LicenseById,
    updateFormA2LicensebyId,
} from '@/actions/fertilizers/admin-changes/fertilizersFormOChanges';
import { useApiErrorHandler, useApiSuccessHandler } from '@/components/utils/error-handles';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { Card, CardContent } from '@/components/ui/card';
import LicenseForm from './components/LicenseForm';
import FormNavigation from './components/FormNavigation';
import SearchResults from './components/SearchResults';
import LicenseSearch from './components/LicenseSearch';
import { Button } from '@/components/ui/button';
import { addressValidation, dateValidation } from '@/sharedvalidation/validation-schema';

const formSchema = z.object({
    category: z.string().min(1, 'Category is required'),
    subCategory: z.string().min(1, 'Sub Category is required'),
    licenseNumber: z.string().min(1, 'License number is required'),
    licenseIssuanceDate: dateValidation('License Issuance Date'),
    licenseValidity: dateValidation('License Validity'),
    firmName: z.string().min(1, 'Firm name is required'),
    manufacturingUnitAddress: addressValidation(true, true, true, true, false, true, true),
    applicantFullName: z.string().optional(),
    applicantMobileNumber: z
        .string()
        .optional()
        .refine((val) => !val || /^\d+$/.test(val.trim()), {
            message: 'Mobile Number must be numeric',
        })
        .refine((val) => !val || /^[6-9]\d{9}$/.test(val.trim()), {
            message: 'Mobile Number must start with 6, 7, 8, or 9',
        })
        .refine((val) => !val || val.trim().length === 10, {
            message: 'Please provide a valid 10-digit mobile number',
        }),
    importedProducts: z
        .array(
            z.object({
                chooseFertilizerCategory: z.string().min(1, 'Fertilizer category is required'),
                gradeAndComposition: z.array(z.string().min(1, 'Grade must not be empty')).min(1, 'At least one grade type is required'),
            })
        )
        .optional(),
}).refine(
    (data) => {
        if (!data.licenseIssuanceDate || !data.licenseValidity) return true;
        return new Date(data.licenseValidity) > new Date(data.licenseIssuanceDate);
    },
    {
        message: 'License Validity must be after License Issuance Date',
        path: ['licenseValidity'],
    }
);;

const getDefaultFormValues = () => ({
    category: '',
    subCategory: '',
    licenseNumber: '',
    licenseIssuanceDate: null,
    licenseValidity: null,
    firmName: '',
    manufacturingUnitAddress: {
        doorNo: '',
        location: '',
        vtc: '',
        mmc: '',
        subDivision: '',
        district: '',
        state: '',
        pinCode: '',
        jurisdiction: undefined,
        coordinates: '',
        isOutsideAp: false,
    },
    responsiblePerson: [],
    applicantFullName: '',
    applicantMobileNumber: '',
    importedProducts: [],
});

export default function AddFormA2() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [searchLicenseNumber, setSearchLicenseNumber] = useState('');
    const [searchResults, setSearchResults] = useState<FertilizersFormOAndA2[] | undefined>([]);
    const [selectedLicense, setSelectedLicense] = useState<FertilizersFormOAndA2 | undefined>(undefined);
    const [isSearching, setIsSearching] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [isCreatingNew, setIsCreatingNew] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSearchClicked, setSearchClicked] = useState(false);
    const form = useForm({ resolver: zodResolver(formSchema), mode: 'all' });
    const { control, handleSubmit, reset, watch } = form;
    const handleApiError = useApiErrorHandler();
    const successToast = useApiSuccessHandler();
    const [fertilizerData, setFertilizerData] = useState<FertilizersSubcategory[]>([]);
    const [fertilizerDropdownOptions, setFertilizerDropdownOptions] = useState<{ label: string; value: string }[]>([]);

    const resetState = () => {
        setSelectedLicense(undefined);
        setShowCreateForm(false);
        setSearchLicenseNumber('');
        setSearchResults(undefined);
        setSearchClicked(false);
        setIsCreatingNew(false);
        reset(getDefaultFormValues());
    };

    useEffect(() => {
        const fetchFertilizerData = async () => {
            try {
                const response = await findAllFertilizersSubcategories();
                setFertilizerData(response);
                setFertilizerDropdownOptions(response.map((cat) => ({ label: cat.name, value: cat.name })));
            } catch (error) {
                console.error('error', error)
            }
        };
        fetchFertilizerData();
    }, []);

    const handleLicenseSearch = async () => {
        if (!searchLicenseNumber.trim()) return;
        setIsSearching(true);
        setSearchResults([]);
        setSelectedLicense(undefined);
        setShowCreateForm(false);
        try {
            const results = await findAllOtherStateA2LicensesByLicenseNumber(searchLicenseNumber);
            setSearchResults(results);
            if (results?.length === 0) setSearchClicked(true);
        } catch (error) {
            handleApiError(error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleLicenseCardClick = async (licenseId: string) => {
        try {
            const licenseData: FertilizersFormOAndA2 | undefined = await findOtherStateA2LicenseById(licenseId);
            setSelectedLicense(licenseData);
            setShowCreateForm(false);
            if (licenseData) {
                setIsCreatingNew(false);
                reset({
                    category: licenseData.category || '',
                    subCategory: licenseData.subCategory || '',
                    licenseNumber: licenseData.licenseNumber || '',
                    licenseIssuanceDate: licenseData.licenseIssuanceDate ? new Date(licenseData.licenseIssuanceDate) : null,
                    licenseValidity: licenseData.licenseValidity ? new Date(licenseData.licenseValidity) : null,
                    firmName: licenseData.firmName || '',
                    manufacturingUnitAddress: {
                        doorNo: licenseData.manufacturingUnitAddress?.doorNo || '',
                        location: licenseData.manufacturingUnitAddress?.location || '',
                        vtc: licenseData.manufacturingUnitAddress?.vtc || '',
                        mmc: licenseData.manufacturingUnitAddress?.mmc || '',
                        subDivision: licenseData.manufacturingUnitAddress?.subDivision || '',
                        district: licenseData.manufacturingUnitAddress?.district || '',
                        state: licenseData.manufacturingUnitAddress?.state || '',
                        pinCode: licenseData.manufacturingUnitAddress?.pinCode || '',
                        coordinates: licenseData.manufacturingUnitAddress?.coordinates || '',
                        isOutsideAp: licenseData.manufacturingUnitAddress?.isOutsideAp || false,
                    },
                    applicantFullName: licenseData.applicantFullName || '',
                    applicantMobileNumber: licenseData.applicantMobileNumber || '',
                    importedProducts: processProductArray(licenseData.importedProducts),
                });
            }
        } catch (error) {
            handleApiError(error);
        }
    };

    const handleCreateNewLicense = () => {
        setIsCreatingNew(true);
        setShowCreateForm(true);
        setSelectedLicense(undefined);
        setSearchLicenseNumber('');
        reset(getDefaultFormValues());
    };

    const processProductArray = (products: ImportCategory[] | undefined) => {
        return (
            products?.map((product) => {
                const matchingFertilizer = findMatchingFertilizer(product.chooseFertilizerCategory);
                const autoFilledCategory = product.chooseFertilizerCategory || '';
                const autoFilledGrade =
                    matchingFertilizer && product.gradeAndComposition?.length > 0
                        ? matchingFertilizer.grades
                            ?.filter((grade: any) => product.gradeAndComposition.includes(grade.id))
                            .map((grade: any) => grade.id) || product.gradeAndComposition
                        : product.gradeAndComposition || [];
                return { chooseFertilizerCategory: autoFilledCategory, gradeAndComposition: autoFilledGrade };
            }) || []
        );
    };

    const findMatchingFertilizer = (licenseCategory: string) => {
        if (!licenseCategory || !fertilizerData.length) return null;
        const normalizeString = (str: string) =>
            str
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, '')
                .replace(/\s+/g, ' ')
                .trim();
        const normalizedLicenseCategory = normalizeString(licenseCategory);
        return fertilizerData.find((fertilizer) => {
            const normalizedFertilizerName = normalizeString(fertilizer.name);
            return (
                normalizedFertilizerName === normalizedLicenseCategory ||
                normalizedFertilizerName.includes(normalizedLicenseCategory) ||
                normalizedLicenseCategory.includes(normalizedFertilizerName)
            );
        });
    };

    const getUsageGradeOptions = (index: number) => {
        const selectedId = watch(`importedProducts.${index}.chooseFertilizerCategory`);
        if (!selectedId) return [];
        const selectedCategory = fertilizerData.find((cat) => cat.name === selectedId);
        return selectedCategory?.grades?.map((grade) => ({ label: grade.name, value: grade.id })) || [];
    };

    const onSubmit = async (formData: Partial<FertilizersFormOAndA2>) => {
        setIsSubmitting(true);
        try {
            const currentFormValues = form.getValues();
            if (isCreatingNew) {
                const newLicenseData = {
                    ...currentFormValues,
                    importedProducts: currentFormValues.importedProducts,
                } as FertilizersFormOAndA2;
                const result = await createFormA2License(newLicenseData);
                if (result?.createdTimeStamp) {
                    successToast('License Created Successfully!!');
                    resetState();
                }
            } else {
                if (!selectedLicense?.licenseId) {
                    handleApiError('License ID not found for update');
                    return;
                }
                const finalFormData = {
                    ...formData,
                    licenseId: selectedLicense.licenseId,
                    importedProducts: currentFormValues.importedProducts,
                    firmName: currentFormValues.firmName,
                    manufacturingUnitAddress: currentFormValues.manufacturingUnitAddress,
                    responsiblePerson: currentFormValues.responsiblePerson,
                    applicantFullName: currentFormValues.applicantFullName,
                    applicantMobileNumber: currentFormValues.applicantMobileNumber,
                } as FertilizersFormOAndA2;
                const result = await updateFormA2LicensebyId(selectedLicense.licenseId, finalFormData);
                if (result.updatedTimeStamp) {
                    successToast('Record Updated Successfully!!');
                    resetState();
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-6 mt-24">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Form A2</h1>
                            <p className="text-gray-600">
                                Search existing license to view and edit firm details or create a new license
                            </p>
                        </div>

                        <div>
                            {' '}
                            <Button
                                type="button"
                                onClick={handleCreateNewLicense}
                                className="h-10 bg-olms-linear-gradient text-white py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                style={{ background: `linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)` }}
                            >
                                Create New License
                            </Button>
                        </div>
                    </div>
                    {!selectedLicense && !showCreateForm && (
                        <LicenseSearch
                            searchLicenseNumber={searchLicenseNumber}
                            setSearchLicenseNumber={setSearchLicenseNumber}
                            handleLicenseSearch={handleLicenseSearch}
                            isSearching={isSearching}
                        />
                    )}
                    {!selectedLicense && !showCreateForm && searchResults && searchResults.length > 0 && (
                        <SearchResults searchResults={searchResults} handleLicenseCardClick={handleLicenseCardClick} />
                    )}
                    {searchResults && searchResults.length === 0 && isSearchClicked && !isCreatingNew && (
                        <Card>
                            <CardContent className="text-center py-8">
                                <p className="text-gray-600 text-lg mb-4">No License Matched</p>
                            </CardContent>
                        </Card>
                    )}
                    {(selectedLicense || showCreateForm) && (
                        <FormNavigation
                            showCreateForm={showCreateForm}
                            handleCreateNewLicense={handleCreateNewLicense}
                            resetState={resetState}
                        />
                    )}

                    {(selectedLicense || showCreateForm) && (
                        <LicenseForm
                            isCreatingNew={isCreatingNew}
                            selectedLicense={selectedLicense}
                            control={control}
                            form={form}
                            accessToken={accessToken}
                            fertilizerDropdownOptions={fertilizerDropdownOptions}
                            getUsageGradeOptions={getUsageGradeOptions}
                            isSubmitting={isSubmitting}
                        />
                    )}
                </div>
            </form>
        </FormProvider>
    );
}
