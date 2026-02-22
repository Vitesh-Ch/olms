'use client';

import { RequiredDocsForNonNotifiedVarieties, StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { InclusionOfNonNotifiedVarietiesDoc } from '@/sharedutilities/enum/amendments';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { useCallback, useEffect, useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { NonNotifiedVarietiesDeveloped } from '../../state/non-notified/NonNotifiedVarietiesDeveloped';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { RDDetails } from '../../state/non-notified/RDDetails';
import { RandDPersonalFcilities } from '../../state/non-notified/RDPersonalFacilities';
import { RDGermplasmdetails } from '../../state/non-notified/RDGermplasmdetails';
import { RandDFarmDetails } from '../../state/both/RandDFarmDetails';
import { SeedsBreederDetails } from '../../state/both/SeedsBreederDetails';
import { SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Upload } from '@/sharedinterfaces/document/document.interface';

type RequiredDocsFieldPaths = keyof RequiredDocsForNonNotifiedVarieties;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'originalSeedLicense',
    'selfCertified',
    'latestFormD',
    'seedProductionPlan',
    'farmerDetails',
    'otherDocs',
];

const fieldToLabelMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: InclusionOfNonNotifiedVarietiesDoc.REQUEST_LETTER,
    originalSeedLicense: InclusionOfNonNotifiedVarietiesDoc.ORIGINAL_SEED_LICENSE,
    selfCertified: InclusionOfNonNotifiedVarietiesDoc.SELF_CERTIFIED,
    latestFormD: InclusionOfNonNotifiedVarietiesDoc.LATEST_FORM_D,
    farmerDetails: InclusionOfNonNotifiedVarietiesDoc.SEED_PRODUCTION_PLAN,
    seedProductionPlan: InclusionOfNonNotifiedVarietiesDoc.DISTRICT_WISE_MARKET_PLAN,
    otherDocs: InclusionOfNonNotifiedVarietiesDoc.OTHER_DOCUMENTS,
};

