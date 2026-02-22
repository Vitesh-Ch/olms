'use client';

import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { RequiredDocsForBothVarieties, StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { InclusionOfBothVarietiesDoc } from '@/sharedutilities/enum/amendments';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { NonNotifiedVarietiesDeveloped } from '../../state/non-notified/NonNotifiedVarietiesDeveloped';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { RDDetails } from '../../state/non-notified/RDDetails';
import { RandDPersonalFcilities } from '../../state/non-notified/RDPersonalFacilities';
import { RDGermplasmdetails } from '../../state/non-notified/RDGermplasmdetails';
import { RandDFarmDetails } from '../../state/both/RandDFarmDetails';
import { SeedsBreederDetails } from '../../state/both/SeedsBreederDetails';
import { SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { NotifiedKinds } from '../../state/notified/NotifiedKinds';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Upload } from '@/sharedinterfaces/document/document.interface';

type RequiredDocsFieldPaths = keyof RequiredDocsForBothVarieties;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'originalSeedLicense',
    'nonConvitionCertificate',
    'latestFormD',
    'purchaseBills',
    'farmerDetails',
    'marketplan',
    'otherDocs',
];

const fieldToLabelMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: InclusionOfBothVarietiesDoc.REQUEST_LETTER,
    originalSeedLicense: InclusionOfBothVarietiesDoc.ORIGINAL_SEED_LICENSE,
    nonConvitionCertificate: InclusionOfBothVarietiesDoc.SELF_CERTIFIED,
    latestFormD: InclusionOfBothVarietiesDoc.LATEST_FORM_D,
    purchaseBills: InclusionOfBothVarietiesDoc.PURCHASE_BILLS,
    otherDocs: InclusionOfBothVarietiesDoc.OTHER_DOCUMENTS,
    farmerDetails: InclusionOfBothVarietiesDoc.DETAILS_OF_FARMER,
    marketplan: InclusionOfBothVarietiesDoc.DISTRICT_WISE_MARKET_PLAN,
};

