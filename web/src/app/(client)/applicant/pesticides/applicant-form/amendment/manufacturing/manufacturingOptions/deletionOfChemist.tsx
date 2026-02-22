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
import { ChemistDocs } from '@/sharedinterfaces/pesticides/qualification.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { PesticidesBothFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesLeaveLicenseFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { LeaveLicenseAmendmentType } from '@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface';
import { InclusionOrDeletionOfChemist } from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/types';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';

export function DeletionOfChemist({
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
    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const selectedIndexRef = useRef<number | undefined>(undefined);
    const [indices, setSelectedIndices] = useState<Map<number, number>>(new Map());

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const chemistQualificationWatch = watch('deletionOfChemist.existingChemist') || [];
    const chemistQualificationIndex = chemistQualificationWatch.length - 1;
    const chemistQualificationEntry = chemistQualificationWatch[chemistQualificationIndex] || {};

    const ischemistQualificationEntryValid =
        !!chemistQualificationEntry.chemistDocs?.qualificationDoc?.url &&
        !!chemistQualificationEntry.chemistDocs?.photo?.url &&
        !!chemistQualificationEntry.chemistDocs?.aadhar?.url &&
        !!chemistQualificationEntry.chemistDocs?.bioData?.url &&
        !!chemistQualificationEntry.chemistDocs?.authorizationLetter?.url &&
        !!chemistQualificationEntry.chemistDocs?.affidavitChemist?.url;

    const handleFileUploadWrapper = async (
        files: Upload,
        fieldName: keyof ChemistDocs,
        id: string,
        index?: number,
        isChemistDocs: boolean = false
    ) => {
        try {
            const uploadedDocument = (await handleFileUpload(files, fieldName, id)) as unknown as Document;
            if (index !== undefined && isChemistDocs) {
                const currentChemistDocs = form.getValues(`deletionOfChemist.existingChemist.${index}.chemistDocs`) || {};
                const updatedChemistDocs = {
                    ...currentChemistDocs,
                    [fieldName]: uploadedDocument,
                };
                form.setValue(`deletionOfChemist.existingChemist.${index}.chemistDocs`, updatedChemistDocs);
            }
        } catch (error) {
            console.error('Error during file upload:', error);
        }
    };

    const handleRemoveWrapper = async (
        docUrl: string,
        fieldName: string,
        id: string,
        index?: number,
        isChemistDocs?: boolean
    ) => {
        const fieldPath =
            index !== undefined && isChemistDocs
                ? `deletionOfChemist.existingChemist..${index}.chemistDocs.${fieldName}`
                : index !== undefined
                    ? `deletionOfChemist.existingChemist..${index}.${fieldName}`
                    : `deletionOfChemist.existingChemist..${fieldName}`;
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

    const chemistList = (
        amendmentApplication?.formData as BioPesticidesFormData | PesticidesBothFormData | PesticidesLeaveLicenseFormData
    ).chemistQualification;

    const handleDropdownChange = useCallback(
        (index: number, value: string) => {
            const selectedChemist = chemistList.find((c) => c.name === value);
            if (!selectedChemist) return;

            if (selectedIndexRef.current !== undefined) {
                setSelectedIndices((prev) => {
                    const newMap = new Map(prev);
                    newMap.set(index, selectedIndexRef.current!);
                    return newMap;
                });
            }

            form.setValue(`deletionOfChemist.existingChemist.${index}.name`, selectedChemist.name);
            form.setValue(`deletionOfChemist.existingChemist.${index}.designation`, selectedChemist.designation);
            form.setValue(`deletionOfChemist.existingChemist.${index}.qualification`, selectedChemist.qualification);
            form.setValue(`deletionOfChemist.existingChemist.${index}.experience`, selectedChemist.experience);
            form.setValue(`deletionOfChemist.existingChemist.${index}.isQualified`, selectedChemist.isQualified);
        },
        [chemistList, form]
    );

    const getInitialDocs = useCallback(
        (data?: ManufacturingAmendmentType
            | BioPesticideTypes
            | LeaveLicenseAmendmentType): InclusionOrDeletionOfChemist => ({
                requestLetter: data?.inclusionOfChemist?.requestLetter || [],
            }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<InclusionOrDeletionOfChemist>(() =>
        getInitialDocs(amendmentApplication?.amendmentData as ManufacturingAmendmentType
            | BioPesticideTypes
            | LeaveLicenseAmendmentType)
    );


    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfChemist',
    });

    useEffect(() => {
        if (indices.size !== 0) {
            form.setValue(`deletionOfChemist.indexesOfChemistToBeDeleted`, Array.from(new Set(indices.values())));
        }
    }, [indices, form]);

    return (
        <div className="mb-4 mt-4">
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                Details of Chemist
                <span className="text-olms-secondary-red">*</span>
            </Text>
            <Text className="text-sm font-semibold text-olms-primary-dark-black mt-4">
                Qualification of the chemist technical Personnel under employment of the Applicant.
            </Text>
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] flex flex-col gap-y-4 mt-10">
                <DynamicArrayInput
                    form={form}
                    name="deletionOfChemist.existingChemist"
                    defaultValue={{
                        dropDownName: '',
                        name: '',
                        designation: '',
                        qualification: '',
                        experience: '',
                        isQualified: '',
                        chemistDocs: {
                            photo: {},
                            authorizationLetter: {},
                            bioData: {},
                            qualificationDoc: {},
                            affidavitChemist: {},
                            aadhar: {},
                        },
                    }}
                    addButton={<span className="text-white">+ Add Chemist</span>}
                    title="Chemist"
                    disable={!ischemistQualificationEntryValid}
                >
                    {(index: number) => {
                        const dropDownName = watch(`deletionOfChemist.existingChemist.${index}.dropDownName`);
                        // Find the selected chemist based on watched value
                        const selectedChemist = chemistList.find((c: { name: string }) => c.name === dropDownName);

                        <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">Chemist {index + 1}</Text>;
                        return (
                            <div
                                className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4 "
                                key={form.watch(`deletionOfChemist.existingChemist.${index}`) || index}
                            >
                                {chemistList.length === 1 ? (
                                    <div className="py-4">
                                        <Text className="text-lg text-olms-secondary-red mt-2">
                                            Only one Chemist available, unable to delete.
                                        </Text>
                                    </div>
                                ) : (
                                    <div className="py-4">
                                        <OlmsDropdownField
                                            control={control}
                                            name={`deletionOfChemist.existingChemist.${index}.dropDownName`}
                                            label="Person"
                                            placeholder="Choose Person"
                                            items={chemistList.map((item, index) => ({
                                                label: item.name,
                                                value: item.name,
                                                index,
                                            }))}
                                            onChange={({ target: { value } }) => handleDropdownChange(index, value)}
                                            onSelectOrDeselect={(item) => {
                                                selectedIndexRef.current = item.index!;
                                            }}
                                        />
                                    </div>
                                )}

                                {selectedChemist && (
                                    <div className="mt-4">
                                        <Text className="text-sm font-bold text-black">Name of the Chemist:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedChemist.name}</Text>

                                        <Text className="text-sm font-bold text-black">Designation:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedChemist.designation}</Text>

                                        <Text className="text-sm font-bold text-black">Qualification:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedChemist.qualification}</Text>

                                        <Text className="text-sm font-bold text-black">Experience(in Years and Months):</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedChemist.experience}</Text>

                                        <Text className="text-sm font-bold text-black">
                                            Whether fulfilled minimum qualification as per the insecticide Rules, 1971:
                                        </Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">
                                            {selectedChemist.isQualified ? 'YES' : 'NO'}
                                        </Text>

                                        <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                                            List of the required documents&nbsp;
                                            <span className="text-olms-secondary-red">*</span>
                                        </Text>
                                        <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                            <OlmsDocsUpload
                                                isPDFAllowed={false}
                                                control={form.control}
                                                name={`deletionOfChemist.existingChemist.${index}.chemistDocs.photo`}
                                                subLabel="Upload Chemist Photo"
                                                label="photo"
                                                onFileUpload={(files: Upload) =>
                                                    handleFileUploadWrapper(
                                                        files,
                                                        'photo',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                                onRemove={(doc: string) =>
                                                    handleRemoveWrapper(doc, 'photo', amendmentApplication?.id || '', index, true)
                                                }
                                            />
                                            <OlmsDocsUpload
                                                isPDFAllowed={true}
                                                control={form.control}
                                                name={`deletionOfChemist.existingChemist.${index}.chemistDocs.authorizationLetter`}
                                                subLabel="Authorization Letter"
                                                label="authorizationLetter"
                                                onFileUpload={(files: Upload) =>
                                                    handleFileUploadWrapper(
                                                        files,
                                                        'authorizationLetter',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                                onRemove={(doc: string) =>
                                                    handleRemoveWrapper(
                                                        doc,
                                                        'authorizationLetter',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                            />
                                            <OlmsDocsUpload
                                                isPDFAllowed={true}
                                                control={form.control}
                                                name={`deletionOfChemist.existingChemist.${index}.chemistDocs.bioData`}
                                                subLabel="Upload Biodata"
                                                label="bioData"
                                                onFileUpload={(files: Upload) =>
                                                    handleFileUploadWrapper(
                                                        files,
                                                        'bioData',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                                onRemove={(doc: string) =>
                                                    handleRemoveWrapper(
                                                        doc,
                                                        'bioData',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                            />
                                            <OlmsDocsUpload
                                                isPDFAllowed={true}
                                                control={form.control}
                                                name={`deletionOfChemist.existingChemist.${index}.chemistDocs.qualificationDoc`}
                                                subLabel="Qualification Certificate"
                                                label="qualificationDoc"
                                                onFileUpload={(files: Upload) =>
                                                    handleFileUploadWrapper(
                                                        files,
                                                        'qualificationDoc',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                                onRemove={(doc: string) =>
                                                    handleRemoveWrapper(
                                                        doc,
                                                        'qualificationDoc',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                            />
                                            <OlmsDocsUpload
                                                isPDFAllowed={true}
                                                control={form.control}
                                                name={`deletionOfChemist.existingChemist.${index}.chemistDocs.affidavitChemist`}
                                                subLabel="Upload Qualification Certificate"
                                                label="affidavitChemist"
                                                onFileUpload={(files: Upload) =>
                                                    handleFileUploadWrapper(
                                                        files,
                                                        'affidavitChemist',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                                onRemove={(doc: string) =>
                                                    handleRemoveWrapper(
                                                        doc,
                                                        'affidavitChemist',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                            />
                                            <OlmsDocsUpload
                                                isPDFAllowed={true}
                                                control={form.control}
                                                name={`deletionOfChemist.existingChemist.${index}.chemistDocs.aadhar`}
                                                subLabel="Copy of Aadhar Card"
                                                label="aadhar"
                                                onFileUpload={(files: Upload) =>
                                                    handleFileUploadWrapper(
                                                        files,
                                                        'aadhar',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                                onRemove={(doc: string) =>
                                                    handleRemoveWrapper(
                                                        doc,
                                                        'aadhar',
                                                        amendmentApplication?.id || '',
                                                        index,
                                                        true
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    }}
                </DynamicArrayInput>
                <div className="my-5">
                    <OlmsFileUpload
                        control={control}
                        name="inclusionOfChemist.requestLetter"
                        label="requestLetter"
                        text="Request Letter"
                        selectedFiles={uploadDocuments.requestLetter?.map((doc) => doc.name) || []}
                        onFileUpload={(files) => handleFilesUpload(files, 'requestLetter')}
                        onRemove={(doc) => handleFilesRemove(doc, 'requestLetter', id, amendmentApplication)}
                    />
                </div>
            </div>
        </div>
    );
}
