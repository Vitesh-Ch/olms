import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { useEffect } from 'react';
import {
    FertilizerApplicationDataType,
    FertilizersFormDataTypeForRetailAndWholesale,
} from '@/sharedinterfaces/seeds/seedsTypes';
import {
    FertilizersManufacturingLicenseAmendments,
} from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { SubCategory } from '@/sharedutilities/enum/type';
import AddressComponents from '@/components/addressFields';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { Category } from '@/sharedutilities/enum/category';

interface ExtendedAddress {
    coordinates?: string;
    doorNo?: string;
    location?: string;
    vtc?: string;
    mmc?: string;
    district?: string;
    pinCode?: string;
}

const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
    { key: 'coordinates', label: 'Coordinates' },
    { key: 'doorNo', label: 'Door No' },
    { key: 'location', label: 'Street/Area/Location' },
    { key: 'vtc', label: 'Village/Town/City' },
    { key: 'mmc', label: 'Mandal' },
    { key: 'district', label: 'District' },
    { key: 'pinCode', label: 'Pincode' },
];

export function FertilizersChangeInAddressOfManufacturingUnit({
    amendmentApplication,
    form,
    subCategory,
    category,
}: {
    amendmentApplication: FertilizerApplicationDataType;
    form: UseFormReturn<any>;
    subCategory: string;
    category: Category;
}) {
    useEffect(() => {
        form.reset({
            ...form.getValues(),
            changeInAddressOfManufacturingDetails: {
                ...form.getValues('changeInAddressOfManufacturingDetails'),
                existingManufacturingUnit:
                    (amendmentApplication?.amendmentData as FertilizersManufacturingLicenseAmendments)
                        ?.changeInAddressOfManufacturingDetails?.existingManufacturingUnit || '',
                existingManufacturingUnitAddress:
                    (amendmentApplication?.amendmentData as FertilizersManufacturingLicenseAmendments)
                        ?.changeInAddressOfManufacturingDetails?.existingManufacturingUnitAddress || '',
                proposedManufaturingAddress:
                    (amendmentApplication?.amendmentData as FertilizersManufacturingLicenseAmendments)
                        ?.changeInAddressOfManufacturingDetails?.proposedManufaturingAddress || {},
            },
        });
    }, [amendmentApplication?.amendmentData, form]);

    let existingPremisesAddress: any = null;
    let firmName: string = '';
    let formData;
    if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
        formData = amendmentApplication?.formData as FertilizersManufacturingFLicenseFormData;
        existingPremisesAddress = formData?.premisesAddress;
        firmName = formData?.firmName ?? formData?.firmDetails?.firmName ?? '';
    } else if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
        formData = amendmentApplication?.formData as FertilizersManufacturingA2LicenseFormData;
        existingPremisesAddress = formData?.addressOfManufacturingUnit;
        firmName = formData?.businessDetails?.nameOfConcern || '';
    } else {
        formData = amendmentApplication?.formData as FertilizersFormDataTypeForRetailAndWholesale;
        existingPremisesAddress = formData?.saleAddress;
        firmName = formData?.businessDetails?.nameOfConcern || '';
    }

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    {`Existing ${category !== Category.MANUFACTURING ? 'Sale Premises' : 'Manufacturing Unit'} address`} <span className="text-olms-secondary-red">*</span>
                </Text>

                <div className="rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                    <Text className="font-semibold text-md text-black text-left mt-4">{`Existing ${category !== Category.MANUFACTURING ? 'Sale' : 'Manufacturing'} Unit name`}</Text>
                    <Text className="text-gray-700">{firmName}</Text>
                    <Text className="font-semibold text-md text-black text-left mt-4">Existing address</Text>
                    {existingPremisesAddress && typeof existingPremisesAddress === 'object' ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '180px 1fr',
                            gap: '8px 12px',
                            fontSize: '14px',
                            lineHeight: '1.6',
                            alignItems: 'baseline'
                        }}>
                            {addressFields.map(({ key, label }) => {
                                const value = existingPremisesAddress[key];
                                if (!value) return null;

                                let displayValue = String(value);

                                if (key === 'district') {
                                    displayValue = getDistrictName(value ?? '') || displayValue;
                                } else if (key === 'mmc') {
                                    displayValue =
                                        getMandalName(existingPremisesAddress.district ?? '', value ?? '') || displayValue;
                                } else if (key === 'vtc') {
                                    displayValue =
                                        getVillageName(
                                            existingPremisesAddress.district ?? '',
                                            existingPremisesAddress.mmc ?? '',
                                            value ?? '',
                                        ) || displayValue;
                                }

                                return (
                                    <div key={key} style={{ display: 'contents' }}>
                                        <span style={{ fontWeight: '600', textAlign: 'left', color: '#1f2937', whiteSpace: 'nowrap' }}>
                                            {label}:
                                        </span>
                                        <span>
                                            {displayValue}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p>No Address Data Available</p>
                    )}
                </div>
            </div>

            <div className="mt-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4 mb-3">
                    {`Proposed ${category !== Category.MANUFACTURING ? 'sale' : 'manufacturing'} unit address`} <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="mt-4">
                    <AddressComponents
                        control={form.control}
                        namePrefix="changeInAddressOfManufacturingDetails.proposedManufaturingAddress"
                        isGeolocation={true}
                    />
                </div>
            </div>
        </div>
    );
}
