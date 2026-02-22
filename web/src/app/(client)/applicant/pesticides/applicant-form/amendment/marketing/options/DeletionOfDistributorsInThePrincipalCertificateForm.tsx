'use client';

import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { useCallback, useEffect, useState } from 'react';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { getDistrictName } from '@/components/utils/helpers';
import { RequiredDocsOfDistributors } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfDistributorsPrincipalCertificate';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';


type RequiredDocsFieldPaths = keyof RequiredDocsOfDistributors;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',

];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: 'Request Letter',

};
export function DeletionOfDistributorsPrincipalCertificateForm({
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
    
    const { control, setValue } = form;

    const distributors = amendmentApplication?.formData?.distributors || [];

    const distributorOptions: { value: string; label: string }[] = distributors.flatMap((distributor, distributorIndex) =>
  distributor.districtsForSupply?.map((districtCode, districtIndex) => ({
    label: `${distributor.distributorName} - ${getDistrictName(districtCode) ?? ''}`,
    value: `${distributorIndex}-${districtIndex}`, // ensures uniqueness
  })) ?? []
);


    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): RequiredDocsOfDistributors => ({
            // copyOfPreviousEndorsement: data?.deletionOfAuthorizedPerson?.requiredDocs?.copyOfPreviousEndorsement || [],
            requestLetter: data?.deletionOfAuthorizedPerson?.requiredDocs?.requestLetter || [],
            // copyOfResolutionBoard: data?.deletionOfAuthorizedPerson?.requiredDocs?.copyOfResolutionBoard || [],
            // copiesOfPcs: data?.deletionOfAuthorizedPerson?.requiredDocs?.copiesOfPcs || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsOfDistributors>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );


    const selectedDistributors = form.watch('deletionOfDistributorsPrincipalCertificate.chooseDistributors');

    useEffect(() => {
        if (Array.isArray(selectedDistributors)) {
            const parsedIndexes = selectedDistributors.map((item) => parseInt(item, 10));
            setValue('deletionOfDistributorsPrincipalCertificate.indexesToDelete', parsedIndexes);
        }
    }, [selectedDistributors]);

    useEffect(() => {
        const amendmentData = amendmentApplication?.amendmentData as MarketingAmendmentType | undefined;

        if (amendmentData?.deletionOfDistributorsPrincipalCertificate) {
            form.reset({
                ...form.getValues(),
                deletionOfDistributorsPrincipalCertificate: {
                    indexesToDelete:
                        amendmentApplication.amendmentData?.deletionOfDistributorsPrincipalCertificate.indexesToDelete,
                    chooseMarketer:
                        amendmentApplication.amendmentData?.deletionOfDistributorsPrincipalCertificate.chooseDistributors,
                         requiredDocs: amendmentData.deletionOfDistributorsPrincipalCertificate.requiredDocs || getInitialDocs(amendmentData),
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
            fieldPrefix: 'deletionOfDistributorsPrincipalCertificate.requiredDocs ',
        });


    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Proposed Distributors to be included in the Principal Certificate{' '}
                    <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>


            {distributors.length > 0 ? (
                <div>

                    <OLMSMultiSelectDropdown
                        control={control}
                        name="deletionOfDistributorsPrincipalCertificate.chooseDistributors"
                        label={'Choose particular of the insecticide '}
                        items={distributorOptions}
                        placeholder="Choose the operator"
                    />

                {requiredDocsFields.map((field: RequiredDocsFieldPaths) => (
                    <OlmsFileUpload
                        key={field}
                        control={control}
                        name={`deletionOfAuthorizedPerson.requiredDocs.${field}`}
                        label={field}
                        text={fieldToEnumMap[field] || field}
                        selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                        onFileUpload={(files) => handleFilesUpload(files, field)}
                        onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                    />
                ))}
                 </div>




            ) : (
                <div>
                    <Text className="text-2xl mt-5 font-semibold text-olms-secondary-red">
                        No Distributors are available to delete
                    </Text>
                </div>

            )
            }
        </div>
    );
}
