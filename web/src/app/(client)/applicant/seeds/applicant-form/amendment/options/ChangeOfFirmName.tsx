import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';
import { FirmNameChangeDoc } from '@/sharedutilities/enum/amendments';
import { useCallback, useEffect, useState } from 'react';
import {
    DistrictAmendmentType,
    RequiredDocsForChangeOfFirmName,
    StateAmendmentType,
} from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { SeedsApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { FirmTypes, Roles } from '@/components/utils/dropdown-options';
import { FirmCapacity } from '@/sharedutilities/enum/firmCapacity';

type RequiredDocsFieldPaths = keyof RequiredDocsForChangeOfFirmName;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'originalSeedLicense',
    'affidavit',
    'declarationOfManagementChange',
    'certificateOfIncorporation',
    'firmTypeDocuments',
    'selfCertifiedNonConvictionCertificate',
    'latestFormD',
    'otherRelevantDocuments',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: FirmNameChangeDoc.REQUEST_LETTER,
    originalSeedLicense: FirmNameChangeDoc.ORIGINAL_SEED_LICENSE,
    affidavit: FirmNameChangeDoc.AFFIDAVIT,
    declarationOfManagementChange: FirmNameChangeDoc.DECLARATION_CHANGE,
    certificateOfIncorporation: FirmNameChangeDoc.CERTFIFCATE_OF_INCORPORATE,
    firmTypeDocuments: FirmNameChangeDoc.PROPRIETORSHIP,
    selfCertifiedNonConvictionCertificate: FirmNameChangeDoc.SELF_CERTIFIED,
    latestFormD: FirmNameChangeDoc.LATEST_FORM_D,
    otherRelevantDocuments: FirmNameChangeDoc.OTHER_DOCUMENTS,
};

export function ChangeOfFirmName({
    amendmentApplication,
    form,
}: {
    amendmentApplication: SeedsApplicationType;
    form: UseFormReturn<any>;
}) {
    const { control, setValue, getValues, trigger, clearErrors, watch } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const getInitialDocs = useCallback(
        (data?: DistrictAmendmentType | StateAmendmentType): RequiredDocsForChangeOfFirmName => ({
            requestLetter: data?.changeOfFirmName?.requiredDocs?.requestLetter || [],
            originalSeedLicense: data?.changeOfFirmName?.requiredDocs?.originalSeedLicense || [],
            affidavit: data?.changeOfFirmName?.requiredDocs?.affidavit || [],
            declarationOfManagementChange: data?.changeOfFirmName?.requiredDocs?.declarationOfManagementChange || [],
            certificateOfIncorporation: data?.changeOfFirmName?.requiredDocs?.certificateOfIncorporation || [],
            firmTypeDocuments: data?.changeOfFirmName?.requiredDocs?.firmTypeDocuments || [],
            selfCertifiedNonConvictionCertificate:
                data?.changeOfFirmName?.requiredDocs?.selfCertifiedNonConvictionCertificate || [],
            latestFormD: data?.changeOfFirmName?.requiredDocs?.latestFormD || [],
            otherRelevantDocuments: data?.changeOfFirmName?.requiredDocs?.otherRelevantDocuments || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForChangeOfFirmName>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.changeOfFirmName?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                changeOfFirmName: {
                    ...form.getValues('changeOfFirmName'),
                    oldFirmName: amendmentApplication?.amendmentData?.changeOfFirmName?.oldFirmName || '',
                    firmName: amendmentApplication?.amendmentData?.changeOfFirmName?.firmName || '',
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

    const capacityValue = watch('changeOfFirmName.firmName.firmType');

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'changeOfFirmName.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Existing Firm Name <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                    <Text className="font-semibold text-md text-black text-left">Old Firm Name</Text>

                    <Text className="text-gray-700">{amendmentApplication?.formData?.firmDetails?.firmName}</Text>

                    {amendmentApplication?.formData?.firmDetails?.firmType && (
                        <>
                            <Text className="font-semibold text-md text-black text-left mt-2">Old FirmType</Text>
                            <Text className="text-gray-700">{amendmentApplication.formData.firmDetails.firmType}</Text>
                        </>
                    )}

                    {/* Old Firm Capacity */}
                    {amendmentApplication?.formData?.firmDetails?.firmCapacity && (
                        <>
                            <Text className="font-semibold text-md text-black text-left mt-2">Old Firm Capacity</Text>
                            <Text className="text-gray-700">{amendmentApplication.formData.firmDetails.firmCapacity}</Text>
                        </>
                    )}

                    {/* Old Email */}
                    {amendmentApplication?.formData?.firmDetails?.emailID && (
                        <>
                            <Text className="font-semibold text-md text-black text-left mt-2">Old Email</Text>
                            <Text className="text-gray-700">{amendmentApplication.formData.firmDetails.emailID}</Text>
                        </>
                    )}
                </div>
            </div>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-6">
                New Firm Name <span className="text-olms-secondary-red">*</span>
            </Text>
            <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6">
                <div>
                    <OlmsFormInput
                        control={control}
                        name="changeOfFirmName.firmName"
                        label="Firm Name"
                        placeholder="Enter new firm name"
                    />
                </div>
                <div>
                    <OlmsDropdownField
                        control={control}
                        name="changeOfFirmName.firmType"
                        label="Firm Type"
                        items={FirmTypes}
                        placeholder="Select Firm Type"
                    />
                </div>
                <div>
                    <OlmsDropdownField
                        control={control}
                        name="changeOfFirmName.firmCapacity"
                        label="Capacity in which the application is made"
                        items={Roles}
                        placeholder="Select Capacity"
                        aria-required="true"
                    />
                </div>

                {capacityValue === FirmCapacity.ANY_OTHER && (
                    <div>
                        <OlmsFormInput
                            control={control}
                            name="changeOfFirmName.otherCapacity"
                            label="Other Capacity"
                            placeholder="Specify Other Capacity"
                            aria-required="true"
                        />
                    </div>
                )}
                <div>
                    <OlmsFormInput
                        control={control}
                        name="changeOfFirmName.emailID"
                        label="Firm Email ID"
                        placeholder="Enter Firm Email"
                        aria-required="true"
                    />
                </div>
            </div>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-xs text-black font-semibold mt-1 mb-4">Change of Firm Name</Text>
                <div className="grid gap-x-20 gap-y-6 mt-2">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`changeOfFirmName.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
