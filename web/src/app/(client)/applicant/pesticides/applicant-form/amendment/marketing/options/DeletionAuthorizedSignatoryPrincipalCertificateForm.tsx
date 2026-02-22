'use client';

import { UseFormReturn, useWatch } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { RequiredDocsPersonResponsible } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { Person } from '@/sharedinterfaces/person/person.interface';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { decryptAadhaar, maskAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';


export function DeletionAuthorizedSignatoryPrincipalCertificateForm({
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

    const { control, watch, setValue } = form;

    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): RequiredDocsPersonResponsible => ({
            requestLetter: data?.deletionOfAuthorizedPerson?.requiredDocs?.requestLetter || [],
            
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsPersonResponsible>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        form.setValue(
            'deletionOfAuthorizedPerson.existingProposedPerson',
            amendmentApplication.formData.responsibleAuthorizedPerson
        );

        const amendmentData = amendmentApplication?.amendmentData as MarketingAmendmentType | undefined;
        if (amendmentData?.deletionOfAuthorizedPerson) {
            const { requiredDocs } = amendmentData.deletionOfAuthorizedPerson;

            setUploadDocuments(getInitialDocs(amendmentData));
            form.reset(
                {
                    ...form.getValues(),
                    deletionOfAuthorizedPerson: {
                        indexToDelete:
                            typeof amendmentApplication.amendmentData?.deletionOfAuthorizedPerson.indexesToDelete === 'string'
                                ? parseInt(amendmentApplication.amendmentData.deletionOfAuthorizedPerson.indexesToDelete, 10)
                                : amendmentApplication.amendmentData?.deletionOfAuthorizedPerson.indexesToDelete,
                        requiredDocs: requiredDocs || getInitialDocs(amendmentData),
                    },
                },
                { keepDirty: true, keepTouched: true }
            );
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
        fieldPrefix: 'deletionOfAuthorizedPerson.requiredDocs',
    });

    const personList: Person[] = amendmentApplication?.formData?.responsibleAuthorizedPerson ?? [];

    const fullPersonsList = personList.map((item: Person, index: number) => ({
        label: `${item.name} - ${item.designation}`,
        value: index.toString(),
    }));

    const selectedPersonIndex = useWatch({
        control,
        name: 'deletionOfAuthorizedPerson.chooseThePerson',
    });
    useEffect(() => {
        if (typeof selectedPersonIndex === 'string') {
            const parsedIndexes = selectedPersonIndex
                .split(',')
                .map((item) => parseInt(item.trim(), 10))
                .filter((num) => !isNaN(num));

            setValue('deletionOfAuthorizedPerson.indexesToDelete', parsedIndexes);
        }
    }, [selectedPersonIndex]);
    const selectedPerson = personList[Number(selectedPersonIndex)];

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    List Of Authorized Personnel to sign on Principal Certificate{' '}
                    <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsDropdownField
                    control={control}
                    name={`deletionOfAuthorizedPerson.chooseThePerson`}
                    label="Person"
                    placeholder="Choose Person"
                    items={fullPersonsList}
                />
            </div>
            {selectedPerson && (
                <div className="w-full mt-4">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">Existing Person Details</Text>
                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F5F5F5] mt-4">
                        <Text className="text-sm font-bold text-black">Name of the Person:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.name}</Text>

                        <Text className="text-sm font-bold text-black">Person Father’s Name:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.fatherName}</Text>

                        <Text className="text-sm font-bold text-black">Age:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.age}</Text>

                        <Text className="text-sm font-bold text-black">Designation:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.designation}</Text>

                        <Text className="text-sm font-bold text-black">Postal Address:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.address?.district}</Text>

                        <Text className="text-sm font-bold text-black">Phone Number:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.mobileNumber}</Text>

                        <Text className="text-sm font-bold text-black">Aadhaar Number:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">
                            {maskAadhaar(decryptAadhaar(selectedPerson.aadharNumber ?? '') ?? '')}
                        </Text>
                    </div>
                </div>
            )}

            {fullPersonsList.length <= 1 ? (
                <div className="border-2 border-[#FFA500] rounded-lg p-6 w-full bg-[#FFF4E5] mt-4">
                    <Text className="text-2xl font-semibold text-[#B45309] mt-4">
                        Warning: Only one Authorized Signatory is configured and cannot be deleted.
                    </Text>
                </div>
            ) : (
                <div>
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                        List of the Required Documents <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <Text className="text-xs text-black font-semibold mt-1 mb-4">
                        Deletion of person responsible for Authorized Personnel to sign on Principal Certificate
                    </Text>
                    <div className="grid gap-x-20 gap-y-6 mt-5">
                            <OlmsFileUpload

                                control={control}
                                name={`deletionOfAuthorizedPerson.requiredDocs.requestLetter`}
                                label="requestLetter"
                                text="Request Letter"
                                onFileUpload={(files) => handleFilesUpload(files, 'requestLetter')}
                                onRemove={(doc) => handleFilesRemove(doc, 'requestLetter', id, amendmentApplication)}
                            />
                    </div>
                </div>
            )}
        </div>
    );
}
