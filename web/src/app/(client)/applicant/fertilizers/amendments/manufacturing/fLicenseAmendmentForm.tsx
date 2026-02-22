import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { redirect } from 'next/navigation';
import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import {
    AdditionOfStorageUnit,
    ChangeInAddressOfManufacturingDetails,
    ChangeInChemistDetails,
    ChangeInNameOfManufacturingUnit,
    ChangeInResponsiblePerson,
    DeletionOfStorageUnit,
    AdditionOfFertilizer,
    CancellationOfLicense,
    AdditionOfFertilizersBasedOnForms,
    AdditionOfA2Products,
    FertilizersManufacturingLicenseAmendments,
    RequiredAmendmentDocs,
} from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import {
    FertilizersManufacturingFAmendments,
    FertilizersManufacturingA2Amendments,
    FertilizersManufacturingWholeSaleAmendments,
} from '@/sharedutilities/enum/amendments';
import {
    AdditionOfStorageUnitSchema,
    ChangeInAddressOfManufacturingDetailsSchema,
    ChangeInNameOfManufacturingDetailsSchema,
    CancellationOfLicenseSchema,
    ChangeInAddressOfA2ManufacturingDetailsSchema,
    ChangeInChemistSchema,
    ChangeInNameForRetialAndWholeSaleSchema,
    ChangeInResponsiblePersonSchema,
    deletionOfStorageSchema,
    AdditionOfFertilizerSchema,
    additionOfFertilizersBasedOnFormA2Schema,
    additionOfA2ProductsSchema,
} from '@/sharedvalidation/fertilizersAmendmentSchemas';
import {
    DropdownItem,
    FertilizersA2Amendments,
    FertilizersFAmendments,
    FertilizersWholeSaleAmendments,
} from '@/components/utils/dropdown-options';
import { FertilizersChangeInNameOfManufacturingUnit } from '../amendmentOptions/fchangeInNameOfManufactruingUnit';
import { FertilizersAdditionOfStorageUnit } from '../amendmentOptions/additionOfStorageUnit';
import { FertilizersChangeInAddressOfManufacturingUnit } from '../amendmentOptions/fchangeInAddressOfManufacturingUnit';
import { FertilizersCancellationOfLicense } from '../amendmentOptions/cancellationOfLicense';
import { SubCategory } from '@/sharedutilities/enum/type';
import { Category } from '@/sharedutilities/enum/category';
import { DeleteOfStorageUnit } from '../amendmentOptions/deleteOfStorageUnit';
import { ChangeInResponsible } from '../amendmentOptions/ChangeOfResponsible';
import { ChangeInChemist } from '../amendmentOptions/ChangeInChemist';
import { AdditionOfFertilizers } from '../amendmentOptions/additionOfFertilizers';
import AdditionOfFertilizersBasedOnFormsforA2AndRetail from '../amendmentOptions/additionOfFertilizersBasedOnForms';
import { AdditionOfA2ProductsForm } from '../amendmentOptions/additionOfA2Products';
import { FertilizerA2Type } from '@/sharedutilities/enum/fertilizers';
import { z } from 'zod';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { useShowErrorToast } from '@/components/shared/toasts';
import { FertilizersRetailFormData, RetailLicenseType } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';

interface FertilizersLicenseAmendmentsFormProps {
    onNext: (data: FertilizersManufacturingLicenseAmendments, dropdownLength: number) => void;
    amendmentApplication: FertilizerApplicationDataType;
    subCategory: SubCategory;
    category: Category;
    newAmendment: boolean;
    isCancellationOnly: boolean;
}

