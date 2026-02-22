'use clinet';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import React, { useEffect } from 'react';
import { Text } from '@/components/ui/typography';
import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { SubCategory } from '@/sharedutilities/enum/type';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { Category } from '@/sharedutilities/enum/category';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';

export function DeleteOfStorageUnit({
    amendmentApplication,
    form,
    subCategory,
    category,
}: {
    amendmentApplication: FertilizerApplicationDataType;
    form: UseFormReturn<any>;
    subCategory: string;
    category: string;
}) {
    const { watch, setValue } = useFormContext();

    const address = amendmentApplication?.formData?.storageAddress || [];

    const items: { label: string; value: string }[] = address.map((item, index) => ({
        label: `Godown Unit ${index + 1}     (${item.doorNo}, ${getVillageName(item.district ?? '', item.mmc ?? '', item.vtc ?? '') ?? ''}, ${getMandalName(item.district ?? '', item.mmc ?? '') ?? ''}, ${getDistrictName(item.district ?? '') ?? ''}, ${item.state}, ${item.pinCode})`,
        value: index.toString(),
    }));

    let existingPremisesAddress: any = null;
    let formData;
    if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
        formData = amendmentApplication?.formData as FertilizersManufacturingFLicenseFormData;
        existingPremisesAddress = formData?.storageAddress;
    } else if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
        formData = amendmentApplication?.formData as FertilizersManufacturingA2LicenseFormData;
        existingPremisesAddress = formData?.storageAddress;
    } else if (category === Category.WHOLESALE) {
        formData = amendmentApplication?.formData as unknown as FertilizersWholesaleFormData;
        existingPremisesAddress = formData?.storageAddress;
    } else {
        formData = amendmentApplication?.formData as unknown as FertilizersRetailFormData;
        existingPremisesAddress = formData?.storageAddress;
    }

    useEffect(() => {
        const deletionData = amendmentApplication?.amendmentData?.deletionOfStorageUnit;

        if (deletionData?.requiredDocsForDeletion) {
            form.reset({
                ...form.getValues(),
                deletionOfStorageUnit: {
                    ...form.getValues('deletionOfStorageUnit'),
                    choosedStorageAddress: deletionData.choosedStorageAddress || [],
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form]);

    const nameOfAddress = watch('deletionOfStorageUnit.choosedStorageAddress');
    useEffect(() => {
        if (Array.isArray(nameOfAddress)) {
            const parsedIndexes = nameOfAddress.map((item) => parseInt(item, 10));
            setValue('deletionOfStorageUnit.indexesToDelete', parsedIndexes);
        }
    }, [nameOfAddress]);

    return (
        <div className="mb-4 mt-4">
            <div>
                <div className="rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                    <Text className="font-semibold text-md text-black text-left mt-4">
                        Choose the Godown unit(s) to delete
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    {existingPremisesAddress && typeof existingPremisesAddress === 'object' ? (
                        <div>
                            <OLMSMultiSelectDropdown
                                control={form.control}
                                name="deletionOfStorageUnit.choosedStorageAddress"
                                label="Choose Godown unit"
                                items={items}
                                placeholder="Choose Godown unit(s)"
                            />
                        </div>
                    ) : (
                        <p>No Address Data Available</p>
                    )}
                </div>
            </div>
        </div>
    );
}
