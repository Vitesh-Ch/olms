// React and Third-party libraries
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';

// Next.js
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';

// Components
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import AddressComponents from '@/components/addressFields';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Text } from '@/components/ui/typography';
import { Checkbox } from '@/components/ui/checkbox';

// Hooks and Utils
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useLoading } from '@/hooks/use-loading';

// Types and Interfaces
import { Address } from '@/sharedinterfaces/address/address.interface';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { InsecticideResponsiblePerson } from '@/sharedutilities/enum/amendments';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { RequiredDocsOfResponsiblePerson } from '@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { getDistrictName, getSubDivisionName } from '@/components/utils/helpers';
import OlmsAadhaarField from '@/components/aadhaarNumberField';

// Type definitions
export type RequiredDocsFieldPaths = keyof RequiredDocsOfResponsiblePerson;
export type ResponsiblePersonMode = 'inclusionOfResponsiblePerson' | 'changeOfResponsiblePerson';

export interface ResponsiblePersonProps {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
    mode: ResponsiblePersonMode;
}

// Constants
export const REQUIRED_DOCS_FIELDS: RequiredDocsFieldPaths[] = ['formII', 'affidivateFirm', 'bioDataOfPerson'];

export const FIELD_TO_ENUM_MAP: Record<RequiredDocsFieldPaths, string> = {
    formII: InsecticideResponsiblePerson.FORM_II,
    affidivateFirm: InsecticideResponsiblePerson.AFFIDAVIT_FIRM,
    bioDataOfPerson: InsecticideResponsiblePerson.BIO_DATA_OF_PERSON,
};

// Default values for new responsible person entries
export const DEFAULT_RESPONSIBLE_PERSON = {
    responsiblePerson: {
        name: '',
        age: '',
        mobileNumber: '',
        qualification: '',
        aadhaarNumber: '',
        email: '',
        designation: '',
    },
    applicantPhoto: {} as Upload,
    qualificationCertificate: [] as Upload[],
    presentAddress: {
        doorNo: '',
        location: '',
        vtc: '',
        mmc: '',
        district: '',
        pinCode: '',
    } as Address,
    permanantAddress: {
        doorNo: '',
        location: '',
        vtc: '',
        mmc: '',
        district: '',
        pinCode: '',
    } as Address,
    isSameAsPresentAddress: undefined,
};

// Component for qualification info text
export const QualificationInfoText = () => (
    <Text className="text-olms-primary-dark text-lg mb-2">
        B.Sc(Ag) / B.Sc Bio-Chemistry / B.Sc Biotechnology / B.Sc B.Z.C / B.Sc Life Sciences / One Year Diploma in Agriculture or
        Horticulture or Course content related to Plant Protection and Pesticides Management / Certificate course of twelve - week
        duration with one class a week in Insecticides Management from any State Agriculture University or Krishi Vigyan Kendras
        or National Institute of Agricultural Extension Management, Hyderabad or National Institute of Rural Development and
        Panchayati Raj or National Institute of Plant Health Management, Hyderabad, State Agricultural Management and Extension
        Training Institute, Central or State research institutes or any other Government recognised university or institute / Any
        other / Exempted from Qualifications
    </Text>
);

// Component for section titles
export const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4 mb-3">{children}</Text>
);