export default function InclusionOfNonNotifiedVarieties({
    form,
    amendmentApplication,
}: {
    amendmentApplication: SeedsStateApplicationType;
    form: UseFormReturn<any>;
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
        (data?: StateAmendmentType): RequiredDocsForNonNotifiedVarieties => ({
            requestLetter: data?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments?.requestLetter || [],
            originalSeedLicense:
                data?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments?.originalSeedLicense || [],
            selfCertified: data?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments?.selfCertified || [],
            latestFormD: data?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments?.latestFormD || [],
            farmerDetails: data?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments?.farmerDetails || [],
            seedProductionPlan:
                data?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments?.seedProductionPlan || [],
            otherDocs: data?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments?.otherDocs || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForNonNotifiedVarieties>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs =
            amendmentApplication?.amendmentData?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments;
        const inclusionOfNonNotifiedVarietiesForSale =
            amendmentApplication?.amendmentData?.inclusionOfNonNotifiedVarietiesForSale;
        const formData = amendmentApplication?.formData || {};

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
        }
        form.reset({
            ...form.getValues(),
            inclusionOfNonNotifiedVarietiesForSale: {
                nonNotifiedVarieties: inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedVarieties || [],
                rdPersonalDetails:
                    inclusionOfNonNotifiedVarietiesForSale?.rdPersonalDetails ??
                    ('rdPersonalDetails' in formData ? formData.rdPersonalDetails : {}),
                rdPersonalFacilities:
                    inclusionOfNonNotifiedVarietiesForSale?.rdPersonalFacilities ??
                    ('rdPersonalFacilities' in formData ? formData.rdPersonalFacilities : {}),
                rdGermplasmDetails:
                    inclusionOfNonNotifiedVarietiesForSale?.rdGermplasmDetails ??
                    ('rdGermplasmDetails' in formData ? formData.rdGermplasmDetails : []),
                rAndDFarm:
                    inclusionOfNonNotifiedVarietiesForSale?.rAndDFarm ?? ('rAndDFarm' in formData ? formData.rAndDFarm : []),
                seedTestingLaboratories:
                    inclusionOfNonNotifiedVarietiesForSale?.seedTestingLaboratories ??
                    ('seedTestingLaboratories' in formData ? formData.seedTestingLaboratories : undefined),
                detailedRDFacilitiesDoc:
                    inclusionOfNonNotifiedVarietiesForSale?.detailedRDFacilitiesDoc ??
                    ('detailedRDFacilitiesDoc' in formData ? formData.detailedRDFacilitiesDoc : {}),
                breederDetails:
                    inclusionOfNonNotifiedVarietiesForSale?.breederDetails ??
                    ('breederDetails' in formData ? formData.breederDetails : []),
                nonNotifiedRequiredDocuments:
                    inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedRequiredDocuments ??
                    ('nonNotifiedRequiredDocuments' in formData ? formData.nonNotifiedRequiredDocuments : {}),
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
        fieldPrefix: 'inclusionOfNonNotifiedVarietiesForSale.nonNotifiedRequiredDocuments',
    });

    const handleFileUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'detailedRDFacilitiesDoc', id);
        if (uploadedDoc) {
            clearErrors('inclusionOfNonNotifiedVarietiesForSale.detailedRDFacilitiesDoc');
            setValue('inclusionOfNonNotifiedVarietiesForSale.detailedRDFacilitiesDoc', uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, 'inclusionOfNonNotifiedVarietiesForSale.detailedRDFacilitiesDoc', docUrl, id);
        setValue('inclusionOfNonNotifiedVarietiesForSale.detailedRDFacilitiesDoc', {} as Document);
    };

    return (
        <div className="mb-4 mt-4">
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                Details of non-notified varieties for sale <span className="text-olms-secondary-red">*</span>
            </Text>
            <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                Non-notified varieties developed <span className="text-olms-secondary-red">*</span>
            </Text>

            <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                <NonNotifiedVarietiesDeveloped
                    namePrefix="inclusionOfNonNotifiedVarietiesForSale.nonNotifiedVarieties"
                    form={form}
                    nonNotifiedVarieties={
                        amendmentApplication?.amendmentData?.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedVarieties
                    }
                    applicationData={amendmentApplication}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Research and Development (R & D) Details <span className="text-olms-secondary-red">*</span>
                </Text>
                <RDDetails
                    form={form}
                    namePrefix="inclusionOfNonNotifiedVarietiesForSale.rdPersonalDetails"
                    applicationData={amendmentApplication}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Research and Development (R & D) Facilities <span className="text-olms-secondary-red">*</span>
                </Text>
                <RandDPersonalFcilities namePrefix="inclusionOfNonNotifiedVarietiesForSale.rdPersonalFacilities" form={form} />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Germplasm details <span className="text-olms-secondary-red">*</span>
                </Text>
                <RDGermplasmdetails namePrefix="inclusionOfNonNotifiedVarietiesForSale.rdGermplasmDetails" form={form} />
                <RandDFarmDetails
                    form={form}
                    namePrefix="inclusionOfNonNotifiedVarietiesForSale.rAndDFarm"
                    applicationData={amendmentApplication}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue mb-4">
                    Seed Testing Laboratories <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsYesOrNoField control={form.control} name="inclusionOfNonNotifiedVarietiesForSale.seedTestingLaboratories" />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Detailed R & D Facilities Document <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsDocsUpload
                    isPDFAllowed={true}
                    control={form.control}
                    name="inclusionOfNonNotifiedVarietiesForSale.detailedRDFacilitiesDoc"
                    label="detailedRDFacilitiesDoc"
                    onFileUpload={handleFileUploadWrapper}
                    onRemove={handleRemoveWrapper}
                    subLabel="Upload Detailed R & D facilities Document"
                />
                {/* <SeedsBreederDetails
                    namePrefix="inclusionOfNonNotifiedVarietiesForSale.breederDetails"
                    form={form}
                    applicationData={amendmentApplication}
                /> */}
            </div>

            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                List of the Required Documents <span className="text-olms-secondary-red">*</span>
            </Text>
            <Text className="text-xs text-black font-semibold mt-1 mb-4">Inclusion Of Non-Notified Varieties For Sale</Text>
            <div className="grid gap-x-20 gap-y-6 mt-5">
                {requiredDocsFields.map((field) => (
                    <OlmsFileUpload
                        key={field}
                        control={control}
                        name={`inclusionOfNonNotifiedVarietiesForSale.nonNotifiedRequiredDocuments.${field}`}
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
