
'use client';

import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { DatePickerViews } from '@/components/DatePicker';
import { amendmentPesticidesWithInAp } from '@/actions/pdf-forms/pesticides/amendments/with-in-AP/inclusionOfInsecticidesPreviewPdf';
import { SubCategory } from '@/sharedutilities/enum/type';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import PesticidesSelection from './PesticidesDetails';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';

interface InclusionOfProductsDocs {
    copyOfManufacturingLicenseFormIII: Document[];
    copyOfPreviousEndorsement: Document[];
    affidavitPersonResponsible: Document[];
    attestedCopyOfCIB: Document[];
    copiesOfLabels: Document[];
    monthlySales: Document[];
    nonOffense?: Document[];
    newSpecimen?: Document[];
    requestLetter?: Document[];
    comarketingEndorsement?: Document[];
    marketingAgreement?: Document[];
    mdUndertakingDocument: Document[],
    qualityPerformanceCertificate: Document[]
}

export function InclusionOfInsecticideFormCO({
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
    const [showModal, setShowModal] = useState(false);
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const formString = searchParams.get('form') || ''
    const [licenseNo, setLicenseNo] = useState<string>('');
    const {
        control,
        formState: { errors },
        setValue,
        watch
    } = form;

const formData = amendmentApplication.formData as PesticideCoMarketingFormData;

// Only include non-empty groups
const manufacturedByTypes =
  Array.isArray(formData?.ownManufactureUnitDetails) && formData.ownManufactureUnitDetails.length > 0
    ? formData.ownManufactureUnitDetails.map((p) => ({ ...p, type: 'Own' }))
    : [];

const other =
  Array.isArray(formData?.otherManufactureUnitDetails) && formData.otherManufactureUnitDetails.length > 0
    ? formData.otherManufactureUnitDetails.map((p) => ({ ...p, type: 'Other' }))
    : [];

const coMarketing =
  Array.isArray(formData?.coMarketingManufactureUnitDetails) && formData.coMarketingManufactureUnitDetails.length > 0
    ? formData.coMarketingManufactureUnitDetails.map((p) => ({ ...p, type: 'Co Marketing' }))
    : [];

// Combine only non-empty arrays
const combined = [...manufacturedByTypes, ...other, ...coMarketing].filter((p) => !!p.firmName);

// Generate dropdown options only if data exists
const manufacturedByOptions: { label: string; value: string }[] =
  combined.length > 0
    ? combined.map((p) => ({
        label: `${p.firmName} - Lic no. ${p.licenseNo} - ${p.address} - (${p.type})`,
        value: `${p.firmName} - Lic no. ${p.licenseNo} - ${p.address} - (${p.type})`,
      }))
    : [];

// Assume the first proposed product for determining the type; adjust if multiple types are possible
const proposedProducts = watch('inclusionOfInsecticideInPC.proposedProducts') || [];
const index = proposedProducts.length > 0 ? 0 : -1;
const manufactureUnitType = index >= 0 ? watch(`inclusionOfInsecticideInPC.proposedProducts.${index}.manufacturedBy`) : '';
const splitType = manufactureUnitType ? manufactureUnitType.split("-")[2]?.trim().replace(/[()]/g, '') : '';


  type RequiredDocsFieldPaths = keyof InclusionOfProductsDocs;
const requiredDocsFields: RequiredDocsFieldPaths[] = useMemo(() => {
  // Common required documents
  const commonDocs: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'copyOfManufacturingLicenseFormIII',
    'affidavitPersonResponsible',
    'mdUndertakingDocument',
    'qualityPerformanceCertificate',
    'attestedCopyOfCIB',
    'copiesOfLabels',
    'nonOffense',
    'monthlySales',
    'copyOfPreviousEndorsement',
    'newSpecimen',
  ];

  // Add co-marketing–specific docs dynamically
  if (splitType === 'Co Marketing') {
    commonDocs.push('comarketingEndorsement', 'marketingAgreement');
  }

  return commonDocs;
}, [splitType]);
 


const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    copyOfManufacturingLicenseFormIII: 'Copy of manufacturing license in Form-III',
    copyOfPreviousEndorsement: 'Copy of previous Endorsement',
    affidavitPersonResponsible:
        'Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-',
    attestedCopyOfCIB: 'Attested copies of Registration Certificates issued by CIB &RC in full shape',
    copiesOfLabels: 'Copies of Labels & Leaflets',
    monthlySales: 'Monthly Sales and Stock particulars of previous years in prescribed formate',
    nonOffense: 'Non-offence/convention declaration',
    newSpecimen: 'New specimen Principal Certificate',
    requestLetter: 'Request letter',
    comarketingEndorsement: 'Marketing Endorsement (NOC) - Co Marketing',
    marketingAgreement: 'Marketing Agreement  - Co Marketing',
    mdUndertakingDocument : 'MD Undertaking Docs',
    qualityPerformanceCertificate: 'Quality Performance Certificate from last previous year.'
};


    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): InclusionOfProductsDocs => ({
            copyOfManufacturingLicenseFormIII:
                data?.inclusionOfInsecticideInPC?.requiredDocs?.copyOfManufacturingLicenseFormIII || [],
            copyOfPreviousEndorsement: data?.inclusionOfInsecticideInPC?.requiredDocs?.copyOfPreviousEndorsement || [],
            affidavitPersonResponsible: data?.inclusionOfInsecticideInPC?.requiredDocs?.affidavitPersonResponsible || [],
            attestedCopyOfCIB: data?.inclusionOfInsecticideInPC?.requiredDocs?.attestedCopyOfCIB || [],
            copiesOfLabels: data?.inclusionOfInsecticideInPC?.requiredDocs?.copiesOfLabels || [],
            monthlySales: data?.inclusionOfInsecticideInPC?.requiredDocs?.monthlySales || [],
            nonOffense: data?.inclusionOfInsecticideInPC?.requiredDocs?.nonOffense || [],
            newSpecimen: data?.inclusionOfInsecticideInPC?.requiredDocs?.newSpecimen || [],
            requestLetter: data?.inclusionOfInsecticideInPC?.requiredDocs?.requestLetter || [],
            comarketingEndorsement: data?.inclusionOfInsecticideInPC?.requiredDocs?.comarketingEndorsement || [],
            marketingAgreement: data?.inclusionOfInsecticideInPC?.requiredDocs?.marketingAgreement || [],
            mdUndertakingDocument: data?.inclusionOfInsecticideInPC?.requiredDocs?.mdUndertakingDocument || [],
            qualityPerformanceCertificate: data?.inclusionOfInsecticideInPC?.requiredDocs?.qualityPerformanceCertificate || []
        }),
        []
    );

           useEffect(() => {
            let licenseNo = '';
            try {
                const formData = JSON.parse(decodeURIComponent(formString)) as Form;
                licenseNo = formData.number || '';
            } catch (error) {
                console.error('Error parsing form parameter:', error);
            }
            setLicenseNo(licenseNo);
        }, [formString]);

    const [uploadDocuments, setUploadDocuments] = useState<InclusionOfProductsDocs>(() =>
        getInitialDocs(amendmentApplication.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.inclusionOfInsecticideInPC?.requiredDocs;
        const proposedProducts = amendmentApplication?.amendmentData?.inclusionOfInsecticideInPC?.proposedProducts || [];

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication.amendmentData));
            setValue('inclusionOfInsecticideInPC.proposedProducts', proposedProducts);
            setValue('inclusionOfInsecticideInPC.requiredDocs', requiredDocs || {});
            form.reset({
                ...form.getValues(),
                inclusionOfInsecticideInPC: {
                    ...form.getValues('inclusionOfInsecticideInPC'),
                    requiredDocs: requiredDocs || {},
                    proposedProducts,
                },
            });
        }
    }, [amendmentApplication, getInitialDocs, setValue]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfInsecticideInPC.requiredDocs',
    });

    const handlePreview = (label: string) => {
        setShowModal(true);
    };

    const generatePdfFunction = useCallback(
        (id: string, accessToken: string, subCategory: SubCategory) => {
            return amendmentPesticidesWithInAp(id, accessToken, subCategory);
        },
        [amendmentApplication.id, accessToken]
    );

    const memoizedGeneratePdf = useCallback(
        () => generatePdfFunction(amendmentApplication.id || '', accessToken, SubCategory.OWN_PRODUCTS_AND_CO_MARKETING),
        [generatePdfFunction]
    );

    return (
        <div className="mb-4 mt-4">
            {showModal && (
                <OlmsPreviewModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    generatePdfFunction={memoizedGeneratePdf}
                    fileName={'Declaration Document'}
                />
            )}
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Existing products details <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <div className="rounded-lg p-6 w-full mt-4 bg-[#F5F5F5]">
                <Text className="text-sm font-bold text-black">Endorsement No:</Text>
                <Text className="text-[14px] text-gray-700 mb-4">{licenseNo || 'NA'}</Text>
                <PreviewModal
                    label="List of existing insecticides"
                    onPreview={() => handlePreview('List of existing insecticides')}
                />
            </div>
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    Proposed Insecticide <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
                <DynamicArrayInput
                    form={form}
                    name="inclusionOfInsecticideInPC.proposedProducts"
                    defaultValue={{
                        manufacturedBy: '',
                        nameOfPesticide: '',
                        tradeName: '',
                        cibAndRcNo: '',
                    }}
                    addButton={<span className="text-white">+ Add Manufacture Unit</span>}
                    title="Proposed Manufacture Insecticide"
                >
                    {(index: number) => (
                        <div className="border-2 border-[#C1C1C1] rounded-lg px-6 pt-8 pb-6 w-full  mt-4">
                            <OlmsDropdownField
                                control={control}
                                name={`inclusionOfInsecticideInPC.proposedProducts.${index}.manufacturedBy`}
                                label="Manufacturing Unit"
                                placeholder="Select Manufacturing Unit"
                                items={manufacturedByOptions || []}
                            />
                            <PesticidesSelection
                                namePrefix={`inclusionOfInsecticideInPC.proposedProducts.${index}.pesticides`}
                                excludeAgreementField={true}
                                form={form}
                            />
                        </div>
                    )}
                </DynamicArrayInput>
            </div>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {requiredDocsFields.map((field) => (
                        <div key={field}>
                            <OlmsFileUpload
                                control={control}
                                name={`inclusionOfInsecticideInPC.requiredDocs.${field}`}
                                label={field}
                                text={fieldToEnumMap[field]}
                                selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                                onFileUpload={(files) => handleFilesUpload(files, field)}
                                onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