// Individual responsible person entry component
export const ResponsiblePersonEntry = ({
    index,
    form,
    amendmentApplication,
    uploadDocuments,
    handleResponsiblePersonUpload,
    handleResponsiblePersonRemove,
    createQualificationCertificateHandlers,
    mode,
}: {
    index: number;
    form: UseFormReturn<any>;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    uploadDocuments: any;
    handleResponsiblePersonUpload: (files: Upload, fieldName: string, id: string, index?: number) => Promise<void>;
    handleResponsiblePersonRemove: (docUrl: string, fieldName: string, id: string, index?: number) => Promise<void>;
    createQualificationCertificateHandlers: (index: number) => {
        handleFilesUpload: (files: Upload, fieldName: string) => void;
        handleFilesRemove: (docUrl: string, fieldName: string, id: string, amendmentApplication: any) => void;
    };
    mode: ResponsiblePersonMode;
}) => {
    const isSameAsPresentAddress = form.watch(`${mode}.proposedPerson.${index}.isSameAsPresentAddress`);

    const handleSameAsPresentChange = (checked: boolean) => {
        const basePath = `${mode}.proposedPerson.${index}`;

        if (checked) {
            const presentAddress = form.getValues(`${basePath}.presentAddress`);
            form.setValue(`${basePath}.isSameAsPresentAddress`, true);
            form.setValue(`${basePath}.permanantAddress`, presentAddress, {
                shouldValidate: true,
            });
        } else {
            form.setValue(`${basePath}.isSameAsPresentAddress`, false);
            form.setValue(
                `${basePath}.permanantAddress`,
                {
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    pinCode: '',
                },
                { shouldValidate: true }
            );
        }
    };

    return (
        <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke space-y-4">
            <Text className="text-olms-primary-dark text-md font-bold mb-2">Person {index + 1}</Text>

            {/* Personal Details Section */}
            <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                <OlmsFormInput
                    control={form.control}
                    name={`${mode}.proposedPerson.${index}.responsiblePerson.name`}
                    label="Full Name"
                    placeholder="Name of the Responsible Person"
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${mode}.proposedPerson.${index}.responsiblePerson.age`}
                    label="Age"
                    placeholder="Enter Age"
                    type="number"
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${mode}.proposedPerson.${index}.responsiblePerson.mobileNumber`}
                    label="Mobile Number"
                    placeholder="Enter Mobile Number"
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${mode}.proposedPerson.${index}.responsiblePerson.email`}
                    label="Email"
                    placeholder="Enter Email"
                />
                <OlmsAadhaarField form={form} name={`${mode}.proposedPerson.${index}.responsiblePerson.aadharNumber`}/>
                <OlmsFormInput
                    control={form.control}
                    name={`${mode}.proposedPerson.${index}.responsiblePerson.designation`}
                    label="Designation"
                    placeholder="Enter Designation"
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${mode}.proposedPerson.${index}.responsiblePerson.qualification`}
                    label="Qualification"
                    placeholder="Enter Qualification"
                />
            </div>

            {/* Photo Upload Section */}
            <div className="w-full mb-16 mt-8">
                <OlmsDocsUpload
                    isPDFAllowed={false}
                    control={form.control}
                    name={`${mode}.proposedPerson.${index}.applicantPhoto`}
                    label="applicantPhoto"
                    onFileUpload={(files: Upload) =>
                        handleResponsiblePersonUpload(files, `applicantPhoto`, amendmentApplication?.id || '', index)
                    }
                    subLabel="Upload applicant photo"
                    customText="Passport size photo is preferable"
                    onRemove={(doc) =>
                        handleResponsiblePersonRemove(
                            doc,
                            `${mode}.proposedPerson.${index}.applicantPhoto`,
                            amendmentApplication?.id || '',
                            index
                        )
                    }
                />
            </div>

            {/* Qualification Certificate Section */}
            <div className="mb-16 mt-8 w-full">
                <OlmsFileUpload
                    control={form.control}
                    name={`${mode}.proposedPerson.${index}.qualificationCertificate`}
                    label="qualificationCertificate"
                    text="Qualification certificate of the responsible person"
                    onFileUpload={(files: Upload) => {
                        const { handleFilesUpload } = createQualificationCertificateHandlers(index);
                        handleFilesUpload(files, 'qualificationCertificate');
                    }}
                    selectedFiles={(uploadDocuments as any)['qualificationCertificate']}
                    onRemove={(doc) => {
                        const { handleFilesRemove } = createQualificationCertificateHandlers(index);
                        handleFilesRemove(doc, 'qualificationCertificate', amendmentApplication?.id || '', amendmentApplication);
                    }}
                />
            </div>

            {/* Present Address Section */}
            <SectionTitle>
                Responsible person present address <span className="text-olms-secondary-red">* </span>
            </SectionTitle>
            <div className="mb-16 mt-8 w-full">
                <AddressComponents control={form.control} namePrefix={`${mode}.proposedPerson.${index}.presentAddress`} />
            </div>

            {/* Permanent Address Section */}
            <SectionTitle>
                Responsible person permanent address <span className="text-olms-secondary-red">* </span>
            </SectionTitle>
            <div className="mt-4 flex items-center space-x-2">
                <Checkbox
                    id={`sameAsPresent-${index}`}
                    name={`${mode}.proposedPerson.${index}.isSameAsPresentAddress`}
                    checked={isSameAsPresentAddress}
                    className="h-5 w-5"
                    onCheckedChange={(checked) => handleSameAsPresentChange(checked === true)}
                />
                <Text className="text-sm font-semibold text-olms-primary-dark-blue">Same as Present Address</Text>
            </div>
            <div className="mb-16 mt-8 w-full">
                <AddressComponents control={form.control} namePrefix={`${mode}.proposedPerson.${index}.permanantAddress`} />
            </div>
        </div>
    );
};

