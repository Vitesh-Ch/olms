'use client';

import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { RequiredDocsForSaleStockPoint } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfStoragePoint';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';

type RequiredDocsFieldPaths = keyof RequiredDocsForSaleStockPoint;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'copyOfPrevious',
    'letterRequesting',
    'copyOfPesticide',
    'addressOfOffice',
    'copiesOfPCs',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    copyOfPrevious: 'Copy of Previous Endorsement',
    letterRequesting: 'Letter requesting for approval of Amendment',
    copyOfPesticide: 'Copy of Pesticide License',
    addressOfOffice: 'Address of Office',
    copiesOfPCs: 'Copies of Principal Certificates',
};

export default function DeletionOfSaleStockPointForm({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: PesticidesMarketingApplication;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') || '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const { control, setValue, watch } = form;

    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): RequiredDocsForSaleStockPoint => ({
            copyOfPrevious: data?.deletionOfSalePoint?.requiredDocs?.copyOfPrevious || [],
            letterRequesting: data?.deletionOfSalePoint?.requiredDocs?.letterRequesting || [],
            copyOfPesticide: data?.deletionOfSalePoint?.requiredDocs?.copyOfPesticide || [],
            addressOfOffice: data?.deletionOfSalePoint?.requiredDocs?.addressOfOffice || [],
            copiesOfPCs: data?.deletionOfSalePoint?.requiredDocs?.copiesOfPCs || [],
        }),
        [amendmentApplication?.amendmentData] // Add dependency here
    );
    const saleAddress = amendmentApplication?.formData?.saleAddress || [];

    const formatAddress = (input: Address | Address[] | undefined): string | string[] => {
        if (!input) return "";

        const format = (address: Address): string => {
            return [
                `D.No:-${address.doorNo}`,
                address.location,
                address.vtc ? getVillageName(address.district, address.mmc, address.vtc) : '',
                address.mmc ? getMandalName(address.district, address.mmc) : '',
                address.district ? getDistrictName(address.district) : '',
                address.state ? address.state : 'Andhra Pradesh',
                `Pin Code: ${address.pinCode}`
            ].filter(Boolean).join(", ");
        };

        if (Array.isArray(input)) {
            return input.map(addr => format(addr));
        } else {
            return format(input);
        }
    };

    const items: { label: string; value: string }[] = saleAddress.map((item, index) => ({
            label: `Storage Unit ${index + 1} (${formatAddress(item)})`,
        value: index.toString(),
    }));

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForSaleStockPoint>(() =>
        getInitialDocs(amendmentApplication.amendmentData)
    );

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            const deletionData = amendmentApplication.amendmentData.deletionOfSalePoint;
            const requiredDocs = deletionData?.requiredDocs;
            const initialNameOfAddress = deletionData?.nameOfAddress || [];

            // Reset form with parsed data
            form.reset({
                deletionOfSalePoint: {
                    nameOfAddress: initialNameOfAddress || ([] as string[]),
                    requiredDocs: requiredDocs || ({} as RequiredDocsForSaleStockPoint),
                },
            });

            // Update upload documents state
            if (requiredDocs) {
                setUploadDocuments(getInitialDocs(amendmentApplication.amendmentData));
            }
        }
    }, [amendmentApplication, form, getInitialDocs]);

    const nameOfAddress = watch('deletionOfSalePoint.nameOfAddress');
    useEffect(() => {
        if (Array.isArray(nameOfAddress)) {
            const parsedIndexes = nameOfAddress.map((item) => parseInt(item, 10));
            setValue('deletionOfSalePoint.indexesToDelete', parsedIndexes);
        }
    }, [nameOfAddress]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'deletionOfSalePoint.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Existing Sale Addresses <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <OLMSMultiSelectDropdown
                control={control}
                name="deletionOfSalePoint.nameOfAddress"
                label={'Choose particular of the insecticide '}
                items={items}
                placeholder="Choose the address"
            />
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-xs text-black font-semibold mt-1 mb-4">Deletion of Sale Point</Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {requiredDocsFields.map((field) => (
                        <div key={field}>
                            <OlmsFileUpload
                                control={control}
                                name={`deletionOfSalePoint.requiredDocs.${field}`}
                                label={field}
                                text={fieldToEnumMap[field]}
                                selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                                onFileUpload={(files) => handleFilesUpload(files, field)}
                                onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
