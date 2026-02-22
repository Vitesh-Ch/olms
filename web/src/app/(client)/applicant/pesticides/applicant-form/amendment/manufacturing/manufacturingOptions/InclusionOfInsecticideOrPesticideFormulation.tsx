import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { InclusionOfInsecticidePesticideFormulation } from '@/sharedutilities/enum/amendments';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { RequiredDocsForPesticideFormulationOrTechnical } from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { CIBRCDetailsForm } from '../../../manufacturing/CIBRCDetailsForm';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { LeaveLicenseAmendmentType } from '@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { NonFumigationAmendmentType } from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';

type RequiredDocsFieldPaths = keyof RequiredDocsForPesticideFormulationOrTechnical;

export function ManufactureInclusionOfInsecticideOrPesticidesFormulations({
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


    const getInitialDocs = useCallback(
        (
            data?:
                | PcoAmendmentType
                | ManufacturingAmendmentType
                | BioPesticideTypes
                | LeaveLicenseAmendmentType
                | RetailAmendmentType
                | NonFumigationAmendmentType
        ): RequiredDocsForPesticideFormulationOrTechnical => ({
            copyOfManufacturingLicense:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.copyOfManufacturingLicense || [],
            copyOfFormII:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.copyOfFormII || [],
            requestLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.requestLetter || [],
            attestedCopiesOfCIBRC:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.attestedCopiesOfCIBRC || [],
            consentLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.consentLetter || [],
            authorizationLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.authorizationLetter || [],
            affidavit:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.affidavit || [],
            undertakingOfMD:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.undertakingOfMD || [],
            additionalFactory:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.additionalFactory || [],
            changeOfCompany:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfPesticide
                    ?.requiredDocs?.changeOfCompany || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForPesticideFormulationOrTechnical>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    const existingManufacturingStatus = watch('inclusionOfPesticide.existingManufacturing');

    const requiredDocsFields: RequiredDocsFieldPaths[] = useMemo(() => {
        return existingManufacturingStatus
            ? [
                'copyOfFormII',
                'copyOfManufacturingLicense', 
                 'requestLetter', 
                 'affidavit',
                 'undertakingOfMD',
                 'authorizationLetter', 
                 'consentLetter',
                'attestedCopiesOfCIBRC',
                    'additionalFactory', 
                    'changeOfCompany']
            : ['copyOfFormII','requestLetter','copyOfManufacturingLicense', 'affidavit','undertakingOfMD','authorizationLetter', 'consentLetter', 'attestedCopiesOfCIBRC'];
    }, [existingManufacturingStatus]);

    const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
        copyOfManufacturingLicense: InclusionOfInsecticidePesticideFormulation.CopyOfManufacturingLicense,
        copyOfFormII: InclusionOfInsecticidePesticideFormulation.CopyOfFormII,
         requestLetter: InclusionOfInsecticidePesticideFormulation.requestLetter,
        attestedCopiesOfCIBRC: InclusionOfInsecticidePesticideFormulation.AttestedCopiesOfCIBRC,
        consentLetter: InclusionOfInsecticidePesticideFormulation.ConsentLetter,
        authorizationLetter: InclusionOfInsecticidePesticideFormulation.AuthorizationLetter,
        affidavit: InclusionOfInsecticidePesticideFormulation.Affidavit,
        undertakingOfMD: InclusionOfInsecticidePesticideFormulation.UndertakingOfMD,
        // Additional entries conditionally added below
        // ...(existingManufacturingStatus && {
            additionalFactory: InclusionOfInsecticidePesticideFormulation.AdditionalFactory,
            changeOfCompany: InclusionOfInsecticidePesticideFormulation.ChangeOfCompany,
        // }),
    };

    useEffect(() => {
        const requiredDocs = (
            amendmentApplication?.amendmentData as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType
        )?.inclusionOfPesticide?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                inclusionOfPesticide: {
                    ...form.getValues('inclusionOfPesticide'),
                    proposedPesticideFormulation:
                        (
                            amendmentApplication?.amendmentData as
                                | ManufacturingAmendmentType
                                | BioPesticideTypes
                                | LeaveLicenseAmendmentType
                        )?.inclusionOfPesticide?.proposedPesticideFormulation || {},
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

    const applicationId = amendmentApplication?.id || '';

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id: applicationId,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfPesticide.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div className="mt-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the products with CIB & RCs to be included
                </Text>
                <CIBRCDetailsForm form={form} namePrefix="inclusionOfPesticide.proposedPesticideFormulation" />
            </div>
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-black mt-4">
                    If the Existing Manufacturing Company Name/ Address as changed in Endorsement
                </Text>
            </div>
            <div>
                <OlmsRadioField
                    control={form.control}
                    name="inclusionOfPesticide.existingManufacturing"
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
                            name={`inclusionOfPesticide.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) => handleFilesRemove(doc, field, applicationId, amendmentApplication)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
