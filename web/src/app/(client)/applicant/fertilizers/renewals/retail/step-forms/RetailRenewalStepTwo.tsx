'use client';

import { Controller, FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { F2ApplicationType } from '@/sharedutilities/enum/fertilizers';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { retailLicenseTypeDropdownItems, wholeSaleLicenseTypeDropdownItems } from '@/components/utils/fertilizers-dropdown-items';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import AddressComponents from '@/components/addressFields';
import { IndianStates } from '@/sharedutilities/enum/states';
import { FertilizersRetailRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { RetailRenewalStepTwoSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { FertilizersWholesaleRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersRetailFormData, RetailLicenseType } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { useShowMessageToast } from '@/components/shared/toasts';
import { Address } from '@/sharedinterfaces/address/address.interface';

type RenewalFormData = FertilizersRetailRenewalFormData | FertilizersWholesaleRenewalFormData;
type ApplicationData = FertilizerRetailApplication | FertilizersWholesaleApplication;
interface RenewalStepTwoProps {
    onNext: (data: Partial<RenewalFormData>) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData?: ApplicationData;
}

export function RenewalStepTwo({
    onNext,
    onPrevious,
    applicationData,
    selectedType,
}: RenewalStepTwoProps) {
    const retailLicenseType = applicationData?.renewalData?.renewalFormData?.exsistingData?.retailLicenseType ?? (applicationData?.formData as FertilizersRetailFormData)?.retailLicenseType;
    const wholesaleLicenseType = applicationData?.renewalData?.renewalFormData?.exsistingData?.wholesaleLicenseType ?? (applicationData?.formData as FertilizersWholesaleFormData)?.wholesaleLicenseType;
    const businessDetailsData = applicationData?.renewalData?.renewalFormData?.praposedData?.businessDetails;
    const saleAddressData = applicationData?.formData?.saleAddress;
    const proposedSaleAddressData = applicationData?.renewalData?.renewalFormData?.praposedData?.saleAddress;
    const proposedStorageAddressData = applicationData?.renewalData?.renewalFormData?.praposedData?.storageAddress;
    const [sameAddress, setSameAddress] = useState(false);

    const form = useForm<RenewalFormData>({
        resolver: zodResolver(RetailRenewalStepTwoSchema(sameAddress, selectedType)),
        mode: 'all',
        defaultValues: {
            exsistingData: {
                retailLicenseType: undefined,
                wholesaleLicenseType: undefined,
                toApplyFor: true,
                businessDetails: {
                    nameOfConcern: '',
                },
                saleAddress: {
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    subDivision: '',
                    district: '',
                    pinCode: '',
                    coordinates: '',
                    state: IndianStates.ANDHRA_PRADESH
                },
            },
            praposedData: {
                businessDetails: {
                    nameOfConcern: '',
                    f2ApplicationType: undefined,
                },
                isNewFirm: undefined,
                saleAddress: {
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    subDivision: '',
                    district: '',
                    pinCode: '',
                    coordinates: '',
                    state: IndianStates.ANDHRA_PRADESH
                },
                storageAddress: [
                    {
                        doorNo: '',
                        location: '',
                        vtc: '',
                        mmc: '',
                        subDivision: '',
                        district: '',
                        pinCode: '',
                        coordinates: '',
                        state: IndianStates.ANDHRA_PRADESH
                    },
                ],
            },
        },
    });

    const { control, handleSubmit, formState: { errors, isValid }, watch, register, reset, setValue, trigger } = form;

    useEffect(() => {
        console.log('applicationData', applicationData)
        if (applicationData && applicationData?.formData) {
            const hasProposedSaleAddress = proposedSaleAddressData && (
                proposedSaleAddressData.doorNo ||
                proposedSaleAddressData.location ||
                proposedSaleAddressData.vtc ||
                proposedSaleAddressData.mmc ||
                proposedSaleAddressData.subDivision ||
                proposedSaleAddressData.district ||
                proposedSaleAddressData.pinCode ||
                proposedSaleAddressData.coordinates
            );
            setSameAddress(hasProposedSaleAddress ? true : false);

            reset({
                exsistingData: {
                    ...form.getValues('exsistingData'),
                    ...(selectedType === 'retail' ? {
                        retailLicenseType: retailLicenseType,
                        toApplyFor: true,
                        wholesaleLicenseType: undefined
                    } : {
                        wholesaleLicenseType: wholesaleLicenseType,
                        retailLicenseType: undefined
                    }),
                    businessDetails: {
                        nameOfConcern: applicationData.renewalData?.renewalFormData.exsistingData?.businessDetails?.nameOfConcern ?? applicationData.formData?.businessDetails?.nameOfConcern ?? '',
                    },
                    saleAddress: saleAddressData
                    ? {
                        ...saleAddressData,
                        state: saleAddressData.state || IndianStates.ANDHRA_PRADESH,
                        }
                    : {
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
                },
                praposedData: {
                    ...form.getValues('praposedData'),
                    businessDetails: {
                        nameOfConcern: businessDetailsData?.nameOfConcern || '',
                        f2ApplicationType: businessDetailsData?.f2ApplicationType || undefined,
                    },
                    isNewFirm: applicationData.renewalData?.renewalFormData?.praposedData?.isNewFirm ?? false,
                    saleAddress: proposedSaleAddressData ?? {
                        doorNo: '',
                        location: '',
                        vtc: '',
                        mmc: '',
                        subDivision: '',
                        district: '',
                        pinCode: '',
                        coordinates: '',
                        state: IndianStates.ANDHRA_PRADESH
                    },
                    storageAddress:
                        proposedStorageAddressData && proposedStorageAddressData.length > 0
                            ? proposedStorageAddressData
                            : [
                                {
                                    doorNo: '',
                                    location: '',
                                    vtc: '',
                                    mmc: '',
                                    subDivision: '',
                                    district: '',
                                    pinCode: '',
                                    state: IndianStates.ANDHRA_PRADESH,
                                    coordinates: '',
                                },
                            ],
                },
            });
        }
        const saleAddressChanged =
        applicationData?.renewalData?.renewalFormData?.praposedData?.isSaleAddressChanged ?? false;

        setValue('praposedData.isSaleAddressChanged', saleAddressChanged, { shouldValidate: true });
        setSameAddress(saleAddressChanged);

    }, [applicationData, selectedType, reset, retailLicenseType, wholesaleLicenseType, businessDetailsData, saleAddressData, proposedSaleAddressData, proposedStorageAddressData]);

    const retailType = watch('exsistingData.retailLicenseType');
    const isNewFirm = watch('praposedData.isNewFirm');

    const toApplyFor = watch('exsistingData.toApplyFor');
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

    const watchedStorage = watch('praposedData.storageAddress') || [];
    const lastStorageIndex = watchedStorage.length - 1;
    const lastStorageEntry = watchedStorage[lastStorageIndex] || {};

    const isLastStorageEntryValid =
        lastStorageEntry.doorNo?.trim() &&
        lastStorageEntry.location?.trim() &&
        lastStorageEntry.vtc?.trim() &&
        lastStorageEntry.mmc?.trim() &&
        lastStorageEntry.district?.trim() &&
        lastStorageEntry.state?.trim() &&
        lastStorageEntry.coordinates?.trim() &&
        lastStorageEntry.pinCode?.length === 6;

    const onSubmit = async (data: RenewalFormData) => {
        if (data.praposedData?.isNewFirm === false && data.praposedData?.businessDetails?.nameOfConcern) {
            data.praposedData.businessDetails.nameOfConcern = '';
        }
        console.log('data in renewal retail two', data)
        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        console.log(errors)
    }

    const saleAddress = watch('exsistingData.saleAddress');
    const proposedSaleAddress = watch('praposedData.saleAddress') || ({} as Address);

    const isPremisesEntryValid = sameAddress ? (
        proposedSaleAddress?.doorNo?.trim() &&
        proposedSaleAddress?.location?.trim() &&
        proposedSaleAddress?.vtc?.trim() &&
        proposedSaleAddress?.mmc?.trim() &&
        proposedSaleAddress?.district?.trim() &&
        proposedSaleAddress?.coordinates?.trim() &&
        proposedSaleAddress?.pinCode?.length === 6) : (
        saleAddress?.doorNo?.trim() &&
        saleAddress?.location?.trim() &&
        saleAddress?.vtc?.trim() &&
        saleAddress?.mmc?.trim() &&
        saleAddress?.district?.trim() &&
        saleAddress?.coordinates?.trim() &&
        saleAddress?.pinCode?.length === 6
    );

    const handleCopyPremisesAddress = () => {
        if (sameAddress && proposedSaleAddress) {
            setValue('praposedData.storageAddress.0.state', proposedSaleAddress?.state);
            setValue('praposedData.storageAddress.0.district', proposedSaleAddress.district);
            setValue('praposedData.storageAddress.0.subDivision', proposedSaleAddress.subDivision);
            setValue('praposedData.storageAddress.0.mmc', proposedSaleAddress.mmc);
            setValue('praposedData.storageAddress.0.vtc', proposedSaleAddress.vtc);
            setValue('praposedData.storageAddress.0.location', proposedSaleAddress.location);
            setValue('praposedData.storageAddress.0.doorNo', proposedSaleAddress.doorNo);
            setValue('praposedData.storageAddress.0.pinCode', proposedSaleAddress.pinCode);
            setValue('praposedData.storageAddress.0.coordinates', proposedSaleAddress.coordinates);
        } else {
            setValue('praposedData.storageAddress.0.state', saleAddress?.state);
            setValue('praposedData.storageAddress.0.district', saleAddress?.district);
            setValue('praposedData.storageAddress.0.subDivision', saleAddress?.subDivision);
            setValue('praposedData.storageAddress.0.mmc', saleAddress?.mmc);
            setValue('praposedData.storageAddress.0.vtc', saleAddress?.vtc);
            setValue('praposedData.storageAddress.0.location', saleAddress?.location);
            setValue('praposedData.storageAddress.0.doorNo', saleAddress?.doorNo);
            setValue('praposedData.storageAddress.0.pinCode', saleAddress?.pinCode);
            setValue('praposedData.storageAddress.0.coordinates', saleAddress?.coordinates);
        }
        trigger('praposedData.storageAddress.0');
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                <div className="mt-8">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        {selectedType === 'wholesale' ? 'Wholesale' : 'Retail'} license type
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="mt-8 grid grid-cols-2 gap-x-12 gap-y-7">
                        <OlmsDropdownField
                            control={form.control}
                            name={
                                selectedType === 'wholesale'
                                    ? 'exsistingData.wholesaleLicenseType'
                                    : 'exsistingData.retailLicenseType'
                            }
                            label={`Choose ${selectedType === 'wholesale' ? 'wholesale' : 'retail'} marketing license level`}
                            items={
                                selectedType === 'wholesale'
                                    ? wholeSaleLicenseTypeDropdownItems
                                    : retailLicenseTypeDropdownItems
                            }
                            placeholder={`Choose ${selectedType === 'wholesale' ? 'wholesale' : 'retail'} marketing license level`}
                            disable
                        />
                    </div>
                    {selectedType !== 'wholesale' && retailType === RetailLicenseType.PRIVATE_RETAIL && (
                        <div className="mt-4">
                            <Text className="text-sm font-medium text-gray-700 mb-8">
                                To apply for a Private Retail License, you must possess a Bachelor of Science in Agriculture or
                                Chemistry or Diploma in Agriculture Science from a recognised University. Continue?
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsYesOrNoField control={control} name='exsistingData.toApplyFor' disabled />
                        </div>
                    )}
                </div>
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
                                placeholder="Firm Name"
                                label="Firm Name"
                                disable
                            />
                        </div>
                        <div className="mb-4 mt-5">
                            <Controller
                                control={control}
                                name={`praposedData.isNewFirm`}
                                render={({ field }) => (
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={field.value || false}
                                            onChange={(e) => {
                                                field.onChange(e.target.checked);
                                                setValue('praposedData.isNewFirm', e.target.checked, { shouldValidate: true });
                                                setValue('praposedData.businessDetails.nameOfConcern', '');
                                            }}
                                            className="mr-2 h-5 w-5 accent-green-600 border-gray-300 focus:ring-green-500"
                                        />
                                        Would you like to change Firm Name?
                                    </label>
                                )}
                            />
                        </div>
                        {isNewFirm && (
                            <div className="mt-8 grid grid-cols-2 gap-x-12 gap-y-7">
                                <OlmsFormInput
                                    control={form.control}
                                    name="praposedData.businessDetails.nameOfConcern"
                                    placeholder="Firm Name"
                                    label="Firm Name"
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
                                        />
                                        <label htmlFor={`f2ApplicationType-${type}`} className="ml-3 block text-md text-gray-700">
                                            {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase().replace(/_/g, ' ')}
                                        </label>
                                    </div>
                                ))}
                                {errors.praposedData?.businessDetails?.f2ApplicationType && (
                                    <Text className="text-sm text-olms-secondary-red mt-2">
                                        {errors.praposedData?.businessDetails?.f2ApplicationType.message}
                                    </Text>
                                )}
                            </div>
                        </div>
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
                            namePrefix="exsistingData.saleAddress"
                            isGeolocation={true}
                            isState={true}
                            disable
                        />
                    </div>
                </div>
                    <div className="mb-4 mt-5">
                        <Controller
                            control={control}
                            name={`praposedData.isSaleAddressChanged`}
                            render={({ field }) => (
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={field.value || false}
                                        onChange={(e) => {
                                            field.onChange(e.target.checked)
                                            setSameAddress(e.target.checked);
                                            const checked = e.target.checked;
                                            if (!checked) {
                                                setValue('praposedData.saleAddress', {}, { shouldValidate: true });
                                            }
                                        }}
                                        className="mr-2 h-5 w-5 accent-green-600 border-gray-300 focus:ring-green-500"
                                    />
                                    Would you like to change the address of sale unit?
                                </label>
                            )}
                        />
                    </div>

                {sameAddress === true && (
                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents control={control} namePrefix="praposedData.saleAddress" isGeolocation={true} isState={true} />
                    </div>
                )}

                <div>
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        Godown Address
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <DynamicArrayInput
                            form={form}
                            name="praposedData.storageAddress"
                            defaultValue={{
                                doorNo: '',
                                location: '',
                                state: IndianStates.ANDHRA_PRADESH,
                                pinCode: '',
                                district: '',
                                mmc: '',
                                vtc: '',
                                subDivision: '',
                            }}
                            addButton={<span className="text-white">+ Add Godown address</span>}
                            disable={!isLastStorageEntryValid}
                            title="Godown address"
                        >
                            {(index: number) => (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                    <div className="flex justify-between items-center mb-4 mt-2">
                                        <Text className="font-semibold text-md text-black text-left mb-4">
                                            Godown Address {index + 1}
                                        </Text>
                                        {index === 0 && (
                                            <Button
                                                type="button"
                                                className="rounded-[5px] px-4 py-2 text-sm text-white hover:opacity-90 focus:outline-none"
                                                style={{
                                                    background: 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
                                                }}
                                                onClick={handleCopyPremisesAddress}
                                                disabled={!isPremisesEntryValid}
                                            >
                                                Same as Sale Unit Address
                                            </Button>
                                        )}
                                    </div>
                                    <AddressComponents
                                        control={control}
                                        namePrefix={`praposedData.storageAddress.${index}`}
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