// Required documents section component
export const RequiredDocumentsSection = ({
    control,
    uploadDocuments,
    handleFilesUpload,
    handleFilesRemove,
    amendmentApplication,
    mode,
}: {
    control: any;
    uploadDocuments: RequiredDocsOfResponsiblePerson;
    handleFilesUpload: (files: Upload, fieldName: string) => void;
    handleFilesRemove: (docUrl: string, fieldName: string, id: string, amendmentApplication: any) => void;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    mode: ResponsiblePersonMode;
}) => (
    <div>
        <SectionTitle>
            List of Required Documents <span className="text-olms-secondary-red">* </span>
        </SectionTitle>
        <div className="grid gap-x-20 gap-y-6 mt-2">
            {REQUIRED_DOCS_FIELDS.map((field) => (
                <OlmsFileUpload
                    key={field}
                    control={control}
                    name={`${mode}.requiredDocs.${field}`}
                    label={field}
                    text={FIELD_TO_ENUM_MAP[field]}
                    selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                    onFileUpload={(files) => handleFilesUpload(files, field)}
                    onRemove={(doc) => handleFilesRemove(doc, field, amendmentApplication?.id || '', amendmentApplication)}
                />
            ))}
        </div>
    </div>
);

// Custom hook for managing responsible person validation
export const useResponsiblePersonValidation = (form: UseFormReturn<any>, mode: ResponsiblePersonMode) => {
    const watch = form.watch;
    const proposedPersons = watch(`${mode}.proposedPerson`) || [];

    // Validate proposed persons (new entries)
    const lastProposedPersonIndex = proposedPersons.length - 1;
    const lastProposedPersonEntry = proposedPersons[lastProposedPersonIndex];

    const isLastProposedPersonEntryValid =
        lastProposedPersonEntry?.responsiblePerson?.name?.trim() &&
        lastProposedPersonEntry?.responsiblePerson?.age &&
        lastProposedPersonEntry?.responsiblePerson?.mobileNumber?.trim() &&
        lastProposedPersonEntry?.responsiblePerson?.qualification?.trim() &&
        Object.keys(lastProposedPersonEntry?.applicantPhoto ?? {}).length > 0 &&
        lastProposedPersonEntry?.qualificationCertificate &&
        lastProposedPersonEntry.presentAddress?.location?.trim() &&
        lastProposedPersonEntry.presentAddress?.district?.trim() &&
        lastProposedPersonEntry.presentAddress?.doorNo?.trim() &&
        lastProposedPersonEntry.presentAddress?.mmc?.trim() &&
        lastProposedPersonEntry.presentAddress?.vtc?.trim() &&
        lastProposedPersonEntry.presentAddress?.pinCode?.length === 6 &&
        lastProposedPersonEntry.permanantAddress?.location?.trim() &&
        lastProposedPersonEntry.permanantAddress?.district?.trim() &&
        lastProposedPersonEntry.permanantAddress?.doorNo?.trim() &&
        lastProposedPersonEntry.permanantAddress?.mmc?.trim() &&
        lastProposedPersonEntry.permanantAddress?.vtc?.trim() &&
        lastProposedPersonEntry.permanantAddress?.pinCode?.length === 6;

    // For changeOfResponsiblePerson mode, also validate dropdown selections
    let isLastResponsiblePersonEntryValid = isLastProposedPersonEntryValid;

    if (mode === 'changeOfResponsiblePerson') {
        const existingPersons = watch(`${mode}.existingPerson`) || [];
        const areExistingPersonSelectionsValid = existingPersons.every((existingPerson: any) =>
            existingPerson?.dropDownName?.trim()
        );

        // Both proposed person entry AND dropdown selections must be valid
        isLastResponsiblePersonEntryValid = isLastProposedPersonEntryValid && areExistingPersonSelectionsValid;
    }

    return {
        isLastResponsiblePersonEntryValid,
        isLastProposedPersonEntryValid: isLastProposedPersonEntryValid,
        ...(mode === 'changeOfResponsiblePerson' && {
            areExistingPersonSelectionsValid:
                watch(`${mode}.existingPerson`)?.every((existingPerson: any) => existingPerson?.dropDownName?.trim()) || true,
        }),
    };
};

