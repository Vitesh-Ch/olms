'use client';

import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { InclusionOfStorageStockPointDoc } from '@/sharedutilities/enum/amendments';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import {
    PesticidesManufacturingAmendmentApplicationtype,
    PesticidesManufacturingAmendmentFormDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { RequiredDocsForStorageStockPoint } from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { PesticidesBothFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { LeaveLicenseAmendmentType } from '@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { PesticidesLeaveLicenseFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { getDistrictName, getSubDivisionName } from '@/components/utils/helpers';

type RequiredDocsFieldPaths = keyof RequiredDocsForStorageStockPoint;
const requiredDocsFields: RequiredDocsFieldPaths[] = ['ownershipCertificate', 'proposedStorageStock', 'copyOfLicense'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    ownershipCertificate: InclusionOfStorageStockPointDoc.OWNERTSHIP_CERTIFICATE,
    proposedStorageStock: InclusionOfStorageStockPointDoc.PROPOSED_STORAGE_STOCK,
    copyOfLicense: InclusionOfStorageStockPointDoc.COPY_OF_LICENSE,
    requestLetter: InclusionOfStorageStockPointDoc.REQUEST_LETTER,
};

export function DeletionOfStorageStockPointForm({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const { control } = form;
    const toBeDeletedRef = useRef<Set<number>>(new Set());

    const toggleIndexTobeDeleted = (index: number) => {
        const currentSet = toBeDeletedRef.current;

        if (currentSet.has(index)) {
            currentSet.delete(index);
        } else {
            currentSet.add(index);
        }
    };

    const getInitialDocs = useCallback(
        (
            data?:
                | ManufacturingAmendmentType
                | PcoAmendmentType
                | BioPesticideTypes
                | RetailAmendmentType
                | LeaveLicenseAmendmentType
        ): RequiredDocsForStorageStockPoint => ({
            ownershipCertificate:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfStorageStockPoint
                    ?.requiredDocs?.ownershipCertificate || [],
            proposedStorageStock:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfStorageStockPoint
                    ?.requiredDocs?.proposedStorageStock || [],
            copyOfLicense:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfStorageStockPoint
                    ?.requiredDocs?.copyOfLicense || [],
            requestLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfStorageStockPoint
                    ?.requiredDocs?.requestLetter || []
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForStorageStockPoint>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = (
            amendmentApplication?.amendmentData as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType
        )?.deletionOfStorageStockPoint?.requiredDocs;

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                ...amendmentApplication.amendmentData,
                deletionOfStorageStockPoint: {
                    indexesOfStorageAddressToBeDeleted: Array.from(toBeDeletedRef.current),
                    requiredDocs: requiredDocs || {},
                    existedStorageAddress: {
                        ...((amendmentApplication?.formData as PesticidesManufacturingAmendmentFormDataType)?.storageAddress ||
                            []),
                    },
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'deletionOfStorageStockPoint.requiredDocs',
    });
console.log(amendmentApplication, 'amendmentApplication?.formData');
    const storageAddress = (
        amendmentApplication?.formData as PesticidesBothFormData | BioPesticidesFormData | PesticidesLeaveLicenseFormData
    )?.storageAddress;

 const manufacturingAddress = (
        amendmentApplication?.formData as PesticidesBothFormData | BioPesticidesFormData | PesticidesLeaveLicenseFormData
    )?.manufacturingAddress;

    const additionalStorageAddress =
        (amendmentApplication?.formData as PesticidesBothFormData | BioPesticidesFormData | PesticidesLeaveLicenseFormData)
            ?.additionalStockPointAddress ?? [];

    const storageAddresses = [storageAddress, ...additionalStorageAddress];
console.log('storageAddresses', storageAddresses);
    const dropdownItems = storageAddresses.map((item, index) => ({
        label: `${item?.doorNo}`,
        value: JSON.stringify(item),
        index,
    }));

    return (
        <div className="mb-4 mt-4">
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-black">Existing Storage Address </Text>
                {storageAddresses.map((item, index) => (
                    <div key={index} className=" w-full bg-[#F4F4F4] mt-4">
                        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4 mt-2">
                            <b>Address {index + 1} :</b> {item?.doorNo},{item?.location},{getSubDivisionName(item?.district, item?.subDivision)},{getDistrictName(item?.district)},{item?.pinCode}
                        </Text>
                    </div>
                ))}
            </div>
            {storageAddresses.length <= 1 ? (
                <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                    This license has only one storage/processing unit and cannot be deleted
                </Text>
            ) : (
                <>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-black">
                            Select Storage Address to delete
                        </Text>
                    </div>
                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                        <OLMSMultiSelectDropdown
                            control={control}
                            name={'deletionOfStorageStockPoint.existedStorageAddress'}
                            label="CIBRCDETAILS"
                            items={dropdownItems}
                            placeholder={'storage address'}
                            onSelectOrDeselect={(item) => {
                                toggleIndexTobeDeleted(item.index!);
                                form.setValue(
                                    'deletionOfStorageStockPoint.indexesOfStorageAddressToBeDeleted',
                                    Array.from(toBeDeletedRef.current),
                                    { shouldDirty: true }
                                );
                            }}
                        />
                        <br />
                        <div>
                            <Text className="text-sm text-black font-semibold mt-1 mb-4">Multi selection dropdown</Text>
                        </div>
                    </div>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                            List of the Required Documents <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <Text className="text-xs text-black font-semibold mt-1 mb-4">Deletion of storage unit</Text>
                        <div className="grid gap-x-20 gap-y-6 mt-5">
                            {requiredDocsFields.map((field) => (
                                <OlmsFileUpload
                                    key={field}
                                    control={control}
                                    name={`deletionOfStorageStockPoint.requiredDocs.${field}`}
                                    label={field}
                                    text={fieldToEnumMap[field]}
                                    selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                                    onFileUpload={(files) => handleFilesUpload(files, field)}
                                    onRemove={(doc) =>
                                        handleFilesRemove(doc, field, amendmentApplication?.id || '', amendmentApplication)
                                    }
                                />
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
