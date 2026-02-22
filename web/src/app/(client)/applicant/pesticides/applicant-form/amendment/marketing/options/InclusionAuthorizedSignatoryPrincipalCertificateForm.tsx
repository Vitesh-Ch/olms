'use client';

import { UseFormReturn, useWatch } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsFormInput } from '@/components/olmsInputField';
import { RequiredDocsPersonResponsible, RequiredDocsPersonResponsibleDayToDay } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { ResponsiblePersonFields } from '../../../../applicant-form/marketing/own-products-ap/ResponisblePersonFields';
import { maskAadhaar, decryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { Person } from '@/sharedinterfaces/person/person.interface';


type RequiredDocsFieldPaths = keyof RequiredDocsPersonResponsibleDayToDay;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'copyOfResolutionBoard',
    'nameAndAddressOfPerson',
    'copyOfPreviousEndorsement',
    'copiesOfPcs',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    copyOfPreviousEndorsement: 'Copy of Previous Endorsement',
    requestLetter: 'Request Letter',
    copyOfResolutionBoard:
        'Copy of resolution of the Board of Directors or Partners as the case may be in case of limited company or Partnership authorizing a person to represent on the behalf of firm',
    copiesOfPcs: 'New P.Cs',
    nameAndAddressOfPerson: 'Details of signing authority Name, Address, Father Name, Mobile No, Email ID with specimen signature and md attestation/ proprietor attestation/ partner attestation/ board resolution',
};

export function InclusionAuthorizedSignatoryPrincipalCertificateForm({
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
    } = form;

    const personList: Person[] = amendmentApplication?.formData?.responsibleAuthorizedPerson ?? [];
    
    const fullPersonsList = personList.map((item: Person, index: number) => ({
        label: `${item.name} - ${item.designation}`,
        value: `${item.name} - ${item.designation}` ,
    }));

    const selectedPersonValue = useWatch({
        control,
        name: 'inclusionOfAuthorizedPerson.chooseThePerson',
    });

    const selectedPerson = personList.find(
    (person) => `${person.name} - ${person.designation}` === selectedPersonValue
  );


    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): RequiredDocsPersonResponsibleDayToDay => ({
            copyOfPreviousEndorsement: data?.inclusionOfAuthorizedPerson?.requiredDocs?.copyOfPreviousEndorsement || [],
            requestLetter
            : data?.inclusionOfAuthorizedPerson?.requiredDocs?.requestLetter
             || [],
            copyOfResolutionBoard: data?.inclusionOfAuthorizedPerson?.requiredDocs?.copyOfResolutionBoard || [],
            copiesOfPcs: data?.inclusionOfAuthorizedPerson?.requiredDocs?.copiesOfPcs || [],
            nameAndAddressOfPerson: data?.inclusionOfAuthorizedPerson?.requiredDocs?.nameAndAddressOfPerson || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsPersonResponsibleDayToDay>(() =>
        getInitialDocs(amendmentApplication?.amendmentData as MarketingAmendmentType)
    );

        useEffect(() => {
        const amendmentData = amendmentApplication?.amendmentData as MarketingAmendmentType | undefined;
        if (amendmentData?.inclusionOfAuthorizedPerson) {
          const { requiredDocs, chooseThePerson } = amendmentData.inclusionOfAuthorizedPerson;
    
          // Update uploadDocuments state for file uploads
          setUploadDocuments(getInitialDocs(amendmentData));
    
          // Map the chooseThePerson (assumed to be an index or name-designation string) to the dropdown format
          let initialPersonValue = '';
          if (chooseThePerson && personList[Number(chooseThePerson)]) {
            // If chooseThePerson is an index, convert it to the name-designation format
            initialPersonValue = `${personList[Number(chooseThePerson)].name} - ${
              personList[Number(chooseThePerson)].designation
            }`;
          } else if (chooseThePerson && fullPersonsList.find((item) => item.value === chooseThePerson)) {
            // If chooseThePerson is already in the name-designation format
            initialPersonValue = chooseThePerson;
          }
    
          form.reset(
            {
              ...form.getValues(),
              inclusionOfAuthorizedPerson: {
                chooseThePerson: initialPersonValue,
                proposedPerson:
                  amendmentData.inclusionOfAuthorizedPerson.proposedPerson || [],
                requiredDocs: requiredDocs || getInitialDocs(amendmentData),
              },
            },
            { keepDirty: true, keepTouched: true } // Preserve user interactions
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
        fieldPrefix: 'inclusionOfAuthorizedPerson.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Person responsible details
                    <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsDropdownField
                    control={control}
                    name={`inclusionOfAuthorizedPerson.chooseThePerson`}
                    label="Person"
                    placeholder="Choose Person"
                    items={fullPersonsList}
                />
            </div>
            {selectedPerson && (
                <div className="w-full mt-4">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">Existing Person Details</Text>
                    
                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F5F5F5] mt-4">
                        <Text className="text-sm font-bold text-black">Name of the Person:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.name}</Text>
                        
                        <Text className="text-sm font-bold text-black">Person Father’s Name:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.fatherName}</Text>
                        
                        <Text className="text-sm font-bold text-black">Age:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.age}</Text>
                        
                        <Text className="text-sm font-bold text-black">Designation:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.designation}</Text>
                        
                        <Text className="text-sm font-bold text-black">Postal Address:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson?.postalAddress}</Text>
                        
                        <Text className="text-sm font-bold text-black">Phone Number:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{selectedPerson.mobileNumber}</Text>
                        
                        <Text className="text-sm font-bold text-black">Aadhaar Number:</Text>
                        <Text className="text-[14px] text-gray-700 mb-4">{maskAadhaar(decryptAadhaar(selectedPerson.aadharNumber ?? "") ?? "")}</Text>
                    </div>
                </div>
            )}
            <DynamicArrayInput
                form={form}
                name="inclusionOfAuthorizedPerson.proposedPerson"
                defaultValue={{
                    name: '',
                    fatherName: '',
                    age: '',
                    designation: '',
                    qualification: '',
                    residentialAddress: '',
                    postalAddress: '',
                    mobileNumber: '',
                    aadhaarNumber: '',
                }}
                title="Responsible for Quality Control"
            >
                {(index: number) => (
                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 mb-4 gap-4">
                        <Text className="text-md mb-4 text-left font-semibold text-black">
                           Proposed Person Details {index + 1}
                          </Text>
                        <ResponsiblePersonFields form={form} namePrefix={`inclusionOfAuthorizedPerson.proposedPerson.${index}`} />
                    </div>
                )}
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
                            name={`inclusionOfAuthorizedPerson.requiredDocs.${field}`}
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
