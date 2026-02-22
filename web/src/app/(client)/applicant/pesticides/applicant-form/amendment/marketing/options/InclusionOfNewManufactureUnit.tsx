import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import PesticidesSelection from './PesticidesDetails';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { Text } from '@/components/ui/typography';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import {
    InclusionOfNewManufactureUnit,
    InclusionOfProductsDocs,
} from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionOfProducts';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { MarketingChemistQualification } from '../../../marketing/own-products-ap/MarketingChemistQualification';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import { MarketingManufacturingUnitDetails } from '../../../marketing/pesticides-marketing-step-forms/MarketingManufacturingUnitDetails';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { SubCategory } from '@/sharedutilities/enum/type';
import { CoMarketingDocList } from '@/sharedinterfaces/checkList/pestcides/marketing/coMarketingList';
import { CoMarketingRequiredDocs, OwnOtherMarketingRequiredDocs, PesticidesCoMarketingRequiredDocs } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingRequiredDocs';

export function InclusionOfManufactureUnitForm({
    form,
    amendmentApplication,
    subCategory,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: PesticidesMarketingApplication;
    subCategory: SubCategory;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') || '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const [showModal, setShowModal] = useState(false);
    const [isOWnComarketing, setIsCoMarketing] = useState(false)
    const {
        control,
        formState: { errors },
        setValue,
        watch,
    } = form;

    // Define the marketing options based on subCategory
    const getMarketingOptions = (subCategory: SubCategory) => {
        const options = [];

        if (subCategory === 'OWN_PRODUCTS_WITH_IN_AP') {
            options.push({ value: 'own-unit-ap', label: 'Own unit within the AP' });
        }
        if (subCategory === 'OWN_PRODUCTS_OTHER_THAN_AP') {
            options.push({ value: 'own-unit-other', label: 'Own unit in other than AP' });
        }
        if (subCategory === 'OWN_PRODUCTS_AND_CO_MARKETING') {
            options.push(
                { value: 'own-unit-ap(co-marketing)', label: 'Own unit within the AP' },
                { value: 'own-unit-other(co-marketing)', label: 'Own unit in other than AP' },
                { value: 'own-and-comarketing(co-marketing)', label: 'Co-Marketing (Other units)' }
            );
        }
        if (subCategory === 'OWN_PRODUCTS_MARKETING_BY_OTHERS') {
            options.push(
                { value: 'own-unit-ap(other-marketing)', label: 'Own unit within the AP' },
                { value: 'own-unit-other(other-marketing)', label: 'Own unit in other than AP' },
                { value: 'own-and-comarketing(other-marketing)', label: 'Co-Marketing (Other units)' }
            );
        }

        return options;
    };

    // Inside the component
    const marketingOptions = getMarketingOptions(subCategory);
    console.log(marketingOptions, "marketingOptions")
    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): PesticidesCoMarketingRequiredDocs => ({
            ownCoMarketingDocs: {
                requestLetter: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.requestLetter || [],
                formIII: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.formIII || [],
                affidavit: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.affidavit || [],
                undertakingDocs: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.undertakingDocs || [],
                resolutionCopy: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.resolutionCopy || [],
                responsiblePersonDocs: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.responsiblePersonDocs || [],
                authorizedPersonDocs: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.authorizedPersonDocs || [],
                nonOffenceCertificate: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.nonOffenceCertificate || [],
                qualityPerformanceCertificate: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.qualityPerformanceCertificate || [],
                cibrcDocs: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.cibrcDocs || [],
                leaflets: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.leaflets || [],
                addressOfOffice: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.addressOfOffice || [],
                declaration: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.declaration || [],
                districtLicense: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.districtLicense || [],
                specimenSignature: data?.inclusionOfNewManufactureUnit?.requiredDocs?.ownCoMarketingDocs?.specimenSignature || [],
            },
            coMarketingDocs: {
                coMarketingRequestLetter: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingRequestLetter || [],
                coMarketingformIII: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingformIII || [],
                coMarketingEndorsement: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingEndorsement || [],
                coMarketingAgreement: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingAgreement || [],
                coMarketingChemistAffidavit: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingChemistAffidavit || [],
                coMarketingUndertakingDocs: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingUndertakingDocs || [],
                coMarketingQualityCert: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingQualityCert || [],
                coMarketingCIBRCCert: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingCIBRCCert || [],
                coMarketingLeaflets: data?.inclusionOfNewManufactureUnit?.requiredDocs?.coMarketingDocs?.coMarketingLeaflets || [],
            },
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<PesticidesCoMarketingRequiredDocs>(() =>
        getInitialDocs(amendmentApplication.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.inclusionOfNewManufactureUnit?.requiredDocs;
        const proposedManufactureUnit =
            amendmentApplication?.amendmentData?.inclusionOfNewManufactureUnit?.proposedManufactureUnit || [];
        const proposedChemist =
            amendmentApplication?.amendmentData?.inclusionOfNewManufactureUnit?.proposedChemistQualification || [];
        const proposedManufactureCategory =
            amendmentApplication?.amendmentData?.inclusionOfNewManufactureUnit?.manufactureUnitCategory || '';

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication.amendmentData));
            setValue('inclusionOfNewManufactureUnit.proposedManufactureUnit', proposedManufactureUnit);
            setValue('inclusionOfNewManufactureUnit.proposedProducts', proposedManufactureUnit);
            setValue('inclusionOfNewManufactureUnit.proposedChemistQualification', proposedChemist);
            setValue('inclusionOfNewManufactureUnit.manufactureUnitCategory', proposedManufactureCategory);
            setValue('inclusionOfNewManufactureUnit.requiredDocs', requiredDocs || {});
            form.reset({
                ...form.getValues(),
                inclusionOfNewManufactureUnit: {
                    ...form.getValues('inclusionOfNewManufactureUnit'),
                    requiredDocs: requiredDocs || {},
                    proposedManufactureUnit,
                    proposedChemistQualification: proposedChemist,
                    manufactureUnitCategory: proposedManufactureCategory,
                },
            });
        }
    }, [amendmentApplication, getInitialDocs, setValue]);

    const manufactureUnitType = watch('inclusionOfNewManufactureUnit.manufactureUnitCategory')

    useEffect(() => {
        if (
            manufactureUnitType === 'own-and-comarketing(co-marketing)' ||
            manufactureUnitType === 'own-and-comarketing(other-marketing)'
        ) {
            setIsCoMarketing(true);
        } else {
            setIsCoMarketing(false);
        }
    }, [manufactureUnitType]);

    useEffect(() => {
        if (isOWnComarketing) {
            setValue(
                'inclusionOfNewManufactureUnit.requiredDocs.ownCoMarketingDocs',
                undefined
            );
        } else {
            setValue(
                'inclusionOfNewManufactureUnit.requiredDocs.coMarketingDocs',
                undefined
            );
        }
    }, [isOWnComarketing]);

    console.log('manufactur', manufactureUnitType)

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfNewManufactureUnit.requiredDocs',
    });

    const chemistQualificationWatch = watch('chemistQualification') || [];
    const chemistQualificationIndex = chemistQualificationWatch.length - 1;
    const chemistQualificationEntry = chemistQualificationWatch[chemistQualificationIndex] || {};
    const ischemistQualificationEntryValid =
        chemistQualificationEntry.name?.trim() &&
        chemistQualificationEntry.fatherName?.trim() &&
        chemistQualificationEntry.designation?.trim() &&
        chemistQualificationEntry.qualification?.trim() &&
        chemistQualificationEntry.experience?.trim() &&
        chemistQualificationEntry.aadhaar?.trim() &&
        chemistQualificationEntry.mobileNumber?.trim() &&
        chemistQualificationEntry.postalAddress?.trim();


    const setOwnCoMarketingDocs: React.Dispatch<React.SetStateAction<any>> = (value) => {
        setUploadDocuments((prev) => {
            const currentDocs = prev.ownCoMarketingDocs || {};
            const newDocs = typeof value === 'function' ? value(currentDocs) : value;
            return { ...prev, ownCoMarketingDocs: newDocs };
        });
    };

    const setCoMarketingDocs: React.Dispatch<React.SetStateAction<any>> = (value) => {
        setUploadDocuments((prev) => {
            const currentDocs = prev.coMarketingDocs || {};
            const newDocs = typeof value === 'function' ? value(currentDocs) : value;
            return { ...prev, coMarketingDocs: newDocs };
        });
    };

    const ownCoMarketingDocHandlers = createDocumentHandlers<any>({
        form,
        setUploadDocuments: setOwnCoMarketingDocs,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfNewManufactureUnit.requiredDocs.ownCoMarketingDocs',
    });

    const coMarketingDocHandlers = createDocumentHandlers<any>({
        form,
        setUploadDocuments: setCoMarketingDocs,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfNewManufactureUnit.requiredDocs.coMarketingDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6 my-5">
                <div className="mb-4">
                    <OlmsDropdownField
                        control={form.control}
                        name="inclusionOfNewManufactureUnit.manufactureUnitCategory"
                        label="Select Category"
                        items={marketingOptions}
                        placeholder="Select unit Category"
                    />
                </div>
                <MarketingManufacturingUnitDetails namePrefix="inclusionOfNewManufactureUnit.proposedManufactureUnit" />
            </div>

            <div className="border-2 border-[#C1C1C1] rounded-lg px-6 pt-8 pb-6 w-full mt-4">
                <PesticidesSelection
                    namePrefix="inclusionOfNewManufactureUnit.proposedManufactureUnit.pesticides"
                    excludeAgreementField={true}
                    form={form}
                />
            </div>

            <div>
                <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-4">
                    Details of Chemist/ Quality Control
                    <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-sm font-semibold text-olms-primary-black mt-4">
                    Qualification of the Chemist technical Personnel under Employment of the Applicant
                </Text>

                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                    <DynamicArrayInput
                        form={form}
                        name="inclusionOfNewManufactureUnit.proposedChemistQualification"
                        defaultValue={{
                            name: '',
                            fatherName: '',
                            designation: '',
                            qualification: '',
                            experience: '',
                            manufactureUnit: '',
                            aadhaar: '',
                            mobileNumber: '',
                            postalAddress: '',
                            qualificationDocs: {},
                        }}
                        addButton={<span className="text-white">+ Add chemist</span>}
                        // disable={!ischemistQualificationEntryValid}
                        title="Chemist"
                    >
                        {(index: number) => (
                            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
                                <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                                    Chemist {index + 1}
                                </Text>
                                <MarketingChemistQualification
                                    namePrefix={`inclusionOfNewManufactureUnit.proposedChemistQualification.${index}`}
                                    isManufactureUnit={false}
                                    form={form}
                                />
                            </div>
                        )}
                    </DynamicArrayInput>
                </div>
            </div>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {/* {requiredDocsFields.map((field) => (
                        <div key={field}>
                            <OlmsFileUpload
                                control={control}
                                name={`inclusionOfNewManufactureUnit.requiredDocs.${field}`}
                                label={field}
                                text={fieldToEnumMap[field]}
                                selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                                onFileUpload={(files) => handleFilesUpload(files, field)}
                                onRemove={(doc) =>
                                    handleFilesRemove(doc, field, amendmentApplication?.id || '', amendmentApplication)
                                }
                            />
                        </div>
                    ))} */}

                    {!isOWnComarketing && (
                        <>
                            <h2 className="text-xl font-bold mb-4">{CoMarketingDocList[0].title}</h2>
                            <p className="text-gray-600 mb-4">{CoMarketingDocList[0].description}</p>

                            <div className="grid gap-x-20 gap-y-6">
                                {CoMarketingDocList[0].items?.map(({ key, text }) => (
                                    <OlmsFileUpload
                                        key={key}
                                        control={form.control}
                                        name={`inclusionOfNewManufactureUnit.requiredDocs.ownCoMarketingDocs.${key}`}
                                        label={key}
                                        text={text}
                                        onFileUpload={(files) =>
                                            //   handleFilesUpload(files, `ownCoMarketingDocs.${key}` as keyof OwnCoMarketingRequiredDocs )
                                            ownCoMarketingDocHandlers.handleFilesUpload(files, key as keyof OwnOtherMarketingRequiredDocs)
                                        }
                                        selectedFiles={
                                            uploadDocuments.ownCoMarketingDocs?.[key as keyof OwnOtherMarketingRequiredDocs]?.map((doc) => doc.name) || []
                                        }
                                        onRemove={(doc) =>
                                            //   handleFilesRemove(doc, `ownCoMarketingDocs.${key}` as keyof OwnCoMarketingRequiredDocs, id, applicationData)
                                            ownCoMarketingDocHandlers.handleFilesRemove(doc, key as keyof OwnOtherMarketingRequiredDocs, amendmentApplication?.id || '', amendmentApplication)
                                        }
                                    />
                                ))}
                            </div>

                        </>
                    )}
                    {isOWnComarketing && (
                        <div className="mt-8">
                            <h2 className="text-xl font-bold mb-4">{CoMarketingDocList[1].title}</h2>
                            <p className="text-gray-600 mb-4">{CoMarketingDocList[1].description}</p>
                            <div className="grid gap-x-20 gap-y-6">
                                {CoMarketingDocList[1].items?.map(({ key, text }) => (
                                    <OlmsFileUpload
                                        key={key}
                                        control={form.control}
                                        name={`inclusionOfNewManufactureUnit.requiredDocs.coMarketingDocs.${key}`}
                                        label={key}
                                        text={text}
                                        onFileUpload={(files) =>
                                            coMarketingDocHandlers.handleFilesUpload(files, key as keyof CoMarketingRequiredDocs)

                                            // handleFilesUpload(files, `coMarketingDocs.${key}` as keyof CoMarketingRequiredDocs)
                                        }
                                        selectedFiles={
                                            uploadDocuments.coMarketingDocs?.[key as keyof CoMarketingRequiredDocs]?.map((doc) => doc.name) || []
                                        }
                                        onRemove={(doc) =>
                                            coMarketingDocHandlers.handleFilesRemove(doc, key as keyof CoMarketingRequiredDocs, amendmentApplication?.id || '', amendmentApplication)

                                            // handleFilesRemove(doc, `coMarketingDocs.${key}` as keyof CoMarketingRequiredDocs, id, applicationData)
                                        }
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
