'use client';

import { Text } from '@/components/ui/typography';
import { UseFormReturn, useWatch } from 'react-hook-form';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsFormInput } from '@/components/olmsInputField';
import { RequiredDocsPersonResponsible } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { ResponsiblePersonFields } from '../../../../applicant-form/marketing/own-products-ap/ResponisblePersonFields';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { maskAadhaar, decryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import { MarketingChemistQualification } from '../../../marketing/own-products-ap/MarketingChemistQualification';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import OlmsAadhaarField from '@/components/aadhaarNumberField';


type RequiredDocsFieldPaths = keyof RequiredDocsPersonResponsible;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'copyOfPreviousEndorsement',
    'affidavitFromPerson',
    'undertakingDocs',
    'copyOfManufacturingLicense',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    copyOfPreviousEndorsement: 'Copy of Previous Endorsement',
    affidavitFromPerson: 'Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-',
    undertakingDocs: 'MD Undertaking Document',
    copyOfManufacturingLicense: 'Copy of manufacturing license in Form-III',
    requestLetter: 'Request Letter',
};

export function InclusionOfPersonResponsibleForQualityControlForm({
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

    const {
        control,
        formState: { errors },
        watch
    } = form;

    const personList: Qualification[] = amendmentApplication?.formData?.chemistQualification ?? [];


    const fullPersonsList = personList.map((item: Qualification, index: number) => ({
        label: `${item.name} - ${item.manufactureUnit}`,
        value: index.toString(),
        index,
    }));

    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): RequiredDocsPersonResponsible => ({
            copyOfPreviousEndorsement:
                data?.inclusionOfPersonResponsibleForQualityControl?.requiredDocs?.copyOfPreviousEndorsement || [],
            affidavitFromPerson: data?.inclusionOfPersonResponsibleForQualityControl?.requiredDocs?.affidavitFromPerson || [],
            undertakingDocs: data?.inclusionOfPersonResponsibleForQualityControl?.requiredDocs?.undertakingDocs || [],
            copyOfManufacturingLicense:
                data?.inclusionOfPersonResponsibleForQualityControl?.requiredDocs?.copyOfManufacturingLicense || [],
                requestLetter: data?.inclusionOfPersonResponsibleForQualityControl?.requiredDocs?.requestLetter || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsPersonResponsible>(() =>
        getInitialDocs(amendmentApplication?.amendmentData as MarketingAmendmentType)
    );

    useEffect(() => {
        const amendmentData = amendmentApplication?.amendmentData as MarketingAmendmentType | undefined;
        if (amendmentData?.inclusionOfPersonResponsibleForQualityControl) {
            const { proposedPerson, requiredDocs } = amendmentData.inclusionOfPersonResponsibleForQualityControl;

            setUploadDocuments(getInitialDocs(amendmentData));

            form.reset(
                {
                    ...form.getValues(),
                    inclusionOfPersonResponsibleForQualityControl: {
                        chooseThePerson: amendmentData.inclusionOfPersonResponsibleForQualityControl.chooseThePerson || [],
                        proposedPerson: amendmentData.inclusionOfPersonResponsibleForQualityControl.proposedPerson || [],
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
        fieldPrefix: 'inclusionOfPersonResponsibleForQualityControl.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Person responsible details
                    <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
<DynamicArrayInput
    form={form}
    name="inclusionOfPersonResponsibleForQualityControl.proposedPerson"
    defaultValue={{
        chooseThePerson: [],
        name: '',
        fatherName: '',
        experience: '',
        designation: '',
        qualification: '',
        postalAddress: '',
        mobileNumber: '',
        aadhaar: '',
    }}
    addButton={<span className="text-white">+ Add Chemist</span>}
    title="Responsible for Quality Control"
>
    {(index: number) => {
        const selectedPersonIndex = watch(
      `inclusionOfPersonResponsibleForQualityControl.chooseThePerson.${index}`
    );

    // Safe check for undefined/empty values
    const selectedPerson = selectedPersonIndex !== undefined && selectedPersonIndex !== '' 
      ? personList[Number(selectedPersonIndex)] 
      : undefined;

        return (
            <div className="border-2 border-[#C1C1C1] rounded-lg px-6 pb-6 pt-10 w-full bg-[#F4F4F4] mt-4 mb-4 gap-4">
                <OlmsDropdownField
                    control={control}
                    name={`inclusionOfPersonResponsibleForQualityControl.chooseThePerson.${index}`}
                    label="Person"
                    placeholder="Choose Person"
                    items={fullPersonsList}
                />
                {selectedPerson && (
                    <div className="w-full mt-4">
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">Existing Person Details</Text>
                        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F5F5F5] mt-4">
                            <Text className="text-sm font-bold text-black">Name of the Person:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.name}</Text>
                            <Text className="text-sm font-bold text-black">Experience:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.experience}</Text>
                            <Text className="text-sm font-bold text-black">Designation:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.designation}</Text>
                            <Text className="text-sm font-bold text-black">Postal Address:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.postalAddress}</Text>
                            <Text className="text-sm font-bold text-black">Phone Number:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.mobileNumber}</Text>
                            <Text className="text-sm font-bold text-black">Manufacture Unit:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.manufactureUnit}</Text>
                            <Text className="text-sm font-bold text-black">Aadhaar Number:</Text>
                            <Text className="text-[14px] text-gray-700 mb-4">
                                {maskAadhaar(decryptAadhaar(selectedPerson.aadhaar ?? "") ?? "")}
                            </Text>
                        </div>
                    </div>
                )}
                <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
                    <OlmsFormInput
                        control={control}
                        name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.name`}
                        label="Name"
                        placeholder="Name of the person"
                    />
                    <OlmsFormInput
                        control={control}
                        name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.fatherName`}
                        label="Father Name"
                        placeholder="Father Name"
                    />
                    <OlmsFormInput
                        control={control}
                        name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.experience`}
                        label="experience"
                        placeholder="experience"
                    />
                    <OlmsFormInput
                        control={control}
                        name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.designation`}
                        label="Designation"
                        placeholder="Designation"
                    />
                    <OlmsFormInput
                        control={control}
                        name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.qualification`}
                        label="Qualification"
                        placeholder="Qualification"
                    />
                    <OlmsFormInput
                        control={control}
                        name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.postalAddress`}
                        label="Postal address"
                        placeholder="Postal address"
                    />
                    <OlmsFormInput
                        control={control}
                        name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.mobileNumber`}
                        label="Phone number"
                        placeholder="Phone number"
                        maxLength={10}
                    />
                    <OlmsAadhaarField
                        form={form}
                        name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.aadhaar`}
                    />
                </div>
            </div>
        );
    }}
</DynamicArrayInput>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-xs text-black font-semibold mt-1 mb-4">Inclusion of Responsible and Legal Person</Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`inclusionOfPersonResponsibleForQualityControl.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc: Document) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
