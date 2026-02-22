'use client';

import { UseFormReturn } from 'react-hook-form';
import { AddressComponents } from '@/components/addressFields';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { InclusionOfProcessingUnitDoc } from '@/sharedutilities/enum/amendments';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RequiredDocsForProcessingUnit, StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { useWatch } from 'react-hook-form';
import { ProcessingType } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { OlmsStringRadioField } from '@/components/OlmsStringRadioField';
import { DatePickerViews } from '@/components/DatePicker';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { OlmsFormInput } from '@/components/olmsInputField';

type RequiredDocsFieldPaths = keyof RequiredDocsForProcessingUnit;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'originalSeedLicense',
    'leaseAgreementNonJudicialStamp',
    'detailsOfProcessingfacility',
    'selfCertifiedNonConvictionCertificate',
    'latestFormD',
    'otherRelevantDocuments',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: InclusionOfProcessingUnitDoc.REQUEST_LETTER,
    originalSeedLicense: InclusionOfProcessingUnitDoc.ORIGINAL_SEED_LICENSE,
    latestFormD: InclusionOfProcessingUnitDoc.LATEST_FORM_D,
    selfCertifiedNonConvictionCertificate: InclusionOfProcessingUnitDoc.NON_CONVICTION_CERTIFICATE,
    leaseAgreementNonJudicialStamp: InclusionOfProcessingUnitDoc.LEASE_AGREEMENT,
    detailsOfProcessingfacility: InclusionOfProcessingUnitDoc.DTAILS_OF_PROCESSING_FACILITY,
    otherRelevantDocuments: InclusionOfProcessingUnitDoc.OTHER_DOCUMENTS,
};

export function InclusionOfProcessingUnit({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: SeedsStateApplicationType;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const { control, watch } = form;

    const getInitialDocs = useCallback(
        (data?: StateAmendmentType): RequiredDocsForProcessingUnit => ({
            requestLetter: data?.inclusionOfProcessingUnit?.requiredDocs?.requestLetter || [],
            originalSeedLicense: data?.inclusionOfProcessingUnit?.requiredDocs?.originalSeedLicense || [],
            latestFormD: data?.inclusionOfProcessingUnit?.requiredDocs?.latestFormD || [],
            selfCertifiedNonConvictionCertificate:
                data?.inclusionOfProcessingUnit?.requiredDocs?.selfCertifiedNonConvictionCertificate || [],
            otherRelevantDocuments: data?.inclusionOfProcessingUnit?.requiredDocs?.otherRelevantDocuments || [],
            leaseAgreementNonJudicialStamp: data?.inclusionOfProcessingUnit?.requiredDocs?.leaseAgreementNonJudicialStamp || [],
            detailsOfProcessingfacility: data?.inclusionOfProcessingUnit?.requiredDocs?.detailsOfProcessingfacility || [],
        }),
        []
    );

    const addresses = useWatch({ control, name: 'inclusionOfProcessingUnit.addresses' }) || [];

    const isLastEntryValid = useMemo(() => {
        if (addresses.length === 0) return false;

        const lastAddress = addresses[addresses.length - 1];
        const isOutsideAp = lastAddress?.address?.isOutsideAp;

        if (isOutsideAp) {
            return true;
        }

        return (
            lastAddress?.address?.doorNo?.trim() &&
            lastAddress?.address?.location?.trim() &&
            lastAddress?.address?.vtc?.trim() &&
            lastAddress?.address?.mmc?.trim() &&
            lastAddress?.address?.district?.trim() &&
            lastAddress?.address?.subDivision?.trim() &&
            lastAddress?.address?.coordinates?.trim() &&
            lastAddress?.address?.pinCode?.length === 6 &&
            lastAddress?.processingTypeDetails?.type &&
            lastAddress?.processingTypeDetails?.apsscaNumber?.trim() &&
            lastAddress?.processingTypeDetails?.validityDate
        );
    }, [addresses]);

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForProcessingUnit>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.inclusionOfProcessingUnit?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                inclusionOfProcessingUnit: {
                    ...form.getValues('inclusionOfProcessingUnit'),
                    requiredDocs: requiredDocs || {},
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
        fieldPrefix: 'inclusionOfProcessingUnit.requiredDocs',
    });

    const options = [
        { label: 'Own', value: ProcessingType.OWN },
        { label: 'Custom', value: ProcessingType.CUSTOM },
    ];

    return (
        <div className="mb-4 mt-4">
            <div className="mb-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Included Firm Processing Unit Address <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <DynamicArrayInput
                form={form}
                name="inclusionOfProcessingUnit.addresses"
                defaultValue={{
                    address: {
                        doorNo: '',
                        location: '',
                        vtc: '',
                        mmc: '',
                        district: '',
                        pinCode: '',
                        coordinates: '',
                        subDivision: '',
                        state: 'Andhra Pradesh',
                        isOutsideAp: false,
                        processingType: ProcessingType.OWN,
                        dateOfProcessing: undefined,
                    },
                    processingTypeDetails: {
                        type: undefined,
                        apsscaNumber: '',
                        validityDate: undefined,
                    },
                }}
                addButton={<span className="text-white">+ Add Processing address</span>}
                title="New Processing Unit"
                disable={!isLastEntryValid}
            >
                {(index) => {
                    const type = watch(`inclusionOfProcessingUnit.addresses.${index}.processingTypeDetails.type`);
                    const isOutsideAp = watch(`inclusionOfProcessingUnit.addresses.${index}.address.isOutsideAp`);
                    return (
                        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mb-12">
                            <Text className="font-semibold text-md text-black text-left mb-4">
                                New Processing Unit {index + 1}
                            </Text>
                            {/* <div className="mt-4 mb-4">
                                <OlmsRadioField
                                    control={control}
                                    name={`inclusionOfProcessingUnit.addresses.${index}.address.isOutsideAp`}
                                    options={[
                                        { label: 'Inside AP', value: false },
                                        { label: 'Outside AP', value: true },
                                    ]}
                                    isDeselect={true}
                                />
                            </div> */}

                                    <AddressComponents
                                        control={control}
                                        namePrefix={`inclusionOfProcessingUnit.addresses.${index}.address`}
                                        isGeolocation={true}
                                        isState={true}
                                        isStateDisabled={!isOutsideAp}
                                    />
                                    <OlmsStringRadioField
                                        control={control}
                                        name={`inclusionOfProcessingUnit.addresses.${index}.processingTypeDetails.type`}
                                        options={options}
                                        disabled={false}
                                    />
                                    {type !== undefined && (
                                        <div className="grid grid-cols-2 gap-x-12 gap-y-7 mt-6">
                                            <div>
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`inclusionOfProcessingUnit.addresses.${index}.processingTypeDetails.apsscaNumber`}
                                                    label="APSSCA Number"
                                                    placeholder="APSSCA Number"
                                                />
                                            </div>
                                            <div>
                                                <DatePickerViews
                                                    control={control}
                                                    name={`inclusionOfProcessingUnit.addresses.${index}.processingTypeDetails.validityDate`}
                                                    label="Date of Validity"
                                                    placeHolder="Date of Validity"
                                                />
                                            </div>
                                        </div>
                                    )}
                        </div>
                    );
                }}
            </DynamicArrayInput>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-xs text-black font-semibold mt-1 mb-4">Inclusion of Processing Unit</Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`inclusionOfProcessingUnit.requiredDocs.${field}`}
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