export function renderInclusionOfResponsiblePersonUI({
    mode,
    form,
    control,
    amendmentApplication,
    uploadDocuments,
    isLastResponsiblePersonEntryValid,
    handleResponsiblePersonUpload,
    handleResponsiblePersonRemove,
    createQualificationCertificateHandlers,
    handleFilesUpload,
    handleFilesRemove,
}: {
    mode: string;
    form: any;
    control: any;
    amendmentApplication: any;
    uploadDocuments: RequiredDocsOfResponsiblePerson;
    isLastResponsiblePersonEntryValid: boolean;
    handleResponsiblePersonUpload: (files: Upload, fieldName: string, id: string, index?: number) => Promise<void>;
    handleResponsiblePersonRemove: (docUrl: string, fieldName: string, id: string, index?: number) => Promise<void>;
    createQualificationCertificateHandlers: (index: number) => any;
    handleFilesUpload: any;
    handleFilesRemove: any;
}) {
    return (
        <div className="mb-4 mt-4">
            <div className="mt-4">
                <SectionTitle>
                    Responsible / Technical Person Details <span className="text-olms-secondary-red">*</span>
                </SectionTitle>
                <QualificationInfoText />
            </div>

            <div className="rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
                <DynamicArrayInput
                    name={`${mode}.proposedPerson`}
                    form={form}
                    defaultValue={DEFAULT_RESPONSIBLE_PERSON}
                    addButton={<span className="text-white">+ Add Person</span>}
                    disable={!isLastResponsiblePersonEntryValid}
                    title="Responsible Person Details"
                >
                    {(index: number) => (
                        <ResponsiblePersonEntry
                            key={index}
                            index={index}
                            form={form}
                            mode={mode as ResponsiblePersonMode}
                            amendmentApplication={amendmentApplication}
                            uploadDocuments={uploadDocuments}
                            handleResponsiblePersonUpload={handleResponsiblePersonUpload}
                            handleResponsiblePersonRemove={handleResponsiblePersonRemove}
                            createQualificationCertificateHandlers={createQualificationCertificateHandlers}
                        />
                    )}
                </DynamicArrayInput>
            </div>

            <RequiredDocumentsSection
                control={control}
                uploadDocuments={uploadDocuments}
                handleFilesUpload={handleFilesUpload}
                handleFilesRemove={handleFilesRemove}
                amendmentApplication={amendmentApplication}
                mode={mode as ResponsiblePersonMode}
            />
        </div>
    );
}

