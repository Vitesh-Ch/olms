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
import { OlmsFormInput } from '@/components/olmsInputField';
import { ResponsiblePersonDocs } from '@/sharedutilities/enum/amendments';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import {
    NonFumigationAmendmentType,
    RequiredDocsForNonFumigationResponsiblePerson,
} from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { OlmsAadhaarField } from '@/components/aadhaarNumberField';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { InsecticidesFirmTypes } from '@/components/utils/dropdown-options';

type RequiredDocsFieldPaths = keyof RequiredDocsForNonFumigationResponsiblePerson;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'responsiblePersonWillingLetter',
    'declarationOfResponsiblePerson',
    'copyOfLicense',
    'gst',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    responsiblePersonWillingLetter: ResponsiblePersonDocs.RESPONSIBLE_PERSON,
    declarationOfResponsiblePerson: ResponsiblePersonDocs.DECLARATION,
    copyOfLicense: ResponsiblePersonDocs.COPY_OF_LICENSE,
    gst: ResponsiblePersonDocs.GST,
};

export function ResponsiblePersonHouseHold({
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

    const responsiblePersonDetails = watch('changeOfResponsibleperson.responsiblePersonDetails');

    const handleFileUploadWrapper = async (lable: string, files: Upload, id: string) => {
        try {
            const uploadedDocument = (await handleFileUpload(files, lable, id)) as unknown as Document;
            if (uploadedDocument) {
                form.setValue(
                    `changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.${lable}`,
                    uploadedDocument
                );
            }
        } catch (error) {
            console.error('Error during file upload:', error);
        }
    };

    const handleRemoveWrapper = async (lable: string, docUrl: string, id: string) => {
        const fieldPath = `changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.${lable}`;
        await handleFileRemove(form, fieldPath, docUrl, id, amendmentApplication);
        form.setValue(fieldPath, {} as Document);
    };

    const responsiblePersonData = (amendmentApplication?.formData as NonFumigationFormData)?.responsiblePerson as any;
    const selectedOperator = Array.isArray(responsiblePersonData) ? responsiblePersonData[0] : responsiblePersonData;

    const getInitialDocs1 = useCallback(
        (data?: NonFumigationAmendmentType): RequiredDocsForNonFumigationResponsiblePerson => ({
            responsiblePersonWillingLetter:
                (data as NonFumigationAmendmentType)?.changeOfResponsibleperson?.requiredDocs?.responsiblePersonWillingLetter ||
                [],
            declarationOfResponsiblePerson:
                (data as NonFumigationAmendmentType)?.changeOfResponsibleperson?.requiredDocs?.declarationOfResponsiblePerson ||
                [],
            copyOfLicense: (data as NonFumigationAmendmentType)?.changeOfResponsibleperson?.requiredDocs?.copyOfLicense || [],
            gst: (data as NonFumigationAmendmentType)?.changeOfResponsibleperson?.requiredDocs?.gst || [],
        }),
        []
    );

    const [uploadDocuments1, setUploadDocuments] = useState<RequiredDocsForNonFumigationResponsiblePerson>(() =>
        getInitialDocs1(amendmentApplication?.amendmentData as NonFumigationAmendmentType)
    );

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'changeOfResponsibleperson.requiredDocs',
    });

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.changeOfResponsibleperson?.requiredDocs;
        const responsiblePersonDetails = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.changeOfResponsibleperson?.responsiblePersonDetails;

        if (requiredDocs || responsiblePersonDetails) {
            setUploadDocuments(getInitialDocs1(amendmentApplication?.amendmentData as NonFumigationAmendmentType));

            const currentValues = form.getValues();

            form.reset({
                ...currentValues,
                changeOfResponsibleperson: {
                    ...form.getValues('changeOfResponsibleperson'),
                    responsiblePersonDetails: responsiblePersonDetails || {},
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs1]);

    return (
        <div className="mb-4 mt-4">
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                Update the Responsible Person
                <span className="text-olms-secondary-red">*</span>
            </Text>

            <div>
                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4 ">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        Existing details of Responsible Person
                    </Text>

                    {selectedOperator ? (
                        <div className="mt-4">
                            <Text className="text-sm font-bold text-black">Name of the person responsible::</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedOperator?.nameOfPerson}</Text>

                            <Text className="text-sm font-bold text-black">Age:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedOperator?.age}</Text>

                            <Text className="text-sm font-bold text-black">Mobile number:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedOperator?.mobileNumber}</Text>

                            <Text className="text-sm font-bold text-black">Aadhar number:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{decryptAadhaar(selectedOperator?.aadharNumber ?? "")}</Text>
                            <Text className="text-sm font-bold text-black">Designation:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedOperator?.designation}</Text>
                            <Text className="text-sm font-bold text-black">Qualification:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedOperator?.qualification}</Text>

                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                Proposed details of responsible Person
                                <span className="text-olms-secondary-red">*</span>
                            </Text>

                            <div className="grid grid-cols-3 gap-4 mb-4">
                                <OlmsFormInput
                                    control={form.control}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.nameOfPerson`}
                                    label="Name of Person"
                                    placeholder="Enter Name of a Person"
                                />
                                <OlmsAadhaarField
                                    form={form}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.aadharNumber`}
                                />

                                <OlmsFormInput
                                    control={form.control}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.mobileNumber`}
                                    label="Mobile Number"
                                    placeholder="Enter Mobile Number"
                                    maxLength={10}
                                />
                                <OlmsFormInput
                                    control={form.control}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.age`}
                                    label="Age"
                                    placeholder="Enter Age"
                                />
                                <OlmsDropdownField
                                    control={form.control}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.ownerShipType`}
                                    label="OwnerShip Type"
                                    placeholder="Select OwnerShip Type"
                                    items={InsecticidesFirmTypes}
                                />
                                <OlmsFormInput
                                    control={form.control}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.qualification`}
                                    label="Qualification"
                                    placeholder="Qualification"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                <OlmsDocsUpload
                                    isPDFAllowed={true}
                                    control={form.control}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.personPhoto`}
                                    subLabel="Person photo"
                                    label="personPhoto"
                                    onFileUpload={(files: Upload) =>
                                        handleFileUploadWrapper(
                                            'personPhoto',
                                            files,
                                            amendmentApplication?.id || ''
                                        )
                                    }
                                    onRemove={(doc: string) =>
                                        handleRemoveWrapper('personPhoto', doc, amendmentApplication?.id || '')
                                    }
                                />
                                <OlmsDocsUpload
                                    isPDFAllowed={true}
                                    control={form.control}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.reqDocs`}
                                    subLabel="Required Documents"
                                    label="reqDocs"
                                    onFileUpload={(files: Upload) =>
                                        handleFileUploadWrapper(
                                            'reqDocs',
                                            files,
                                            amendmentApplication?.id || ''
                                        )
                                    }
                                    onRemove={(doc: string) =>
                                        handleRemoveWrapper('reqDocs', doc, amendmentApplication?.id || '')
                                    }
                                />
                                <OlmsDocsUpload
                                    isPDFAllowed={true}
                                    control={form.control}
                                    name={`changeOfResponsibleperson.responsiblePersonDetails.responsiblePerson.aadharCard`}
                                    subLabel="Aadhar Card"
                                    label="aadharCard"
                                    onFileUpload={(files: Upload) =>
                                        handleFileUploadWrapper(
                                            'aadharCard',
                                            files,
                                            amendmentApplication?.id || ''
                                        )
                                    }
                                    onRemove={(doc: string) =>
                                        handleRemoveWrapper('aadharCard', doc, amendmentApplication?.id || '')
                                    }
                                />
                            </div>
                        </div>
                    ) : (
                        <Text className="text-sm font-bold text-red-600 p-4">
                            No Existing Responsible Person Found. Please verify application data.
                        </Text>
                    )}
                </div>
                <div>
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                        List of the Required Documents <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="grid gap-x-20 gap-y-6 mt-5">
                        {requiredDocsFields.map((field) => (
                            <OlmsFileUpload
                                key={field}
                                control={control}
                                name={`changeOfResponsibleperson.requiredDocs.${field}`}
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
