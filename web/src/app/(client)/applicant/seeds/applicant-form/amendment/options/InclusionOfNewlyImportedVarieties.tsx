import { RequiredDocsForNewlyImported, StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { useCallback, useEffect, useState } from 'react';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { Text } from '@/components/ui/typography';
import { NonNotifiedVarietiesDeveloped } from '../../state/non-notified/NonNotifiedVarietiesDeveloped';
import { RDDetails } from '../../state/non-notified/RDDetails';
import { RandDPersonalFcilities } from '../../state/non-notified/RDPersonalFacilities';
import { RDGermplasmdetails } from '../../state/non-notified/RDGermplasmdetails';
import { RandDFarmDetails } from '../../state/both/RandDFarmDetails';
import { SeedsBreederDetails } from '../../state/both/SeedsBreederDetails';
import { SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { InclusionOfNewlyImported, InclusionOfNonNotifiedVarietiesDoc } from '@/sharedutilities/enum/amendments';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';

type RequiredDocsFieldPaths = keyof RequiredDocsForNewlyImported;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'originalSeedLicense',
    'selfCertifiedNonConvictionCertificate',
    'latestFormD',
    'foreignCompanyAgreementAndQualityCert',
    'quarantineOrPhytosanitaryCertificate',
    'importPermit',
    'seedProductionPlan',
    'marketPlan',
    'otherRelevantDocuments',
];

const fieldToLabelMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: InclusionOfNewlyImported.REQUEST_LETTER,
    originalSeedLicense: InclusionOfNewlyImported.ORIGINAL_SEED_LICENSE,
    selfCertifiedNonConvictionCertificate: InclusionOfNewlyImported.NON_CONVICTION_CERTIFICATE,
    latestFormD: InclusionOfNewlyImported.LATEST_FORM_D,
    seedProductionPlan: InclusionOfNewlyImported.SEED_PRODUCTION_PLAN,
    marketPlan: InclusionOfNewlyImported.DISTRICT_MARKET_PLAN,
    foreignCompanyAgreementAndQualityCert: InclusionOfNewlyImported.AGREEMENT_QUALITY_CERTIFICATE,
    quarantineOrPhytosanitaryCertificate: InclusionOfNewlyImported.QUARANTINE_CERTIFICATE,
    importPermit: InclusionOfNewlyImported.IMPORT_PERMIT,
    otherRelevantDocuments: InclusionOfNewlyImported.OTHER_DOCUMENTS,
};

