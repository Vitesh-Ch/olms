import React, { useState, useEffect } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { cropData, suitabilityOptions, YesOrNoSelect } from '@/components/utils/dropdown-options';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { NonNotifiedVarieties } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface';
import { NonNotifiedDOC } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedDoc.interface';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { SeedsApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';

type RequiredDocsFieldPaths = keyof NonNotifiedDOC;

type FieldConfig = {
    key: RequiredDocsFieldPaths;
    title: string;
};

const requiredDocsFields: FieldConfig[] = [
    { key: 'morphology', title: 'Upload Morphological Characters' },
    { key: 'agronomic', title: 'Upload Agronomic Practices' },
    { key: 'dusReport', title: 'Upload DUS Characteristics' },
    { key: 'labelOfVariety', title: 'Upload Label Of Variety' },
    { key: 'multiLocation', title: 'Upload multi location trail report' },
    { key: 'dnaFingerprint', title: 'Upload DNA Fingerprint' },
    { key: 'geacApproval', title: 'Upload GEAC Approval / GO' },
    { key: 'leafLet', title: 'Upload leaflet' },
    { key: 'sauTrailReport', title: 'Upload SAU trail report' },
];

export function NonNotifiedVarietiesDeveloped({
    namePrefix,
    form,
    nonNotifiedVarieties,
    applicationData,
    isAmendment = false,
}: {
    namePrefix: string;
    form: UseFormReturn<any>;
    nonNotifiedVarieties?: NonNotifiedVarieties[];
    applicationData?: SeedsApplicationType;
    isAmendment?: boolean;
}) {
    const { control, watch, getValues } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;
    // const { ID } = useParams<{ ID: string }>();
    const { id } = useParams<{ id: string }>();
    const search = useSearchParams();
    const applicationId = search.get('applicationId') ?? '';
    const ID = id || applicationId;
    const handleApiError = useApiErrorHandler();

    const seedMultiplicationDetails = (watch(namePrefix) as NonNotifiedVarieties[]) || [];
    const lastIndex = seedMultiplicationDetails.length - 1;
    const lastEntry = seedMultiplicationDetails[lastIndex] || {};
    const cropsRequiringSauReport = ['PADDY', 'SUNFLOWER', 'MAIZE', 'GREEN_CHILLI', 'COTTON', 'CHILLIES_DRIED', 'BT_COTTON'];

    const isLastEntryValid =
        lastEntry.NameOfCrop &&
        lastEntry.nameOfVariety?.trim() &&
        lastEntry.suitability &&
        lastEntry.suitability.length > 0 &&
        lastEntry.responseToPest?.trim() &&
        lastEntry.expectedYeild?.trim() &&
        lastEntry.adaptability !== undefined &&
        lastEntry.howManyTrails?.trim() &&
        lastEntry.locationTrails?.trim() &&
        lastEntry.seasonAndYear?.trim() &&
        lastEntry.breederDetails?.name?.trim() &&
        lastEntry.breederDetails?.educationalQualification?.trim() &&
        lastEntry.breederDetails?.breederCertificate?.name?.trim() &&
        lastEntry.nonNotifiedDoc &&
        requiredDocsFields.every((field) => {
            if ((field.key === 'geacApproval' || field.key === 'leafLet') && (lastEntry.NameOfCrop as string) !== 'BT_COTTON') {
                return true;
            }
            if (field.key === 'sauTrailReport' && !isAmendment && !cropsRequiringSauReport.includes(lastEntry.NameOfCrop as string)) {
                return true;
            }
            if (field.key === 'dnaFingerprint') {
                return true;
            }
            return Array.isArray(lastEntry.nonNotifiedDoc[field.key]) && lastEntry.nonNotifiedDoc[field.key].length > 0;
        });

    const getInitialDocs = (data?: NonNotifiedVarieties[]): NonNotifiedDOC => {
        const safeData = Array.isArray(data) ? data : [];

        return {
            morphology: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.morphology))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.morphology || [])
                : [],
            agronomic: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.agronomic))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.agronomic || [])
                : [],
            dnaFingerprint: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.dnaFingerprint))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.dnaFingerprint || [])
                : [],
            dusReport: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.dusReport))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.dusReport || [])
                : [],
            labelOfVariety: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.labelOfVariety))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.labelOfVariety || [])
                : [],
            multiLocation: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.multiLocation))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.multiLocation || [])
                : [],
            geacApproval: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.geacApproval))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.geacApproval || [])
                : [],
            leafLet: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.leafLet))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.leafLet || [])
                : [],
            sauTrailReport: safeData.some((item) => Array.isArray(item.nonNotifiedDoc?.sauTrailReport))
                ? safeData.flatMap((item) => item.nonNotifiedDoc?.sauTrailReport || [])
                : [],
        };
    };

    const [uploadDocuments, setUploadDocuments] = useState<NonNotifiedDOC>(() => getInitialDocs(nonNotifiedVarieties));

    const getFilteredRequiredDocsFields = (index: number) => {
        const cropName = getValues(`${namePrefix}.${index}.NameOfCrop`);
        return requiredDocsFields.filter((field) => {
            if (field.key === 'geacApproval' || field.key === 'leafLet') {
                return cropName === 'BT_COTTON';
            }
            if (field.key === 'sauTrailReport') {
                return isAmendment || cropsRequiringSauReport.includes(cropName);
            }
            return true;
        });
    };

    useEffect(() => {
        if (Array.isArray(nonNotifiedVarieties)) {
            setUploadDocuments(getInitialDocs(nonNotifiedVarieties));
            form.reset({
                ...form.getValues(),
                [namePrefix]: nonNotifiedVarieties?.map((item) => ({
                    ...item,
                    nonNotifiedDoc: item.nonNotifiedDoc || {},
                    breederDetails: item.breederDetails || {
                        name: '',
                        educationalQualification: '',
                        educationalQualificationCertificate: {} as Document,
                        breederCertificate: {} as Document,
                    },
                })),
            });
        }
    }, [nonNotifiedVarieties, form, namePrefix]);

    const createHandlersForIndex = (index: number) => {
        const handlers = createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id: ID,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: `${namePrefix}.${index}.nonNotifiedDoc`,
        });

        const handleBreederFileUpload = async (
            files: Upload,
            fieldName: 'educationalQualificationCertificate' | 'breederCertificate'
        ) => {
            const uploadedDoc = await handleFileUpload(files, fieldName, ID);
            if (uploadedDoc) {
                const fieldPath = `${namePrefix}.${index}.breederDetails.${fieldName}`;
                form.clearErrors(fieldPath);
                form.setValue(fieldPath, uploadedDoc);
            }
        };

        const handleBreederFileRemove = async (
            docUrl: string,
            fieldName: 'educationalQualificationCertificate' | 'breederCertificate'
        ) => {
            await handleFileRemove(form, `${namePrefix}.${index}.breederDetails.${fieldName}`, docUrl, ID, applicationData);
            const fieldPath = `${namePrefix}.${index}.breederDetails.${fieldName}`;
            form.setValue(fieldPath, {} as Document);
            form.trigger(fieldPath);
        };

        return {
            ...handlers,
            handleBreederFileUpload,
            handleBreederFileRemove,
        };
    };

    return (
        <div className="space-y-4">
            <DynamicArrayInput
                form={form}
                name={namePrefix}
                defaultValue={{
                    NameOfCrop: '',
                    nameOfVariety: '',
                    suitability: [],
                    adaptability: undefined,
                    responseToPest: '',
                    expectedYeild: '',
                    averageYield: '',
                    howManyTrails: '',
                    locationTrails: '',
                    trailDoc: {} as Document,
                    seasonAndYear: '',
                    nonNotifiedDoc: {
                        morphology: [],
                        agronomic: [],
                        dnaFingerprint: [],
                        dusReport: [],
                        labelOfVariety: [],
                        multiLocation: [],
                        geacApproval: [],
                        leafLet: [],
                        sauTrailReport: [],
                    },
                    breederDetails: {
                        name: '',
                        educationalQualification: '',
                        educationalQualificationCertificate: {} as Document,
                        breederCertificate: {} as Document,
                    },
                }}
                addButton={<span className="text-white">+ Add NonNotified Varieties</span>}
                disable={!isLastEntryValid}
                title="Non Notified Varieties"
            >
                {(index) => {
                    const { handleFilesUpload, handleFilesRemove, handleBreederFileUpload, handleBreederFileRemove } =
                        createHandlersForIndex(index);

                    const variety = watch(`${namePrefix}.${index}.nameOfVariety`);
                    return (
                        <div className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                            <Text className="text-md mb-4 text-left font-semibold text-black">
                                Non Notified Variety {index + 1}
                            </Text>

                            <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                                <OlmsDropdownField
                                    control={control}
                                    name={`${namePrefix}.${index}.NameOfCrop`}
                                    label="Name of the crop"
                                    items={cropData}
                                    placeholder="Name of the crop"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.nameOfVariety`}
                                    label="Name of Variety"
                                    placeholder="Enter variety name"
                                />
                                <OLMSMultiSelectDropdown
                                    control={control}
                                    name={`${namePrefix}.${index}.suitability`}
                                    label="Suitability"
                                    items={suitabilityOptions}
                                    placeholder={'Suitability'}
                                />
                                <OlmsDropdownField
                                    control={control}
                                    name={`${namePrefix}.${index}.adaptability`}
                                    label="Adaptability to Andhra Pradesh"
                                    placeholder="Adaptability to Andhra Pradesh"
                                    items={YesOrNoSelect}
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.responseToPest`}
                                    label="Response to Pest & Diseases"
                                    placeholder="Response to Pest & Diseases"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.expectedYeild`}
                                    label="Expected Yield Potential (qtls/ha)"
                                    placeholder="Expected Yield Potential (qtls/ha)"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.averageYield`}
                                    label="Average yield obtained in trial conducted in AP (qtls/ha)"
                                    placeholder="Average yield obtained in trial conducted in AP (qtls/ha)"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.howManyTrails`}
                                    label="How many trials conducted in AP"
                                    placeholder="How many trials conducted in AP"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.locationTrails`}
                                    label="Locations of trials conducted in AP"
                                    placeholder="Locations of trials conducted in AP"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.seasonAndYear`}
                                    label="Trail conducted in AP Season and Year"
                                    placeholder="Trail conducted in AP Season and Year"
                                />
                            </div>
                            <Text className="mt-4 text-md font-semibold text-black">Breeder Details</Text>
                            <div className="mt-4 grid grid-cols-2 gap-x-12 gap-y-7">
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.breederDetails.name`}
                                    label="Name of Breeder developed"
                                    placeholder="Name of Breeder developed"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.breederDetails.educationalQualification`}
                                    label="Breeder educational qualification"
                                    placeholder="Breeder educational qualification"
                                />
                                <OlmsDocsUpload
                                    isPDFAllowed={true}
                                    control={control}
                                    name={`${namePrefix}.${index}.breederDetails.educationalQualificationCertificate`}
                                    label="educationalQualificationCertificate"
                                    subLabel="Upload Breeder educational qualification certificate"
                                    onFileUpload={(files: Upload) => {
                                        handleBreederFileUpload(files, 'educationalQualificationCertificate');
                                    }}
                                    onRemove={(doc: string) =>
                                        handleBreederFileRemove(doc, 'educationalQualificationCertificate')
                                    }
                                />
                                <OlmsDocsUpload
                                    isPDFAllowed={true}
                                    control={control}
                                    name={`${namePrefix}.${index}.breederDetails.breederCertificate`}
                                    label="breederCertificate"
                                    subLabel="Upload Breeder Certificate"
                                    onFileUpload={(files: Upload) => {
                                        handleBreederFileUpload(files, 'breederCertificate');
                                    }}
                                    onRemove={(doc: string) => handleBreederFileRemove(doc, 'breederCertificate')}
                                />
                            </div>
                            <div className="mt-4 grid gap-y-6">
                                {getFilteredRequiredDocsFields(index).map((field) => (
                                    <OlmsFileUpload
                                        key={field.key}
                                        control={control}
                                        name={`${namePrefix}.${index}.nonNotifiedDoc.${field.key}`}
                                        label={field.key}
                                        text={field.title}
                                        customText={`Non-notified variety (${variety})`}
                                        onFileUpload={(files) => handleFilesUpload(files, field.key)}
                                        onRemove={(doc) => handleFilesRemove(doc, field.key, ID, applicationData)}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                }}
            </DynamicArrayInput>
        </div>
    );
}