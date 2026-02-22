import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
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

export function TechnicalPersonHouseHold({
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

    const selectedIndexRef = useRef<number | undefined>(undefined);
    const [indices, setSelectedIndices] = useState<Map<number, number>>(new Map());

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const householdOperatorTrainingDetails = watch('changeOfTechnicalPerson.operatorDetails') || [];
    const lastOperatorIndex = householdOperatorTrainingDetails.length - 1;
    const lastOperatorEntry = householdOperatorTrainingDetails[lastOperatorIndex] || {};

    const isLastOperatorEntryValid =
        lastOperatorEntry.nameOfOperator?.trim() &&
        lastOperatorEntry.nameOfTrainig?.trim() &&
        lastOperatorEntry.durationOfTraining?.trim() &&
        lastOperatorEntry.certificateAwardedDate &&
        Object.keys(lastOperatorEntry.proposedOperatorDetails?.operatorPhoto).length > 0 &&
        lastOperatorEntry.proposedOperatorDetails?.operatorTrainingDetailsDocs?.trainingCertificate?.length > 0 &&
        lastOperatorEntry.proposedOperatorDetails?.operatorTrainingDetailsDocs?.bioDataCertificate?.length > 0 &&
        lastOperatorEntry.proposedOperatorDetails?.operatorTrainingDetailsDocs?.appointmentLetter?.length > 0 &&
        lastOperatorEntry.proposedOperatorDetails?.operatorTrainingDetailsDocs?.affidavitOperatorDoc?.length > 0;

    const handleFileUploadWrapper = async (files: Upload, id: string, index?: number) => {
        try {
            const uploadedDocument = (await handleFileUpload(files, 'operatorPhoto', id)) as unknown as Document;
            if (index !== undefined && uploadedDocument) {
                form.setValue(
                    `changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorPhoto`,
                    uploadedDocument
                );
            }
        } catch (error) {
            console.error('Error during file upload:', error);
        }
    };

    const handleRemoveWrapper = async (docUrl: string, id: string, index?: number) => {
        const fieldPath =
            index !== undefined
                ? `changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorPhoto`
                : index !== undefined
                    ? `changeOfTechnicalPerson.operatorDetails.proposedOperatorDetails.${index}.${'operatorPhoto'}`
                    : `changeOfTechnicalPerson.operatorDetails.proposedOperatorDetails.${'operatorPhoto'}`;
        await handleFileRemove(form, fieldPath, docUrl, id, amendmentApplication);
        form.setValue(fieldPath, {} as Document);
        if (index !== undefined) {
            setSelectedIndices((prev) => {
                const newMap = new Map(prev);
                newMap.delete(index);
                return newMap;
            });
        }
    };
    const operatorList = (amendmentApplication?.formData as NonFumigationFormData)?.nonFumigationoperatorTraningDetails;



    const getInitialDocs = (data?: NonFumigationAmendmentType): OperatorNonFumigationDocs[] =>
        data?.changeOfTechnicalPerson?.operatorDetails?.map((operator) => ({
            trainingCertificate: operator?.proposedOperatorDetails?.operatorTrainingDetailsDocs?.trainingCertificate || [],
            bioDataCertificate: operator?.proposedOperatorDetails?.operatorTrainingDetailsDocs?.bioDataCertificate || [],
            appointmentLetter: operator?.proposedOperatorDetails?.operatorTrainingDetailsDocs?.appointmentLetter || [],
            affidavitOperatorDoc: operator?.proposedOperatorDetails?.operatorTrainingDetailsDocs?.affidavitOperatorDoc || [],
            adhaar: operator?.proposedOperatorDetails?.operatorTrainingDetailsDocs?.adhaar || [],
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
            fieldPrefix: `changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs`,
        });

    const getInitialDocs1 = useCallback(
        (data?: NonFumigationAmendmentType): RequiredDocsForChangeOfTechnicalPerson => ({
            underTakingTechnicalPerson:
                (data as NonFumigationAmendmentType)?.changeOfTechnicalPerson?.requiredDocs?.underTakingTechnicalPerson || [],
            responsiblePerson:
                (data as NonFumigationAmendmentType)?.changeOfTechnicalPerson?.requiredDocs?.responsiblePerson || [],
            inspectionReport: (data as NonFumigationAmendmentType)?.changeOfTechnicalPerson?.requiredDocs?.inspectionReport || [],
            copyOfLicense: (data as NonFumigationAmendmentType)?.changeOfTechnicalPerson?.requiredDocs?.copyOfLicense || [],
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
        fieldPrefix: 'changeOfTechnicalPerson.requiredDocs',
    });

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.changeOfTechnicalPerson?.requiredDocs;
        const operatorDetails = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.changeOfTechnicalPerson?.operatorDetails;

        if (requiredDocs || operatorDetails) {
            setUploadDocuments1(getInitialDocs1(amendmentApplication?.amendmentData as NonFumigationAmendmentType));

            if (operatorDetails && operatorDetails.length > 0) {
                const lastItem = operatorDetails[operatorDetails.length - 1];
                if (lastItem && typeof lastItem.index === 'number') {
                    selectedIndexRef.current = lastItem.index;
                }
            }

            const currentValues = form.getValues();

            form.reset({
                ...currentValues,
                changeOfTechnicalPerson: {
                    ...form.getValues('changeOfTechnicalPerson'),
                    operatorDetails: operatorDetails || [],
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs1]);

    return (
        <div className="mb-4 mt-4">
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                Existing details of Technical Person
                <span className="text-olms-secondary-red">*</span>
            </Text>

            <div>
                <DynamicArrayInput
                    form={form}
                    name="changeOfTechnicalPerson.operatorDetails"
                    defaultValue={{
                        dropDownName: '',
                        nameOfOperator: '',
                        nameOfTrainig: '',
                        durationOfTraining: '',
                        certificateAwardedDate: '',
                        proposedOperatorDetails: {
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
                        },
                        index: -1,
                        requiredDocs: {
                            photo: {},
                            authorizationLetter: {},
                            bioData: {},
                            qualificationDoc: {},
                            affidavitChemist: {},
                            aadhar: {},
                        },
                    }}
                    addButton={<span className="text-white">+ Add Operator</span>}
                    title="Operator"
                    disable={!isLastOperatorEntryValid}
                >
                    {(index: number) => {
                        const dropDownName = watch(`changeOfTechnicalPerson.operatorDetails.${index}.dropDownName`);
                        const selectedOperator = operatorList?.find(
                            (c: { nameOfOperator: string }) => c.nameOfOperator === dropDownName
                        );

                        return (
                            <div
                                className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4 "
                                key={form.watch(`changeOfTechnicalPerson.operatorDetails.${index}`) || index}
                            >
                                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">Operator {index + 1}</Text>

                                <div className="py-4">
                                    {/* Hidden input to ensure index is registered and submitted */}
                                    <input
                                        type="hidden"
                                        {...form.register(`changeOfTechnicalPerson.operatorDetails.${index}.index`, {
                                            valueAsNumber: true,
                                        })}
                                    />
                                    <OlmsDropdownField
                                        control={control}
                                        name={`changeOfTechnicalPerson.operatorDetails.${index}.dropDownName`}
                                        label="Name of the operator"
                                        placeholder="Choose Operator"
                                        items={operatorList?.map((item, idx) => ({
                                            label: item.nameOfOperator,
                                            value: item.nameOfOperator,
                                            index: idx,
                                        }))}
                                        onSelectOrDeselect={(item) => {
                                            console.log("Selected Operator Index:", item.index);
                                            selectedIndexRef.current = item.index!;
                                            form.setValue(
                                                `changeOfTechnicalPerson.operatorDetails.${index}.index`,
                                                item.index,
                                                { shouldValidate: true, shouldDirty: true }
                                            );
                                        }}
                                    />
                                </div>
                                {selectedOperator && (
                                    <div className="mt-4">
                                        <Text className="text-sm font-bold text-black">
                                            Name of the operator/technical person:
                                        </Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedOperator.nameOfOperator}</Text>

                                        <Text className="text-sm font-bold text-black">Name of the training/course:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedOperator.nameOfTrainig}</Text>

                                        <Text className="text-sm font-bold text-black">Duration of the training/course:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">
                                            {selectedOperator.durationOfTraining}
                                        </Text>

                                        <Text className="text-sm font-bold text-black">Certificate awarded date:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">
                                            {format(selectedOperator.certificateAwardedDate, 'dd/MM/yyyy')}
                                        </Text>

                                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                            Proposed details of Technical Person
                                            <span className="text-olms-secondary-red">*</span>
                                        </Text>

                                        <div className="mb-4 mt-4">
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.nameOfOperator`}
                                                placeholder="Name of the operator"
                                                label="Name of the operator"
                                            />
                                        </div>

                                        <div className="mb-4">
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.nameOfTrainig`}
                                                placeholder="Name of the training/course"
                                                label="Name of the training/course"
                                            />
                                        </div>

                                        <div className="mb-4">
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.durationOfTraining`}
                                                placeholder="Duration of the training/course"
                                                label="Duration of the training/course"
                                            />
                                        </div>

                                        <div className="mb-4">
                                            <OlmsDatePicker
                                                control={form.control}
                                                name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.certificateAwardedDate`}
                                                label="Certificate awarded date"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                            <OlmsDocsUpload
                                                isPDFAllowed={true}
                                                control={form.control}
                                                name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorPhoto`}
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
                                                        name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.${key}`}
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
                                )}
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
                                name={`changeOfTechnicalPerson.requiredDocs.${field}`}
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
