'use client';

import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { DeletionOfPersonResponsibleDayToDay, InclusionOfPersonResponsibleDayToDay } from '@/sharedutilities/enum/amendments';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { RequiredDocsForResponsiblePerson } from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { LeaveLicenseAmendmentType } from '@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { PesticidesBothFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesLeaveLicenseFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';

// Fix the OlmsFormInput field names by removing the extra closing brace

type RequiredDocsFieldPaths = keyof RequiredDocsForResponsiblePerson;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "copyOfAuthorisationLetter",
  "copyOfManufacturingLicense",
  "requestLetter",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  copyOfAuthorisationLetter:
    InclusionOfPersonResponsibleDayToDay.COPY_OF_AUTHORIZATION,
  copyOfManufacturingLicense:
    InclusionOfPersonResponsibleDayToDay.COPY_OF_MANUFACTURING_LICENSE,
  requestLetter: InclusionOfPersonResponsibleDayToDay.REQUEST_LETTER,
};
export function DeletionOfResponsibleAndLegalPersonForm({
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
    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const { control } = form;

    const selectedIndexRef = useRef<number | undefined>(undefined);
    const [indices, setSelectedIndices] = useState<Map<number, number>>(new Map());

    useEffect(() => {
        if (indices.size !== 0) {
            form.setValue(
                `deletionOfResponsibleAndLegalPerson.indexesOfResponsiblePersonToBeDeleted`,
                Array.from(new Set(indices.values()))
            );
        }
    }, [indices, form]);
    
    const handleRemove = (index: number) => {
        const selectedIndex = indices.get(index);
        if (selectedIndex !== undefined) {
            setSelectedIndices((prev) => {
                const newMap = new Map<number, number>();
                // Iterate over previous entries and adjust keys
                prev.forEach((value, key) => {
                    if (key < index) {
                        newMap.set(key, value); // keep as is
                    } else if (key > index) {
                        newMap.set(key - 1, value); // shift down
                    }
                    // omit the key == index to delete it
                });
                return newMap;
            });
        }
    }

    const getInitialDocs = useCallback(
        (
            data?:
                | ManufacturingAmendmentType
                | PcoAmendmentType
                | BioPesticideTypes
                | RetailAmendmentType
                | LeaveLicenseAmendmentType
        ): RequiredDocsForResponsiblePerson => ({
            copyOfManufacturingLicense:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)
                    ?.deletionOfResponsibleAndLegalPerson?.requiredDocs?.copyOfManufacturingLicense || [],
            copyOfAuthorisationLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)
                    ?.deletionOfResponsibleAndLegalPerson?.requiredDocs?.copyOfAuthorisationLetter || [],
            requestLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)
                    ?.deletionOfResponsibleAndLegalPerson?.requiredDocs?.requestLetter || []
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForResponsiblePerson>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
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
            fieldPrefix: `deletionOfResponsibleAndLegalPerson.existedPersonResponsiblePerson.${index}`,
        });

    useEffect(() => {
        const requiredDocs = (
            amendmentApplication?.amendmentData as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType
        )?.deletionOfResponsibleAndLegalPerson.requiredDocs;

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                deletionOfResponsibleAndLegalPerson: {
                    ...form.getValues('deletionOfResponsibleAndLegalPerson'),
                    copyOfManufacturingLicense: requiredDocs || {},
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
        fieldPrefix: 'deletionOfResponsibleAndLegalPerson',
    });

    const fullPersons =
        (amendmentApplication?.formData as PesticidesBothFormData | PesticidesLeaveLicenseFormData | BioPesticidesFormData)
            ?.responsiblePersonQualification || [];
    const fullPersonsList = fullPersons.map((item,index) => ({
        label: `${item.name}`,
        value: JSON.stringify(item),
        index
    }));

    const [selectedNames, setSelectedNames] = useState<Record<number, any>>({});

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Details Of Person Responsible and Legal Person <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 flex flex-col gap-y-4">
                <DynamicArrayInput
                    form={form}
                    name="deletionOfResponsibleAndLegalPerson.existedPersonResponsiblePerson"
                    defaultValue={{
                        existedPersonResponsiblePerson: {
                            dropDownName: '',
                        },
                        requiredDocs: {},
                    }}
                    addButton={<span className="text-white">+ Add Person</span>}
                    title="Responsible & Legal Person"
                    onRemove={(index)=>{
                        handleRemove(index)
                    }}
                >
                    {(index: number) => {
                        const selectedPerson = selectedNames[index] ?? null;
                        const isDropdownSelected = form.watch(
                            `deletionOfResponsibleAndLegalPerson.${index}.existedPersonResponsiblePerson.dropDownName`
                        );

                        return (
                            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
                                <div>
                                    <Text className="text-2sm font-bold text-black">
                                        Responsible & legal person : {index + 1}
                                    </Text>
                                </div>
                                <br />
                                <OlmsDropdownField
                                    control={control}
                                    name={`deletionOfResponsibleAndLegalPerson.existedPersonResponsiblePerson.${index}.dropDownName`}
                                    label="Person"
                                    placeholder="Choose Person"
                                    items={fullPersonsList}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        const personObj = JSON.parse(value);
                                        setSelectedNames((prev) => ({
                                            ...prev,
                                            [index]: personObj,
                                        }));
                                        setSelectedIndices((prev) => {
                                            const newMap = new Map(prev);
                                            newMap.set(index, selectedIndexRef.current!);
                                            return newMap;
                                        });
                                    }}
                                    onSelectOrDeselect={(item) => {
                                        selectedIndexRef.current = item.index!;
                                    }}
                                />

                                {selectedPerson && (
                                    <>
                                        <br />
                                        <Text className="text-sm font-bold text-black">Name of the Person:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.name}</Text>

                                        <Text className="text-sm font-bold text-black">Designation:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.designation}</Text>

                                        <Text className="text-sm font-bold text-black">Experience:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.experience}</Text>
                                        <Text className="text-sm font-bold text-black">
                                            Whether fulfilled minimum qualification as per the insecticide Rules, 1971:
                                        </Text>
                                        <Text className="text-[14px] text-gray-700 mb-4">
                                            {selectedPerson.minimumQualification}
                                        </Text>
                                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                                            List Of Required Documents <span className="text-olms-secondary-red">*</span>
                                        </Text>
                                        <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                            <OlmsFileUpload
                                                control={control}
                                                name={`deletionOfResponsibleAndLegalPerson.existedPersonResponsiblePerson.${index}.copyOfAuthorisationLetter`}
                                                label="copyOfAuthorisationLetter"
                                                text="Copy of Authorization Letter "
                                                onFileUpload={(files) => {
                                                    const { handleFilesUpload } = createPartnerDocumentHandlers(index);
                                                    handleFilesUpload(files, 'copyOfAuthorisationLetter');
                                                }}
                                                selectedFiles={
                                                    uploadDocuments['copyOfAuthorisationLetter']?.map((doc) => doc.name) || []
                                                }
                                                onRemove={(doc) => {
                                                    const { handleFilesRemove } = createPartnerDocumentHandlers(index);
                                                    handleFilesRemove(
                                                        doc,
                                                        'copyOfAuthorisationLetter',
                                                        id,
                                                        amendmentApplication as any
                                                    );
                                                }}
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    }}
                </DynamicArrayInput>
            </div>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-xs text-black font-semibold mt-1 mb-4">Deletion of Pesticides Formulation/Technicals</Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`deletionOfResponsibleAndLegalPerson.requiredDocs.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={
                uploadDocuments[field]?.map((doc) => doc.name) || []
              }
              onFileUpload={(files) => handleFilesUpload(files, field)}
              onRemove={(doc) =>
                handleFilesRemove(doc, field, id, amendmentApplication)
              }
            />
          ))}
        </div>
            </div>
        </div>
    );
}
