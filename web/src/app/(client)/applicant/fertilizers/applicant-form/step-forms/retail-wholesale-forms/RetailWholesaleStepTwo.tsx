'use client';

import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import AddressComponents from '@/components/addressFields';
import { IndianStates } from '@/sharedutilities/enum/states';
import { retailLicenseTypeDropdownItems, wholeSaleLicenseTypeDropdownItems } from '@/components/utils/fertilizers-dropdown-items';
import {
    FertilizersRetailFormData,
    RetailLicenseType,
} from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersRetailStep2Schema, FertilizersWholesaleStep2Schema } from '@/sharedvalidation/fertilizers-license-schemas';
import { F2ApplicationType } from '@/sharedutilities/enum/fertilizers';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { useShowMessageToast } from '@/components/shared/toasts';
import { FormMessage } from '@/components/ui/form';
import { FertilizersFormDataTypeForRetailAndWholesale } from '@/sharedinterfaces/seeds/seedsTypes';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';

// Extend the retail schema with custom validation for Private Retail License
const ExtendedRetailStep2Schema = FertilizersRetailStep2Schema.refine(
    (data) => data.retailLicenseType !== RetailLicenseType.PRIVATE_RETAIL || data.toApplyFor === true,
    {
        message: "Can't apply without the certificate",
        path: ['toApplyFor'],
    }
);

interface RetailStepTwoProps {
    onNext: (data: Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData>) => void;
    onPrevious: () => void;
    selectedType?: string;
    applicationData?: FertilizerRetailApplication | FertilizersWholesaleApplication | LegacyFertilizerDetails;
    isFromLegacy?: boolean;
}

