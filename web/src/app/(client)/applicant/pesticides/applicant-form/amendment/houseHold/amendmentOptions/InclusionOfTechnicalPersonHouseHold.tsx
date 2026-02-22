import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { OperatorNonFumigationDocs } from '@/sharedinterfaces/pesticides/commericalNonFumigation/operatorDetailsNonFumigation.interface';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { format } from 'date-fns';
import { houseHoldOperatorDocs, TechnicalHouseHold } from '@/sharedutilities/enum/amendments';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import {
    NonFumigationAmendmentType,
    RequiredDocsForChangeOfTechnicalPerson,
} from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';

type RequiredDocsFieldPaths = keyof RequiredDocsForChangeOfTechnicalPerson;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'underTakingTechnicalPerson',
    'responsiblePerson',
    'inspectionReport',
    'copyOfLicense',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    underTakingTechnicalPerson: TechnicalHouseHold.TECHNICAL_PERSON,
    responsiblePerson: TechnicalHouseHold.RESPONSIBLE_PERSON,
    inspectionReport: TechnicalHouseHold.INSPECTION_REPORT,
    copyOfLicense: TechnicalHouseHold.COPY_OF_LICENSE,
};

export function InclusionOfTechnicalPersonHouseHold({
    amendmentApplication,
    form,
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
}) {
    const { control, formState, watch } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const householdOperatorTrainingDetails = watch('inclusionOfTechnicalPerson.proposedOperatorDetails') || [];
    const lastOperatorIndex = householdOperatorTrainingDetails.length - 1;
    const lastOperatorEntry = householdOperatorTrainingDetails[lastOperatorIndex] || {};

    const isLastOperatorEntryValid =
        lastOperatorEntry.nameOfOperator?.trim() &&
        lastOperatorEntry.nameOfTrainig?.trim() &&
        lastOperatorEntry.durationOfTraining?.trim() &&
        lastOperatorEntry.certificateAwardedDate &&
        Object.keys(lastOperatorEntry.operatorPhoto || {}).length > 0 &&
        lastOperatorEntry.operatorTrainingDetailsDocs?.trainingCertificate?.length > 0 &&
        lastOperatorEntry.operatorTrainingDetailsDocs?.bioDataCertificate?.length > 0 &&
        lastOperatorEntry.operatorTrainingDetailsDocs?.appointmentLetter?.length > 0 &&
        lastOperatorEntry.operatorTrainingDetailsDocs?.affidavitOperatorDoc?.length > 0;

    const handleFileUploadWrapper = async (files: Upload, id: string, index: number) => {
        try {
            const uploadedDocument = (await handleFileUpload(files, 'operatorPhoto', id)) as unknown as Document;
            if (index !== undefined && uploadedDocument) {
                form.setValue(
                    `inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.operatorPhoto`,
                    uploadedDocument
                );
            }
        } catch (error) {
            console.error('Error during file upload:', error);
        }
    };

    const handleRemoveWrapper = async (docUrl: string, id: string, index: number) => {
        const fieldPath = `inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.operatorPhoto`;
        await handleFileRemove(form, fieldPath, docUrl, id, amendmentApplication);
        form.setValue(fieldPath, {} as Document);
    };

    const getInitialDocs = (data?: NonFumigationAmendmentType): OperatorNonFumigationDocs[] =>
        data?.inclusionOfTechnicalPerson?.proposedOperatorDetails?.map((operator) => ({
            trainingCertificate: operator?.operatorTrainingDetailsDocs?.trainingCertificate || [],
            bioDataCertificate: operator?.operatorTrainingDetailsDocs?.bioDataCertificate || [],
            appointmentLetter: operator?.operatorTrainingDetailsDocs?.appointmentLetter || [],
            affidavitOperatorDoc: operator?.operatorTrainingDetailsDocs?.affidavitOperatorDoc || [],
            adhaar: operator?.operatorTrainingDetailsDocs?.adhaar || [],
        })) || [];

    const [uploadDocuments, setUploadDocuments] = useState<OperatorNonFumigationDocs[]>(() =>
        getInitialDocs(amendmentApplication?.amendmentData as NonFumigationAmendmentType)
    );

    const createPartnerDocumentHandlers = (index: number) =>
        createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: `inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.operatorTrainingDetailsDocs`,
        });

    const getInitialDocs1 = useCallback(
        (data?: NonFumigationAmendmentType): RequiredDocsForChangeOfTechnicalPerson => ({
            underTakingTechnicalPerson:
                (data as NonFumigationAmendmentType)?.inclusionOfTechnicalPerson?.requiredDocs?.underTakingTechnicalPerson || [],
            responsiblePerson:
                (data as NonFumigationAmendmentType)?.inclusionOfTechnicalPerson?.requiredDocs?.responsiblePerson || [],
            inspectionReport: (data as NonFumigationAmendmentType)?.inclusionOfTechnicalPerson?.requiredDocs?.inspectionReport || [],
            copyOfLicense: (data as NonFumigationAmendmentType)?.inclusionOfTechnicalPerson?.requiredDocs?.copyOfLicense || [],
        }),
        []
    );

    const [uploadDocuments1, setUploadDocuments1] = useState<RequiredDocsForChangeOfTechnicalPerson>(() =>
        getInitialDocs1(amendmentApplication?.amendmentData as NonFumigationAmendmentType)
    );

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments: setUploadDocuments1,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfTechnicalPerson.requiredDocs',
    });

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.inclusionOfTechnicalPerson?.requiredDocs;
        const proposedOperatorDetails = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.inclusionOfTechnicalPerson?.proposedOperatorDetails;

        if (requiredDocs || proposedOperatorDetails) {
            setUploadDocuments1(getInitialDocs1(amendmentApplication?.amendmentData as NonFumigationAmendmentType));
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as NonFumigationAmendmentType));

            const currentValues = form.getValues();

            form.reset({
                ...currentValues,
                inclusionOfTechnicalPerson: {
                    ...form.getValues('inclusionOfTechnicalPerson'),
                    proposedOperatorDetails: proposedOperatorDetails || [],
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs1]);

    return (
        <div className="mb-4 mt-4">
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                Inclusion of Technical Person
                <span className="text-olms-secondary-red">*</span>
            </Text>

            <div>
                <DynamicArrayInput
                    form={form}
                    name="inclusionOfTechnicalPerson.proposedOperatorDetails"
                    defaultValue={{
                        nameOfOperator: '',
                        nameOfTrainig: '',
                        durationOfTraining: '',
                        certificateAwardedDate: '',
                        operatorPhoto: {} as Document,
                        operatorTrainingDetailsDocs: {
                            trainingCertificate: [] as Document[],
                            bioDataCertificate: [] as Document[],
                            appointmentLetter: [] as Document[],
                            affidavitOperatorDoc: [] as Document[],
                            adhaar: [] as Document[],
                        },
                    }}
                    addButton={<span className="text-white">+ Add Operator</span>}
                    title="Operator"
                    disable={!isLastOperatorEntryValid}
                >
                    {(index: number) => {
                        return (
                            <div
                                className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4 "
                                key={index}
                            >
                                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">Operator {index + 1}</Text>
                                <div className="mt-4">
                                    <div className="mb-4 mt-4">
                                        <OlmsFormInput
                                            control={form.control}
                                            name={`inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.nameOfOperator`}
                                            placeholder="Name of the operator"
                                            label="Name of the operator"
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <OlmsFormInput
                                            control={form.control}
                                            name={`inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.nameOfTrainig`}
                                            placeholder="Name of the training/course"
                                            label="Name of the training/course"
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <OlmsFormInput
                                            control={form.control}
                                            name={`inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.durationOfTraining`}
                                            placeholder="Duration of the training/course"
                                            label="Duration of the training/course"
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <OlmsDatePicker
                                            control={form.control}
                                            name={`inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.certificateAwardedDate`}
                                            label="Certificate awarded date"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                        <OlmsDocsUpload
                                            isPDFAllowed={true}
                                            control={form.control}
                                            name={`inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.operatorPhoto`}
                                            subLabel="Operator photo"
                                            label="operatorPhoto"
                                            onFileUpload={(files: Upload) =>
                                                handleFileUploadWrapper(files, amendmentApplication?.id || '', index)
                                            }
                                            onRemove={(doc: string) =>
                                                handleRemoveWrapper(doc, amendmentApplication?.id || '', index)
                                            }
                                        />
                                    </div>
                                    <div className="mb-7 mt-8">
                                        <div className="grid gap-x-20 gap-y-6">
                                            {houseHoldOperatorDocs.map(({ key, text }: { key: string; text: string }) => (
                                                <OlmsFileUpload
                                                    key={key}
                                                    control={form.control}
                                                    name={`inclusionOfTechnicalPerson.proposedOperatorDetails.${index}.operatorTrainingDetailsDocs.${key}`}
                                                    label={key}
                                                    text={text}
                                                    onFileUpload={(files) => {
                                                        const { handleFilesUpload } = createPartnerDocumentHandlers(index);
                                                        handleFilesUpload(files, key as keyof OperatorNonFumigationDocs);
                                                    }}
                                                    selectedFiles={
                                                        uploadDocuments[index]?.[key as keyof OperatorNonFumigationDocs]?.map(
                                                            (doc: { name: string }) => doc.name
                                                        ) || []
                                                    }
                                                    onRemove={(doc) => {
                                                        const { handleFilesRemove } = createPartnerDocumentHandlers(index);
                                                        handleFilesRemove(
                                                            doc,
                                                            key as keyof OperatorNonFumigationDocs,
                                                            id,
                                                            amendmentApplication as any
                                                        );
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    }}
                </DynamicArrayInput>
                <div>
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                        List of the Required Documents <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="grid gap-x-20 gap-y-6 mt-5">
                        {requiredDocsFields.map((field) => (
                            <OlmsFileUpload
                                key={field}
                                control={control}
                                name={`inclusionOfTechnicalPerson.requiredDocs.${field}`}
                                label={field}
                                text={fieldToEnumMap[field]}
                                selectedFiles={uploadDocuments1[field]?.map((doc) => doc.name) || []}
                                onFileUpload={(files) => handleFilesUpload(files, field)}
                                onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