export function renderChangeOfResponsiblePersonUI({
    mode,
    form,
    control,
    amendmentApplication,
    uploadDocuments,
    isLastResponsiblePersonEntryValid,
    handleResponsiblePersonUpload,
    handleResponsiblePersonRemove,
    createQualificationCertificateHandlers,
    handleFilesUpload,
    handleFilesRemove,
}: {
    mode: string;
    form: any;
    control: any;
    amendmentApplication: any;
    uploadDocuments: RequiredDocsOfResponsiblePerson;
    isLastResponsiblePersonEntryValid: boolean;
    handleResponsiblePersonUpload: (files: Upload, fieldName: string, id: string, index?: number) => Promise<void>;
    handleResponsiblePersonRemove: (docUrl: string, fieldName: string, id: string, index?: number) => Promise<void>;
    createQualificationCertificateHandlers: (index: number) => any;
    handleFilesUpload: any;
    handleFilesRemove: any;
}) {
    const { watch } = useFormContext();

    const personList =
        (amendmentApplication?.formData as InsecticideFormData)?.insecticideResponsiblePerson || [];

    const [selectedPersonMap, setSelectedPersonMap] = useState<Map<number, any>>(new Map());
    const [selectedIndexes, setSelectedIndexes] = useState<number[]>([]);
    const handleDropdownChange = useCallback(
        (value: string, formIndex: number, selectedPersonIndex: number) => {
            const selected = personList[selectedPersonIndex];
            if (!selected) return;

            form.setValue(`${mode}.existingPerson.${formIndex}`, {
                ...selected.responsiblePerson,
                dropDownName: value,
            });

            setSelectedIndexes((prev) => {
                const set = new Set(prev);
                set.add(selectedPersonIndex);
                return Array.from(set);
            });

            setSelectedPersonMap((prev) => {
                const map = new Map(prev);
                map.set(formIndex, selected);
                return map;
            });
        },
        [personList, form, mode]
    );

    useEffect(() => {
        form.setValue(
            `${mode}.indexesOfPersonToBeChanged`,
            selectedIndexes,
            { shouldDirty: true }
        );
    }, [selectedIndexes, form, mode]);

    return (
        <div className="mb-4 mt-4">
            <div className="mt-4">
                <SectionTitle>Existing Change of Responsible Person details</SectionTitle>

                <DynamicArrayInput
                    form={form}
                    name={`${mode}.proposedPerson`}
                    defaultValue={DEFAULT_RESPONSIBLE_PERSON}
                    addButton={<span className="text-white">+ Add Person</span>}
                    disable={!isLastResponsiblePersonEntryValid}
                    title="Responsible Person Details"
                    onRemove={(index: number) => {
                        // cleanup maps
                        setSelectedPersonMap((prev) => {
                            const map = new Map(prev);
                            map.delete(index);
                            return map;
                        });
                    }}
                >
                    {(index: number) => {
                        const selectedPerson = selectedPersonMap.get(index);

                        return (
                            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 flex flex-col gap-y-4">
                                <div className="mt-4">
                                    <OlmsDropdownField
                                        control={control}
                                        name={`${mode}.existingPerson.${index}.dropDownName`}
                                        label="Select Person"
                                        placeholder="Choose Person"
                                        items={personList.map((item, i) => ({
                                            label: item.responsiblePerson?.name || '',
                                            value: item.responsiblePerson?.name || '',
                                            index: i,
                                        }))}
                                        onSelectOrDeselect={(item) => {
                                            handleDropdownChange(
                                                item.value,
                                                index,
                                                item.index!
                                            );
                                        }}
                                    />
                                </div>

                                {selectedPerson && (
                                    <div className="mt-4">
                                        <div className="rounded-lg p-6 w-full bg-gray-100">
                                            <Text className="text-lg font-bold text-black">Name of the Person:</Text>
                                            <Text className="text-base text-gray-700 mb-4">
                                                {selectedPerson.responsiblePerson?.name}
                                            </Text>

                                            <Text className="text-lg font-bold text-black">Father’s Name:</Text>
                                            <Text className="text-base text-gray-700 mb-4">
                                                {selectedPerson.responsiblePerson?.fatherName}
                                            </Text>

                                            <Text className="text-lg font-bold text-black">Age:</Text>
                                            <Text className="text-base text-gray-700 mb-4">
                                                {selectedPerson.responsiblePerson?.age}
                                            </Text>

                                            <Text className="text-lg font-bold text-black">Present Address:</Text>
                                            <Text className="text-base text-gray-700 mb-4">
                                                {[
                                                    selectedPerson?.presentAddress?.doorNo,
                                                    selectedPerson?.presentAddress?.location,
                                                    getSubDivisionName(
                                                        selectedPerson?.presentAddress?.district || '',
                                                        selectedPerson?.presentAddress?.subDivision || ''
                                                    ),
                                                    getDistrictName(selectedPerson?.presentAddress?.district || '') + ' (Dist)',
                                                    selectedPerson?.presentAddress?.state,
                                                    selectedPerson?.presentAddress?.pinCode,
                                                ]
                                                    .filter(Boolean)
                                                    .join(', ')}
                                            </Text>

                                            <Text className="text-lg font-bold text-black">Permanent Address:</Text>
                                            <Text className="text-base text-gray-700 mb-2">
                                                {[
                                                    selectedPerson?.permanantAddress?.doorNo,
                                                    selectedPerson?.permanantAddress?.location,
                                                    getSubDivisionName(
                                                        selectedPerson?.permanantAddress?.district || '',
                                                        selectedPerson?.permanantAddress?.subDivision || ''
                                                    ),
                                                    getDistrictName(selectedPerson?.permanantAddress?.district || '') + ' (Dist)',
                                                    selectedPerson?.permanantAddress?.state,
                                                    selectedPerson?.permanantAddress?.pinCode,
                                                ]
                                                    .filter(Boolean)
                                                    .join(', ')}
                                            </Text>
                                        </div>
                                    </div>
                                )}
                                <div className="mt-2">
                                    <SectionTitle>
                                        Responsible / Technical Person Details <span className="text-olms-secondary-red">*</span>
                                    </SectionTitle>
                                    <QualificationInfoText />
                                </div>
                                <ResponsiblePersonEntry
                                    key={index}
                                    index={index}
                                    form={form}
                                    mode={mode as ResponsiblePersonMode}
                                    amendmentApplication={amendmentApplication}
                                    uploadDocuments={uploadDocuments}
                                    handleResponsiblePersonUpload={handleResponsiblePersonUpload}
                                    handleResponsiblePersonRemove={handleResponsiblePersonRemove}
                                    createQualificationCertificateHandlers={createQualificationCertificateHandlers}
                                />
                            </div>
                        );
                    }}
                </DynamicArrayInput>

                <RequiredDocumentsSection
                    control={control}
                    uploadDocuments={uploadDocuments}
                    handleFilesUpload={handleFilesUpload}
                    handleFilesRemove={handleFilesRemove}
                    amendmentApplication={amendmentApplication}
                    mode={mode as ResponsiblePersonMode}
                />
            </div>
        </div>
    );
}