export default function FertilizersLicenseAmendmentsForm({
    onNext,
    amendmentApplication,
    subCategory,
    category,
    newAmendment,
    isCancellationOnly = false,
}: FertilizersLicenseAmendmentsFormProps) {
    const { showErrorToast } = useShowErrorToast();
    const application =
        (amendmentApplication?.formData as FertilizersManufacturingFLicenseFormData)?.fLicenseSubCategories ?? [];

    const [selectedAmendment, setSelectedAmendment] = useState<string[]>([]);
    const [types, setTypes] = useState<FertilizerA2Type[]>([]);
    const [prevFirmTypes, setPrevFirmTypes] = useState<string[]>([]);
    const [rawSubcategories, setRawSubcategories] = useState<FertilizersSubcategory[]>(application ? Object.values(application) : []);
    const [importedProductsAccordionStates, setImportedProductsAccordionStates] = useState<{ [key: number]: string[] }>({});

    const getAmendmentDropDown = () => {
        let result: DropdownItem[];
        if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
            result = FertilizersFAmendments;
        } else if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
            result = FertilizersA2Amendments;
        } else {
            result = FertilizersWholeSaleAmendments;
        }

        if (isCancellationOnly === true) {
            return result.filter(item => item.value === "Cancellation of License");
        }
        return result.filter((item) =>
            !prevFirmTypes.includes(item.value) &&
            (item.value !== "Cancellation of License" || prevFirmTypes.length === 0)
        );
    };

    const getValidationSchema = () => {
        if (selectedAmendment.length === 0) {
            return z.object({
                firmType: z.array(z.string()).nonempty('Please select an amendment'),
            });
        }

        if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
            if (selectedAmendment.includes(FertilizersManufacturingFAmendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS)) {
                return ChangeInAddressOfManufacturingDetailsSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingFAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT)) {
                return ChangeInNameOfManufacturingDetailsSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingFAmendments.ADDITION_OF_STORAGE_UNIT)) {
                return AdditionOfStorageUnitSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingFAmendments.DELETION_OF_STORAGE_UNIT)) {
                return deletionOfStorageSchema(amendmentApplication.formData?.storageAddress?.length);
            } else if (selectedAmendment.includes(FertilizersManufacturingFAmendments.CANCELLATION_OF_LICENSE)) {
                return CancellationOfLicenseSchema(true);
            } else if (selectedAmendment.includes(FertilizersManufacturingFAmendments.CHANGE_IN_RESPONSIBLE_PERSON)) {
                return ChangeInResponsiblePersonSchema(false);
            } else if (selectedAmendment.includes(FertilizersManufacturingFAmendments.CHANGE_IN_CHEMIST_DETAILS)) {
                return ChangeInChemistSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingFAmendments.ADDITION_OF_FERTILIZERS)) {
                return AdditionOfFertilizerSchema(rawSubcategories);
            }
        }

        if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
            if (selectedAmendment.includes(FertilizersManufacturingA2Amendments.CHANGE_IN_RESPONSIBLE_PERSON)) {
                return ChangeInResponsiblePersonSchema(false);
            } else if (selectedAmendment.includes(FertilizersManufacturingA2Amendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT)) {
                return ChangeInNameOfManufacturingDetailsSchema;
            } else if (
                selectedAmendment.includes(FertilizersManufacturingA2Amendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS)
            ) {
                return ChangeInAddressOfA2ManufacturingDetailsSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingA2Amendments.ADDITION_OF_STORAGE_UNIT)) {
                return AdditionOfStorageUnitSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingA2Amendments.DELETION_OF_STORAGE_UNIT)) {
                return deletionOfStorageSchema(amendmentApplication.formData?.storageAddress?.length);
            } else if (selectedAmendment.includes(FertilizersManufacturingA2Amendments.ADDITION_OF_FERTILIZERS_BASED_ON_FORMS)) {
                return additionOfFertilizersBasedOnFormA2Schema(types);
            } else if (selectedAmendment.includes(FertilizersManufacturingA2Amendments.CANCELLATION_OF_LICENSE)) {
                return CancellationOfLicenseSchema(false);
            } else if (selectedAmendment.includes(FertilizersManufacturingA2Amendments.CHANGE_IN_CHEMIST_DETAILS)) {
                return ChangeInChemistSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingA2Amendments.ADDITION_OF_PRODUCTS)) {
                return additionOfA2ProductsSchema;
            }
        }

        if (category === Category.WHOLESALE) {
            if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT)) {
                return ChangeInAddressOfA2ManufacturingDetailsSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME)) {
                return ChangeInNameForRetialAndWholeSaleSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_STORAGE_UNIT)) {
                return AdditionOfStorageUnitSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.DELETION_OF_STORAGE_UNIT)) {
                return deletionOfStorageSchema(amendmentApplication.formData?.storageAddress?.length);
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_FERTILIZERS)) {
                return additionOfFertilizersBasedOnFormA2Schema(types);
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.CANCELLATION_OF_LICENSE)) {
                return CancellationOfLicenseSchema(false);
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_RESPONSIBLE_PERSON)) {
                return ChangeInResponsiblePersonSchema(false);
            }
        }

        if (category === Category.RETAIL) {
            if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT)) {
                return ChangeInAddressOfA2ManufacturingDetailsSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME)) {
                return ChangeInNameForRetialAndWholeSaleSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_STORAGE_UNIT)) {
                return AdditionOfStorageUnitSchema;
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.DELETION_OF_STORAGE_UNIT)) {
                return deletionOfStorageSchema(amendmentApplication.formData?.storageAddress?.length);
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_FERTILIZERS)) {
                return additionOfFertilizersBasedOnFormA2Schema(types);
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.CANCELLATION_OF_LICENSE)) {
                return CancellationOfLicenseSchema(false);
            } else if (selectedAmendment.includes(FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_RESPONSIBLE_PERSON)) {
                return ChangeInResponsiblePersonSchema((amendmentApplication?.formData as FertilizersRetailFormData)?.retailLicenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY);
            }
        }

        return z.object({
            firmType: z.array(z.string()).nonempty('Please select an amendment'),
        });
    };

    const _defaultValues = {
        firmType: amendmentApplication?.amendmentData?.firmType || [],
        changeInResponsiblePerson: amendmentApplication?.amendmentData?.changeInResponsiblePerson || ({} as ChangeInResponsiblePerson),
        changeInChemistDetails: amendmentApplication?.amendmentData?.changeInChemistDetails || ({} as ChangeInChemistDetails),
        changeInAddressOfManufacturingDetails: amendmentApplication?.amendmentData?.changeInAddressOfManufacturingDetails || ({} as ChangeInAddressOfManufacturingDetails),
        changeInNameOfManufacturingUnit: amendmentApplication?.amendmentData?.changeInNameOfManufacturingUnit || ({} as ChangeInNameOfManufacturingUnit),
        additionOfStorageUnit: amendmentApplication?.amendmentData?.additionOfStorageUnit || ({} as AdditionOfStorageUnit),
        deletionOfStorageUnit: amendmentApplication?.amendmentData?.deletionOfStorageUnit || ({} as DeletionOfStorageUnit),
        additionOfFertilizers: amendmentApplication?.amendmentData?.additionOfFertilizers || ({} as AdditionOfFertilizer),
        cancellationOfLicense: amendmentApplication?.amendmentData?.cancellationOfLicense || ({} as CancellationOfLicense),
        additionOfFertilizersBasedOnForms: {
            fertilizerType: amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.fertilizerType || [],
            formFDetails: amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.formFDetails || [],
            importedProducts: amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.importedProducts || [],
            formODetails: amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.formODetails || [],
            formA2Details: amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.formA2Details || [],
        } as AdditionOfFertilizersBasedOnForms,
        additionOfA2Products: amendmentApplication?.amendmentData?.additionOfA2Products || ({} as AdditionOfA2Products),
        requiredAmendmentDocs: amendmentApplication?.amendmentData?.requiredAmendmentDocs || ({} as RequiredAmendmentDocs),
        challanDetails: amendmentApplication?.amendmentData?.challanDetails || ({} as ChallanDetails),
    }

    const form = useForm({
        mode: 'all',
        resolver: zodResolver(getValidationSchema()),
        defaultValues: _defaultValues,
    });

    const { handleSubmit, reset, setValue, watch, formState: { isValid } } = form;

    const firmTypeValue = watch('firmType');

    const onSubmit = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
        let firmType = [...new Set([...prevFirmTypes, ...(selectedAmendment || [])])]; // Merge and deduplicate firm types

        if (
            firmType.includes('Cancellation of License') &&
            firmType[firmType.length - 1] !== 'Cancellation of License'
        ) {
            firmType = firmType.filter((type) => type !== 'Cancellation of License');
        }
        if (firmType.includes('Deletion of Storage Unit') && amendmentApplication?.formData?.storageAddress?.length === 1) {
            firmType = firmType.filter((type) => type !== 'Deletion of Storage Unit')
        }

        data.additionOfFertilizersBasedOnForms = {
            ...data.additionOfFertilizersBasedOnForms,
            fertilizerType: types,
        };

        const completeData: FertilizersManufacturingLicenseAmendments = {
            ...amendmentApplication.amendmentData,
            firmType: firmType || [],
            changeInResponsiblePerson:
                data.changeInResponsiblePerson ??
                amendmentApplication.amendmentData?.changeInResponsiblePerson ??
                ({} as ChangeInResponsiblePerson),
            changeInChemistDetails:
                data.changeInChemistDetails ??
                amendmentApplication.amendmentData?.changeInChemistDetails ??
                ({} as ChangeInChemistDetails),
            changeInAddressOfManufacturingDetails:
                data.changeInAddressOfManufacturingDetails ??
                amendmentApplication.amendmentData?.changeInAddressOfManufacturingDetails ??
                ({} as ChangeInAddressOfManufacturingDetails),
            changeInNameOfManufacturingUnit:
                data.changeInNameOfManufacturingUnit ??
                amendmentApplication.amendmentData?.changeInNameOfManufacturingUnit ??
                ({} as ChangeInNameOfManufacturingUnit),
            additionOfStorageUnit:
                data.additionOfStorageUnit ??
                amendmentApplication.amendmentData?.additionOfStorageUnit ??
                ({} as AdditionOfStorageUnit),
            deletionOfStorageUnit:
                data.deletionOfStorageUnit ??
                amendmentApplication.amendmentData?.deletionOfStorageUnit ??
                ({} as DeletionOfStorageUnit),
            additionOfFertilizers:
                data.additionOfFertilizers ??
                amendmentApplication.amendmentData?.additionOfFertilizers ??
                ({} as AdditionOfFertilizer),
            cancellationOfLicense:
                data.cancellationOfLicense !== undefined ? data.cancellationOfLicense :
                    ((firmType.includes('Cancellation of License') && firmType[firmType.length - 1] !== 'Cancellation of License')) ? amendmentApplication.amendmentData?.cancellationOfLicense ??
                        ({} as CancellationOfLicense) : {} as CancellationOfLicense,
            additionOfFertilizersBasedOnForms: {
                ...amendmentApplication.amendmentData?.additionOfFertilizersBasedOnForms,
                ...data.additionOfFertilizersBasedOnForms,
                fertilizerType: types, // Ensure types are included
            },
            additionOfA2Products:
                data.additionOfA2Products ??
                amendmentApplication.amendmentData?.additionOfA2Products ??
                ({} as AdditionOfA2Products),
            requiredAmendmentDocs:
                data.requiredAmendmentDocs ??
                amendmentApplication.amendmentData?.requiredAmendmentDocs ??
                ({} as RequiredAmendmentDocs),
            challanDetails: data.challanDetails ?? amendmentApplication.amendmentData?.challanDetails ?? ({} as ChallanDetails),
        };

        if (completeData.firmType?.includes('Deletion of Storage Unit') && !completeData.firmType?.includes('Addition of Storage Unit')) {
            const applicationStoragesLength = amendmentApplication.formData.storageAddress.length;
            const deletionStoragesLength = data.deletionOfStorageUnit?.indexesToDelete.length
            if (applicationStoragesLength && deletionStoragesLength && applicationStoragesLength === deletionStoragesLength) {
                showErrorToast('If you want to delete these Godown units. Please add a new one to delete');
                return;
            }
        }
        console.log('completeData', completeData)

        onNext(completeData as FertilizersManufacturingLicenseAmendments, getAmendmentDropDown().length);
    };

    const handleDropdownChange = (e: { target: { value: string } }) => {
        const value = e.target.value;
        setSelectedAmendment(value ? [value] : []); // Ensure empty selection is handled
        setValue('firmType', value ? [value] : []);
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            reset(_defaultValues);
            setSelectedAmendment((amendmentApplication?.amendmentData?.firmType as string[]) || []);
            setPrevFirmTypes((amendmentApplication?.amendmentData?.firmType as string[]) || []);
        }
    }, [amendmentApplication?.amendmentData, reset]);

    useEffect(() => {
        if (newAmendment) {
            setPrevFirmTypes(form.getValues('firmType') as string[]);
            form.setValue('firmType', []);
            setSelectedAmendment([]);
        }
    }, [newAmendment]);

    const onErrors = (errors: any) => {
        console.log('errors', errors)
        if (errors.additionOfFertilizersBasedOnForms?.importedProducts) {
            const newAccordionStates: { [key: number]: string[] } = {};
            errors.additionOfFertilizersBasedOnForms.importedProducts.forEach((productError: any, index: number) => {
                if (productError?.importCategory?.fertilizerGrade) {
                    const gradeErrors = productError.importCategory.fertilizerGrade;
                    const accordionKeys = Object.keys(gradeErrors || {}).map((key, index) => `grade-${index}`);
                    newAccordionStates[index] = accordionKeys;
                }
            });
            setImportedProductsAccordionStates(newAccordionStates);
        }
    }

    const amendmentName =
        subCategory === SubCategory.MANUFACTURING_F_LICENSE
            ? 'Fertilizers Manufacturing F Amendments'
            : subCategory === SubCategory.MANUFACTURING_A2_LICENSE
                ? 'Fertilizers Manufacturing A2 Amendments'
                : category === Category.WHOLESALE
                    ? 'Fertilizers Marketing Wholesale Amendments'
                    : 'Fertilizers Marketing Retail Amendments';

    const isChangeInAddress =
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingFAmendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT);

    const isChangeInName =
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingFAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME);

    const isAdditionOfStorage =
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingFAmendments.ADDITION_OF_STORAGE_UNIT) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.ADDITION_OF_STORAGE_UNIT) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_STORAGE_UNIT);

    const isDeletionOfStorage =
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingFAmendments.DELETION_OF_STORAGE_UNIT) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.DELETION_OF_STORAGE_UNIT) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingWholeSaleAmendments.DELETION_OF_STORAGE_UNIT);

    const isChangeInResponsible =
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingFAmendments.CHANGE_IN_RESPONSIBLE_PERSON) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.CHANGE_IN_RESPONSIBLE_PERSON) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_RESPONSIBLE_PERSON);

    const isCancellation =
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingFAmendments.CANCELLATION_OF_LICENSE) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.CANCELLATION_OF_LICENSE) ||
        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingWholeSaleAmendments.CANCELLATION_OF_LICENSE);

    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit, onErrors)}>
                <div className="container my-10">
                    <div className="mb-4">
                        <Text className="text-left text-[#0B5F72] text-2xl font-bold">{amendmentName}</Text>
                    </div>

                    <div className="relative w-full">
                        <select
                            id="firmType"
                            name="firmType"
                            value={selectedAmendment[0] || ''}
                            onChange={handleDropdownChange}
                            className="w-full appearance-none rounded-[10px] border border-gray-300 bg-white px-4 py-3 text-gray-700 text-base shadow-sm focus:border-[#4BBA5C] focus:outline-none focus:ring-2 focus:ring-[#4BBA5C]"
                        >
                            <option value="" className="text-gray-400">
                                Select Amendment Type
                            </option>
                            {getAmendmentDropDown().map((item, idx) => (
                                <option key={idx} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-600">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>

                    {isChangeInAddress && (
                        <FertilizersChangeInAddressOfManufacturingUnit
                            amendmentApplication={amendmentApplication}
                            form={form}
                            subCategory={subCategory}
                            category={category}
                        />
                    )}

                    {isChangeInName && (
                        <FertilizersChangeInNameOfManufacturingUnit
                            amendmentApplication={amendmentApplication}
                            form={form}
                            subCategory={subCategory}
                            category={category}
                        />
                    )}

                    {isAdditionOfStorage && (
                        <FertilizersAdditionOfStorageUnit
                            amendmentApplication={amendmentApplication}
                            form={form}
                        />
                    )}

                    {isDeletionOfStorage &&
                        (amendmentApplication?.formData?.storageAddress?.length > 1 ? (
                            <DeleteOfStorageUnit
                                amendmentApplication={amendmentApplication}
                                form={form}
                                subCategory={subCategory}
                                category={category}
                            />
                        ) : (
                            <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                                This license has only one Godown Address and cannot be deleted
                            </Text>
                        ))}

                    {(selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingFAmendments.CHANGE_IN_CHEMIST_DETAILS) ||
                        selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.CHANGE_IN_CHEMIST_DETAILS)) && (
                            <ChangeInChemist
                                amendmentApplication={amendmentApplication}
                                form={form}
                            />
                        )}

                    {isChangeInResponsible && (
                        <ChangeInResponsible
                            amendmentApplication={amendmentApplication}
                            form={form}
                            category={category}
                        />
                    )}

                    {selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingFAmendments.ADDITION_OF_FERTILIZERS) &&
                        subCategory === SubCategory.MANUFACTURING_F_LICENSE && (
                            <AdditionOfFertilizers amendmentApplication={amendmentApplication} form={form} selectedTypes={setRawSubcategories} />
                        )}

                    {(selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.ADDITION_OF_FERTILIZERS_BASED_ON_FORMS) ||
                        (selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_FERTILIZERS) &&
                            (category === Category.WHOLESALE || category === Category.RETAIL))) && (
                            <AdditionOfFertilizersBasedOnFormsforA2AndRetail
                                amendmentApplication={amendmentApplication}
                                form={form}
                                typesSelected={setTypes}
                                importedProductsAccordionStates={importedProductsAccordionStates}
                            />
                        )}

                    {selectedAmendment[selectedAmendment.length - 1] === (FertilizersManufacturingA2Amendments.ADDITION_OF_PRODUCTS) && (
                        <AdditionOfA2ProductsForm amendmentApplication={amendmentApplication} form={form} />
                    )}

                    {isCancellation && (
                        <FertilizersCancellationOfLicense amendmentApplication={amendmentApplication} form={form} subCategory={subCategory} />
                    )}

                    <div className="flex justify-between mb-52 items-center w-full">
                        <Button
                            type="button"
                            onClick={() => redirect('/applicant/my-licence')}
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{ background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)' }}
                        >
                            <span className="flex-grow text-center">Back</span>
                        </Button>
                        {selectedAmendment?.length > 0 && (
                            <Button
                                type="submit"
                                className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                                style={{ backgroundColor: isValid ? '#4BBA5C' : '#D9534F' }}
                            // disabled={firmTypeValue && firmTypeValue.includes('Deletion of Storage Unit') && amendmentApplication?.formData?.storageAddress?.length === 1}
                            >
                                <span className="flex-grow text-center">Submit</span>
                                <ChevronRight style={{ width: '30px', height: '30px' }} />
                            </Button>
                        )}
                    </div>
                </div>
            </form>
        </FormProvider>
    );
}