export default function InclusionOfBothVarieties({
    form,
    amendmentApplication,
}: {
    amendmentApplication: SeedsStateApplicationType;
    form: UseFormReturn<any>;
}) {
    const {
        control,
        formState: { errors },
    } = form;
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { clearErrors, setValue } = useFormContext();
    
    const getInitialDocs = useCallback(
        (data?: StateAmendmentType): RequiredDocsForBothVarieties => ({
            requestLetter: data?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.requestLetter || [],
            originalSeedLicense:
                data?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.originalSeedLicense || [],
            nonConvitionCertificate:
                data?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.nonConvitionCertificate || [],
            latestFormD: data?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.latestFormD || [],
            farmerDetails: data?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.farmerDetails || [],
            marketplan: data?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.marketplan || [],
            purchaseBills: data?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.purchaseBills || [],
            otherDocs: data?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.otherDocs || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForBothVarieties>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs =
            amendmentApplication?.amendmentData?.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth;
        const inclusionOfBothVarieties = amendmentApplication?.amendmentData?.inclusionOfBothNotifiedNonNotifiedVarieties;
        const formData = amendmentApplication?.formData || {};

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
        }
        form.reset({
            ...form.getValues(),
            inclusionOfBothNotifiedNonNotifiedVarieties: {
                ...form.getValues('inclusionOfBothNotifiedNonNotifiedVarieties'),
                notifiedKinds: inclusionOfBothVarieties?.notifiedKinds || [],
                nonNotifiedVarieties: inclusionOfBothVarieties?.nonNotifiedVarieties || [],
                rdPersonalDetails:
                    inclusionOfBothVarieties?.rdPersonalDetails ??
                    ('rdPersonalDetails' in formData ? formData.rdPersonalDetails : {}),
                rdPersonalFacilities:
                    inclusionOfBothVarieties?.rdPersonalFacilities ??
                    ('rdPersonalFacilities' in formData ? formData.rdPersonalFacilities : {}),
                rdGermplasmDetails:
                    inclusionOfBothVarieties?.rdGermplasmDetails ??
                    ('rdGermplasmDetails' in formData ? formData.rdGermplasmDetails : []),
                rAndDFarm: inclusionOfBothVarieties?.rAndDFarm ?? ('rAndDFarm' in formData ? formData.rAndDFarm : []),
                seedTestingLaboratories:
                    inclusionOfBothVarieties?.seedTestingLaboratories ??
                    ('seedTestingLaboratories' in formData ? formData.seedTestingLaboratories : undefined),
                detailedRDFacilitiesDoc:
                    inclusionOfBothVarieties?.detailedRDFacilitiesDoc ??
                    ('detailedRDFacilitiesDoc' in formData ? formData.detailedRDFacilitiesDoc : {}),
                breederDetails:
                    inclusionOfBothVarieties?.breederDetails ?? ('breederDetails' in formData ? formData.breederDetails : []),
                requiredDocumenetsForBoth: requiredDocs || getInitialDocs(amendmentApplication?.amendmentData),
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
        fieldPrefix: 'inclusionOfBothNotifiedNonNotifiedVarieties.requiredDocumenetsForBoth',
    });

    const handleFileUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'detailedRDFacilitiesDoc', id);
        if (uploadedDoc) {
            clearErrors('inclusionOfBothNotifiedNonNotifiedVarieties.detailedRDFacilitiesDoc');
            setValue('inclusionOfBothNotifiedNonNotifiedVarieties.detailedRDFacilitiesDoc', uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, 'inclusionOfBothNotifiedNonNotifiedVarieties.detailedRDFacilitiesDoc', docUrl, id);
        setValue('inclusionOfBothNotifiedNonNotifiedVarieties.detailedRDFacilitiesDoc', {} as Document);
    };

    return (
        <div className="mb-4 mt-4">
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                Details of Both Notified and Non-Notified Varieties to be handled{' '}
                <span className="text-olms-secondary-red">*</span>
            </Text>
            <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6 mt-2">
                <Text className="text-md text-left font-semibold text-black">Notified Kind</Text>
                <NotifiedKinds namePrefix="inclusionOfBothNotifiedNonNotifiedVarieties.notifiedKinds" form={form} />
            </div>
            <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                Non-notified varieties developed <span className="text-olms-secondary-red">*</span>
            </Text>
            <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                <NonNotifiedVarietiesDeveloped
                    namePrefix="inclusionOfBothNotifiedNonNotifiedVarieties.nonNotifiedVarieties"
                    form={form}
                    nonNotifiedVarieties={
                        amendmentApplication?.amendmentData?.inclusionOfBothNotifiedNonNotifiedVarieties?.nonNotifiedVarieties
                    }
                    applicationData={amendmentApplication}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Research and Development (R & D) Details <span className="text-olms-secondary-red">*</span>
                </Text>
                <RDDetails
                    form={form}
                    namePrefix="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails"
                    applicationData={amendmentApplication}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Research and Development (R & D) Facilities <span className="text-olms-secondary-red">*</span>
                </Text>
                <RandDPersonalFcilities
                    namePrefix="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalFacilities"
                    form={form}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Germplasm details <span className="text-olms-secondary-red">*</span>
                </Text>
                <RDGermplasmdetails namePrefix="inclusionOfBothNotifiedNonNotifiedVarieties.rdGermplasmDetails" form={form} />

                <RandDFarmDetails
                    form={form}
                    namePrefix="inclusionOfBothNotifiedNonNotifiedVarieties.rAndDFarm"
                    applicationData={amendmentApplication}
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Seed Testing Laboratories <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsYesOrNoField
                    control={form.control}
                    name="inclusionOfBothNotifiedNonNotifiedVarieties.seedTestingLaboratories"
                />
                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Detailed R & D Facilities Document <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsDocsUpload
                    isPDFAllowed={true}
                    control={form.control}
                    name="inclusionOfBothNotifiedNonNotifiedVarieties.detailedRDFacilitiesDoc"
                    label="detailedRDFacilitiesDoc"
                    onFileUpload={handleFileUploadWrapper}
                    onRemove={handleRemoveWrapper}
                    subLabel="Upload Detailed R & D facilities Document"
                />
                {/* <SeedsBreederDetails
                    namePrefix="inclusionOfBothNotifiedNonNotifiedVarieties.breederDetails"
                    form={form}
                    applicationData={amendmentApplication}
                /> */}
            </div>

            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                List of the Required Documents <span className="text-olms-secondary-red">*</span>
            </Text>
            <Text className="text-xs text-black font-semibold mt-1 mb-4">
                Inclusion of Both Notified and Non-Notified Varieties for Sale
            </Text>
            <div className="grid gap-x-20 gap-y-6 mt-5">
                {requiredDocsFields.map((field) => (
                    <OlmsFileUpload
                        key={field}
                        control={control}
                        name={`inclusionOfBothNotifiedNonNotifiedVarieties.requiredDocumenetsForBoth.${field}`}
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