export function InsecticideResponsiblePersonModification({ amendmentApplication, form, mode }: ResponsiblePersonProps) {
    const { control } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { isLastResponsiblePersonEntryValid } = useResponsiblePersonValidation(form, mode);

    // Initialize required documents
    const getInitialDocs = useCallback(
        (
            data?: RetailAmendmentType | ManufacturingAmendmentType | BioPesticideTypes | PcoAmendmentType
        ): RequiredDocsOfResponsiblePerson => ({
            formII: (data as RetailAmendmentType)?.[mode]?.requiredDocs?.formII || [],
            affidivateFirm: (data as RetailAmendmentType)?.[mode]?.requiredDocs?.affidivateFirm || [],
            bioDataOfPerson: (data as RetailAmendmentType)?.[mode]?.requiredDocs?.bioDataOfPerson || [],
        }),
        [mode]
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsOfResponsiblePerson>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    // File handling for responsible person documents
    const handleResponsiblePersonUpload = async (files: Upload, fieldName: string, id: string, index?: number) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.setValue(`${mode}.proposedPerson.${index}.applicantPhoto`, uploadedDoc);
        }
    };

    const handleResponsiblePersonRemove = async (docUrl: string, fieldName: string, id: string, index?: number) => {
        await handleFileRemove(form, fieldName, docUrl, id, amendmentApplication);
        form.setValue(fieldName, null);
        form.trigger(fieldName);
    };

    // Create handlers for qualification certificate uploads
    const createQualificationCertificateHandlers = (index: number) =>
        createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id: amendmentApplication.id ?? '',
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: `${mode}.proposedPerson.${index}`,
        });

    // Create handlers for required documents
    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id: amendmentApplication.id ?? '',
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: `${mode}.requiredDocs`,
    });

    // Initialize form data from amendmentApplication
    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as RetailAmendmentType)?.[mode]?.requiredDocs;

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as RetailAmendmentType));

            form.reset({
                ...form.getValues(),
                [mode]: {
                    ...form.getValues(mode),
                    proposedPerson: (amendmentApplication?.amendmentData as RetailAmendmentType)?.[mode]?.proposedPerson || {},
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs, mode]);

    if (mode === 'inclusionOfResponsiblePerson') {
        return renderInclusionOfResponsiblePersonUI({
            mode,
            form,
            control,
            amendmentApplication,
            uploadDocuments,
            isLastResponsiblePersonEntryValid,
            handleResponsiblePersonUpload,
            handleResponsiblePersonRemove,
            createQualificationCertificateHandlers,
            handleFilesUpload,
            handleFilesRemove,
        });
    } else if (mode === 'changeOfResponsiblePerson') {
        return renderChangeOfResponsiblePersonUI({
            mode,
            form,
            control,
            amendmentApplication,
            uploadDocuments,
            isLastResponsiblePersonEntryValid,
            handleResponsiblePersonUpload,
            handleResponsiblePersonRemove,
            createQualificationCertificateHandlers,
            handleFilesUpload,
            handleFilesRemove,
        });
    }
}
