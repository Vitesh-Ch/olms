import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { InclusionOfInsecticidePesticideFormulation } from '@/sharedutilities/enum/amendments';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { RequiredDocsForPesticideFormulationOrTechnical } from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { PesticidesBothFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { LeaveLicenseAmendmentType } from '@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { PesticidesLeaveLicenseFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';

type RequiredDocsFieldPaths = keyof RequiredDocsForPesticideFormulationOrTechnical;

export function ManufactureDeletionOfInsecticideOrPesticidesFormulations({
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

    useEffect(() => {
        console.log('formstate.errors', JSON.stringify(formState.errors));
    }, [formState.errors]);

    const getInitialDocs = useCallback(
        (
            data?:
                | ManufacturingAmendmentType
                | PcoAmendmentType
                | BioPesticideTypes
                | RetailAmendmentType
                | LeaveLicenseAmendmentType
        ): RequiredDocsForPesticideFormulationOrTechnical => ({
            copyOfManufacturingLicense:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.copyOfManufacturingLicense || [],
            requestLetter:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.requestLetter || [],
            copyOfFormII:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.copyOfFormII || [],
            feeForEachProduct:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.feeForEachProduct || [],
            attestedCopiesOfCIBRC:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.attestedCopiesOfCIBRC || [],
            consentLetter:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.consentLetter || [],
            authorizationLetter:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.authorizationLetter || [],
            affidavit:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.affidavit || [],
            undertakingOfMD:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.undertakingOfMD || [],
            additionalFactory:
                (data as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType)?.deletionOfPesticide
                    ?.requiredDocs?.additionalFactory || [],
            changeOfCompany: (data as BioPesticideTypes)?.deletionOfPesticide?.requiredDocs?.changeOfCompany || [],
        }),
        []
    );

    const cibrcDetails =
        (amendmentApplication?.formData as BioPesticidesFormData | PesticidesBothFormData | PesticidesLeaveLicenseFormData)
            ?.cibrcDetails || [];
    const dropdownItems = cibrcDetails.map((item) => ({
        label: `${item.name}`,
        value: JSON.stringify(item),
    }));

    const cibrcDEtails = watch('deletionOfPesticide.existedPesticideFormulation');
    const existingManufacturingStatus = watch('deletionOfPesticide.existingManufacturing');
    
    const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'copyOfManufacturingLicense',
    'copyOfFormII',
    'attestedCopiesOfCIBRC',
    'consentLetter',
    'authorizationLetter',
    'affidavit',
    'undertakingOfMD',
    'requestLetter',
    // Conditionally include additional fields based on existingManufacturingStatus
     ...(existingManufacturingStatus
            ? ['additionalFactory', 'changeOfCompany'] as RequiredDocsFieldPaths[]
            : []),
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    copyOfManufacturingLicense: InclusionOfInsecticidePesticideFormulation.CopyOfManufacturingLicense,
    copyOfFormII: InclusionOfInsecticidePesticideFormulation.CopyOfFormII,
    requestLetter: InclusionOfInsecticidePesticideFormulation.requestLetter,
    attestedCopiesOfCIBRC: InclusionOfInsecticidePesticideFormulation.AttestedCopiesOfCIBRC,
    consentLetter: InclusionOfInsecticidePesticideFormulation.ConsentLetter,
    authorizationLetter: InclusionOfInsecticidePesticideFormulation.AuthorizationLetter,
    affidavit: InclusionOfInsecticidePesticideFormulation.Affidavit,
    undertakingOfMD: InclusionOfInsecticidePesticideFormulation.UndertakingOfMD,
    ...(existingManufacturingStatus && {
    additionalFactory: InclusionOfInsecticidePesticideFormulation.AdditionalFactory,
    changeOfCompany: InclusionOfInsecticidePesticideFormulation.ChangeOfCompany,
    })
};

    useEffect(() => {
        let isMounted = true;
        const fetch = () => {
            if (isMounted) {
                const currentValue = form.getValues('deletionOfPesticide.existedPesticideFormulation');
                if (currentValue !== cibrcDEtails) {
                    try {
                        const parsedValue = typeof cibrcDEtails === 'string' ? JSON.parse(cibrcDEtails) : cibrcDEtails;
                        form.setValue('deletionOfPesticide.existedPesticideFormulation', parsedValue);
                    } catch (error) {
                        console.error('Failed to parse cibrcDEtails:', error);
                    }
                }
            }
        };
        fetch();

        return () => {
            isMounted = false;
        };
    }, [cibrcDEtails, amendmentApplication, form]);

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForPesticideFormulationOrTechnical>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = (
            amendmentApplication?.amendmentData as BioPesticideTypes | ManufacturingAmendmentType | LeaveLicenseAmendmentType
        )?.deletionOfPesticide?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                deletionOfPesticide: {
                    ...form.getValues('deletionOfPesticide'),
                    existedPesticideFormulation:
                        (
                            amendmentApplication?.amendmentData as
                                | BioPesticideTypes
                                | ManufacturingAmendmentType
                                | LeaveLicenseAmendmentType
                        )?.deletionOfPesticide?.existedPesticideFormulation || {},
                    existingManufacturing:
                        (
                            amendmentApplication?.amendmentData as
                                | BioPesticideTypes
                                | ManufacturingAmendmentType
                                | LeaveLicenseAmendmentType
                        )?.deletionOfPesticide?.existingManufacturing || false,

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
        fieldPrefix: 'deletionOfPesticide.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div className="mt-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the products with CIB & RCs to be deletion
                </Text>

               {dropdownItems.length === 1 ? (
        <Text className="text-lg text-olms-secondary-red mt-2">
            Only one value available, unable to delete.
        </Text>
    ) : (
        <OLMSMultiSelectDropdown
            control={control}
            name={'deletionOfPesticide.existedPesticideFormulation'}
            label="CIBRCDETAILS"
            items={dropdownItems}
            placeholder="Choose the pesticide to be deletion"
        />
    )}
            </div>
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-black mt-4">
                    If the Existing Manufacturing Company Name/ Address as changed in Endorsement
                </Text>
            </div>
            <div>
                <OlmsRadioField
                    control={form.control}
                    name="deletionOfPesticide.existingManufacturing"
                    options={[
                        { label: 'Yes', value: true },
                        { label: 'No', value: false },
                    ]}
                />
            </div>
                <div>
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                        List of Required Documents <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="grid gap-x-20 gap-y-6 mt-2">
                        {requiredDocsFields.map((field) => (
                            <OlmsFileUpload
                                key={field}
                                control={control}
                                name={`deletionOfPesticide.requiredDocs.${field}`}
                                label={field}
                                text={fieldToEnumMap[field]}
                                selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                                onFileUpload={(files) => handleFilesUpload(files, field)}
                                onRemove={(doc) =>
                                    handleFilesRemove(doc, field, amendmentApplication?.id || '', amendmentApplication)
                                }
                            />
                        ))}
                    </div>
                </div>
        </div>
    );
}