export function RetailWholesaleStepTwo({ onNext, onPrevious, applicationData, selectedType, isFromLegacy }: RetailStepTwoProps) {
    const validationSchema = selectedType === 'wholesale' ? FertilizersWholesaleStep2Schema : ExtendedRetailStep2Schema;

    const form = useForm<Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData>>({
        resolver: zodResolver(validationSchema),
        mode: 'onChange',
    });

    const {
        control,
        handleSubmit,
        formState: { isValid, errors },
        watch,
        register,
        reset,
        setValue,
        trigger,
    } = form;

    const retailType = watch('retailLicenseType');

    const toApplyFor = watch('toApplyFor');
    const { showMessageToast } = useShowMessageToast();
    const [isDisabled, setIsDisabled] = useState(false);

    useEffect(() => {
        if (retailType === RetailLicenseType.PRIVATE_RETAIL && toApplyFor === false) {
            setIsDisabled(true);
            showMessageToast("Private Retail License Can't apply with the certificate");
        } else {
            setIsDisabled(false);
        }
    }, [retailType, toApplyFor]);

    useEffect(() => {
        console.log('wholesaleData', applicationData);
        if (applicationData?.formData) {
            reset({
                ...(selectedType === 'wholesale'
                    ? {
                        wholesaleLicenseType:
                            (applicationData?.formData as FertilizersWholesaleFormData)?.wholesaleLicenseType || undefined,
                    }
                    : {
                        retailLicenseType:
                            (applicationData?.formData as FertilizersRetailFormData)?.retailLicenseType || undefined,
                        toApplyFor: (applicationData?.formData as FertilizersRetailFormData)?.toApplyFor,
                    }),

                businessDetails: {
                    nameOfConcern:
                        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.businessDetails
                            ?.nameOfConcern || '',
                    f2ApplicationType:
                        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.businessDetails
                            ?.f2ApplicationType || undefined,
                },

                saleAddress: {
                    doorNo:
                        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress?.doorNo || '',
                    location:
                        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress?.location || '',
                    vtc: (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress?.vtc || '',
                    mmc: (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress?.mmc || '',
                    subDivision:
                        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress?.subDivision ||
                        '',
                    district:
                        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress?.district || '',
                    pinCode:
                        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress?.pinCode || '',
                    coordinates:
                        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress?.coordinates ||
                        '',
                    state: IndianStates.ANDHRA_PRADESH,
                },
                storageAddress: applicationData?.formData?.storageAddress?.length
                    ? applicationData?.formData?.storageAddress
                    : [
                        {
                            doorNo: '',
                            location: '',
                            vtc: '',
                            mmc: '',
                            subDivision: '',
                            district: '',
                            pinCode: '',
                            coordinates: '',
                            state: IndianStates.ANDHRA_PRADESH,
                        },
                    ],
            });
        }
    }, [applicationData, reset, selectedType]);

    const onSubmit = async (data: Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData>) => {
        console.log('data in submit step', data)
        onNext(data);
    };

    const onErrors = (errors: unknown) => {
        console.log('errors', errors);
    };

    const watchedStorage = watch('storageAddress') || [];
    const lastStorageIndex = watchedStorage.length - 1;
    const lastStorageEntry = watchedStorage[lastStorageIndex] || {};

    const isLastStorageEntryValid =
        lastStorageEntry.doorNo?.trim() &&
        lastStorageEntry.location?.trim() &&
        lastStorageEntry.vtc?.trim() &&
        lastStorageEntry.mmc?.trim() &&
        lastStorageEntry.subDivision?.trim() &&
        lastStorageEntry.district?.trim() &&
        lastStorageEntry.state?.trim() &&
        lastStorageEntry.coordinates?.trim() &&
        lastStorageEntry.pinCode?.length === 6;

    const saleAddress = watch('saleAddress') || ({} as Address);

    const isSaleAddressEntryValid =
        saleAddress.doorNo?.trim() &&
        saleAddress.location?.trim() &&
        saleAddress.vtc?.trim() &&
        saleAddress.mmc?.trim() &&
        saleAddress.district?.trim() &&
        saleAddress.coordinates?.trim() &&
        saleAddress.pinCode?.length === 6;

    const handleCopySaleAddressAddress = () => {
        if (saleAddress) {
            setValue('storageAddress.0.state', saleAddress?.state);
            setValue('storageAddress.0.district', saleAddress.district);
            setValue('storageAddress.0.subDivision', saleAddress.subDivision);
            setValue('storageAddress.0.mmc', saleAddress.mmc);
            setValue('storageAddress.0.vtc', saleAddress.vtc);
            setValue('storageAddress.0.location', saleAddress.location);
            setValue('storageAddress.0.doorNo', saleAddress.doorNo);
            setValue('storageAddress.0.pinCode', saleAddress.pinCode);
            setValue('storageAddress.0.coordinates', saleAddress.coordinates);
        }
        trigger('storageAddress.0');
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit, onErrors)}>
                <div className="mt-8">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        {selectedType === 'wholesale' ? 'Wholesale' : 'Retail'} license type
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="mt-8 grid grid-cols-2 gap-x-12 gap-y-7">
                        <OlmsDropdownField
                            control={form.control}
                            name={selectedType === 'wholesale' ? 'wholesaleLicenseType' : 'retailLicenseType'}
                            label={`Choose ${selectedType === 'wholesale' ? 'wholesale' : 'retail'} marketing license type`}
                            items={
                                selectedType === 'wholesale' ? wholeSaleLicenseTypeDropdownItems : retailLicenseTypeDropdownItems
                            }
                            placeholder={`Choose ${selectedType === 'wholesale' ? 'wholesale' : 'retail'} marketing license type`}
                            disable={isFromLegacy}
                        />
                    </div>

                    {selectedType !== 'wholesale' && retailType === RetailLicenseType.PRIVATE_RETAIL && (
                        <div className="mt-4">
                            <Text className="text-sm font-medium text-gray-700 mb-8">
                                To apply for a Private Retail License, you must possess a Bachelor of Science in Agriculture or
                                Chemistry or Diploma in Agriculture Science from a recognised University. Continue?
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsYesOrNoField control={control} name="toApplyFor" />
                        </div>
                    )}
                </div>

                <div className="mt-8 mb-16">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        Business details
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="mt-8 grid grid-cols-2 gap-x-12 gap-y-7">
                        <OlmsFormInput
                            control={form.control}
                            name="businessDetails.nameOfConcern"
                            placeholder="Name of the Firm"
                            label="Firm Name"
                            disable={isFromLegacy}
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
                                    <label htmlFor={`f2ApplicationType-${type}`} className="ml-3 block text-md text-gray-700">
                                        {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase().replace(/_/g, ' ')}
                                    </label>
                                </div>
                            ))}
                        </div>
                        {errors?.businessDetails?.f2ApplicationType?.message && (
                            <FormMessage className="text-olms-secondary-red mt-4">
                                {errors.businessDetails.f2ApplicationType.message}
                            </FormMessage>
                        )}
                    </div>
                </div>

                <div className="mt-6">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        Address of sale unit
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents
                            control={control}
                            namePrefix="saleAddress"
                            isGeolocation={true}
                            isState={true}
                            isStateDisabled
                            disable={isFromLegacy}
                            selectedType={isFromLegacy ? 'LegacyMapping' : ''}
                        />
                    </div>
                </div>

                <div>
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        Godown Address
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <Text className="font-semibold text-md text-black text-left">Godown Address</Text>
                        <DynamicArrayInput
                            form={form}
                            name="storageAddress"
                            defaultValue={{
                                doorNo: '',
                                location: '',
                                state: IndianStates.ANDHRA_PRADESH,
                                pinCode: '',
                                district: '',
                                mmc: '',
                                vtc: '',
                                subDivision: '',
                                coordinates: '',
                            }}
                            addButton={<span className="text-white">+ Add Godown address</span>}
                            disable={!isLastStorageEntryValid}
                            title="Godown address"
                        >
                            {(index: number) => (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <Text className="font-semibold text-md text-black text-left mb-4">
                                            Godown Address {index + 1}
                                        </Text>
                                        {index === 0 && (
                                            <Button
                                                type="button"
                                                className="  rounded-[5px] px-4 py-2 text-sm text-white hover:opacity-90 focus:outline-none mt-4"
                                                style={{
                                                    background: 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
                                                }}
                                                onClick={handleCopySaleAddressAddress}
                                                disabled={!isSaleAddressEntryValid}
                                            >
                                                Same as Sale Unit Address
                                            </Button>
                                        )}
                                    </div>
                                    <AddressComponents
                                        control={control}
                                        namePrefix={`storageAddress.${index}`}
                                        isGeolocation={true}
                                        isState={true}
                                        isStateDisabled={true}
                                    />
                                </div>
                            )}
                        </DynamicArrayInput>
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
                        disabled={isDisabled}
                        className="h-14 w-48 bg-olms-linear-gradient px-4 py-4 rounded-md text-xl text-white hover:opacity-90 focus:outline-none"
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
    );
}