export function InclusionOfNewlyImportedVarieties({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: SeedsStateApplicationType;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { clearErrors, setValue } = useFormContext();
    
    const {
        control,
        formState: { errors },
    } = form;
    const getInitialDocs = useCallback(
        (data?: StateAmendmentType): RequiredDocsForNewlyImported => ({
            requestLetter: data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.requestLetter || [],
            originalSeedLicense:
                data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.originalSeedLicense || [],
            selfCertifiedNonConvictionCertificate:
                data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.selfCertifiedNonConvictionCertificate ||
                [],
            latestFormD: data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.latestFormD || [],
            seedProductionPlan: data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.seedProductionPlan || [],
            marketPlan: data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.marketPlan || [],
            foreignCompanyAgreementAndQualityCert:
                data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.foreignCompanyAgreementAndQualityCert ||
                [],
            quarantineOrPhytosanitaryCertificate:
                data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.quarantineOrPhytosanitaryCertificate ||
                [],
            importPermit: data?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.importPermit || [],
            otherRelevantDocuments: data?.inclusionOfStorageUnit?.requiredDocs?.otherRelevantDocuments || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForNewlyImported>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs =
            amendmentApplication?.amendmentData?.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments;
        const inclusionOfNewlyImportedVarieties = amendmentApplication?.amendmentData?.inclusionOfNewlyImportedVarieties;
        const formData = amendmentApplication?.formData || {};

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
        }
        form.reset({
            ...form.getValues(),
            inclusionOfNewlyImportedVarieties: {
                ...form.getValues('inclusionOfNonNotifiedVarieties'),
                nonNotifiedVarieties: inclusionOfNewlyImportedVarieties?.nonNotifiedVarieties || [],
                rdPersonalDetails:
                    inclusionOfNewlyImportedVarieties?.rdPersonalDetails ??
                    ('rdPersonalDetails' in formData ? formData.rdPersonalDetails : {}),
                rdPersonalFacilities:
                    inclusionOfNewlyImportedVarieties?.rdPersonalFacilities ??
                    ('rdPersonalFacilities' in formData ? formData.rdPersonalFacilities : {}),
                rdGermplasmDetails:
                    inclusionOfNewlyImportedVarieties?.rdGermplasmDetails ??
                    ('rdGermplasmDetails' in formData ? formData.rdGermplasmDetails : []),
                rAndDFarm: inclusionOfNewlyImportedVarieties?.rAndDFarm ?? ('rAndDFarm' in formData ? formData.rAndDFarm : []),
                seedTestingLaboratories:
                    inclusionOfNewlyImportedVarieties?.seedTestingLaboratories ??
                    ('seedTestingLaboratories' in formData ? formData.seedTestingLaboratories : undefined),
                detailedRDFacilitiesDoc:
                    inclusionOfNewlyImportedVarieties?.detailedRDFacilitiesDoc ??
                    ('detailedRDFacilitiesDoc' in formData ? formData.detailedRDFacilitiesDoc : {}),
                breederDetails:
                    inclusionOfNewlyImportedVarieties?.breederDetails ??
                    ('breederDetails' in formData ? formData.breederDetails : []),
                newlyImportedRequiredDocuments:
                    inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments ??
                    ('newlyImportedRequiredDocuments' in formData ? formData.newlyImportedRequiredDocuments : {}),
            },
        });
    }, [amendmentApplication?.amendmentData, amendmentApplication?.formData, form, getInitialDocs]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfNewlyImportedVarieties.newlyImportedRequiredDocuments',
    });

    const SingleFileUpload = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'detailedRDFacilitiesDoc', id);
        if (uploadedDoc) {
            clearErrors('inclusionOfNewlyImportedVarieties.detailedRDFacilitiesDoc');
            setValue('inclusionOfNewlyImportedVarieties.detailedRDFacilitiesDoc', uploadedDoc);
        }
    };

    const SingleFileRemove = async (docUrl: string) => {
        await handleFileRemove(form, 'inclusionOfNewlyImportedVarieties.detailedRDFacilitiesDoc', docUrl, id);
        setValue('inclusionOfNewlyImportedVarieties.detailedRDFacilitiesDoc', {} as Document);
    };

    return (
        <div className="mb-4 mt-4">
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                Details of newly imported Varieties to be handled <span className="text-olms-secondary-red">*</span>
            </Text>
            <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                Non-notified varieties developed <span className="text-olms-secondary-red">*</span>
            </Text>

            <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                <NonNotifiedVarietiesDeveloped
                    namePrefix="inclusionOfNewlyImportedVarieties.nonNotifiedVarieties"
                    form={form}
                    nonNotifiedVarieties={
                        amendmentApplication?.amendmentData?.inclusionOfNewlyImportedVarieties?.nonNotifiedVarieties
                    }
                    applicationData={amendmentApplication}
                    isAmendment={true}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Research and Development(R & D) Details <span className="text-olms-secondary-red">*</span>
                </Text>
                <RDDetails
                    form={form}
                    namePrefix="inclusionOfNewlyImportedVarieties.rdPersonalDetails"
                    applicationData={amendmentApplication}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Research and Development(R & D) Facilities <span className="text-olms-secondary-red">*</span>
                </Text>
                <RandDPersonalFcilities namePrefix="inclusionOfNewlyImportedVarieties.rdPersonalFacilities" form={form} />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Germplasm details <span className="text-olms-secondary-red">*</span>
                </Text>
                <RDGermplasmdetails namePrefix="inclusionOfNewlyImportedVarieties.rdGermplasmDetails" form={form} />
                <RandDFarmDetails
                    form={form}
                    namePrefix="inclusionOfNewlyImportedVarieties.rAndDFarm"
                    applicationData={amendmentApplication}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Seed Testing Laboratories <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsYesOrNoField control={form.control} name="inclusionOfNewlyImportedVarieties.seedTestingLaboratories" />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Detailed R & D Facilities Document <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsDocsUpload
                    isPDFAllowed={true}
                    control={form.control}
                    name="inclusionOfNewlyImportedVarieties.detailedRDFacilitiesDoc"
                    label="detailedRDFacilitiesDoc"
                    onFileUpload={SingleFileUpload}
                    onRemove={SingleFileRemove}
                    subLabel="Upload Detailed R & D facilities Document"
                />
                {/* <SeedsBreederDetails
                    namePrefix="inclusionOfNewlyImportedVarieties.breederDetails"
                    form={form}
                    applicationData={amendmentApplication}
                /> */}
            </div>

            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                List of the Required Documents <span className="text-olms-secondary-red">*</span>
            </Text>
            <Text className="text-xs text-black font-semibold mt-1 mb-4">Inclusion of newly imported varieties for sale</Text>
            <div className="grid gap-x-20 gap-y-6 mt-5">
                {requiredDocsFields.map((field) => (
                    <OlmsFileUpload
                        key={field}
                        control={control}
                        name={`inclusionOfNewlyImportedVarieties.newlyImportedRequiredDocuments.${field}`}
                        label={field}
                        text={fieldToLabelMap[field]}
                        selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                        onFileUpload={(files) => handleFilesUpload(files, field)}
                        onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                    />
                ))}
            </div>
        </div>
    );
}

function uuidv4(): string {
    throw new Error('Function not implemented.');
}
