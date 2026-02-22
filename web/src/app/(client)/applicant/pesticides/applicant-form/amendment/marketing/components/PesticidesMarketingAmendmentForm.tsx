import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { PesticidesMarketingAmendmentTypes } from '@/components/utils/dropdown-options';
import { PesticidesMarketingAmendments } from '@/sharedutilities/enum/amendments';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import {
    InclusionOfAuthorizedPerson,
    InclusionOfPersonResponsibleDayToDay,
    InclusionOfPersonResponsibleForQualityControl,
} from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { DeletionOfInsecticide } from '@/sharedinterfaces/pesticides/amendment/marketing/deletionOfProducts';
import {
    DeletionOfDistributorsPrincipalCertificate,
    InclusionOfDistributorsPrincipalCertificate,
} from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfDistributorsPrincipalCertificate';
import {
    DeletionOfMarketerPesticides,
    DeletionOfMarketers,
    InclusionOfMarketerPesticides,
    InclusionOfMarketers,
} from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer';
import {
    DeletionOfSalePoint,
    InclusionOfSalePoint,
} from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfStoragePoint';
import { changeOfFirmNameOrPremisesSchema } from '@/sharedvalidation/pesticidesManufacturingAmendmentSchema';
import {
    InclusionOfInsecticides,
    InclusionOfNewManufactureUnit,
} from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionOfProducts';
import { InclusionOfPersonResponsibleForDayToDayForm } from '../options/InclusionOfPersonResponsibleForDayToDayForm';
import {
    deletionOfDistributorsPrincipalCertificateSchema,
    deletionOfInsecticidesSchema,
    deletionOfMarketerPesticidesSchema,
    deletionOfSalePointSchema,
    inclusionOfAuthorizedPersonSchema,
    inclusionOfDistributorsPrincipalCertificateSchema,
    inclusionOfInsecticideCO_OTHERS,
    inclusionOfInsecticideSchema,
    inclusionOfMarketerPesticidesSchema,
    inclusionOfPersonResponsibleDayToDaySchema,
    inclusionOfPersonResponsibleForQualityControlSchema,
    inclusionOfSalePointSchema,
    changeOfFirmNamesSchema,
    inclusionOfMarketerSchema,
    deletionOfMarketersSchema,
    inclusionOfNewManufactureunitSchema,
} from '@/sharedvalidation/PesticidesMarketingAmendmentSchema';
import { InclusionOfPersonResponsibleForQualityControlForm } from '../options/InclusionOfPersonResponsibleForQualityControlForm';
import { InclusionAuthorizedSignatoryPrincipalCertificateForm } from '../options/InclusionAuthorizedSignatoryPrincipalCertificateForm';
import { InclusionOfSaleStockPointForm } from '../options/InclusionOfSaleStockPointForm';
import DeletionOfSaleStockPointForm from '../options/DeletionOfSaleStockPointForm';
import { InclusionOfInsecticideForm } from '../options/InclusionOfInsecticidesForm';
import { SubCategory } from '@/sharedutilities/enum/type';
import { DeletionOfInsecticidesOthers } from '../options/DeletionOfInsecticideOther';
import { DeletionOfInsecticidesForm } from '../options/DeletionOfInsecticidesForm';
import { DeletionOfMarketerPesticidesForm } from '../options/DeletionOfMarketerPesticidesForm';
import { InclusionOfMarketerPesticidesForm } from '../options/InclusionOfMarketerPesticidesForm';
import { DeletionOfUnitMarketers } from '../options/DeletionOfMarketers';
import { InclusionOfUnitMarketers } from '../options/InclusionOfMarketers';
import { InclusionOfInsecticideFormByOther } from '../options/InclusionOfInsecticideFormByOther';
import { InclusionOfInsecticideFormCO } from '../options/InclusionOfInsecticidesCO';
import { DeletionOfDistributorsPrincipalCertificateForm } from '../options/DeletionOfDistributorsInThePrincipalCertificateForm';
import { InclusionOfDistributorsPrincipalCertificateForm } from '../options/InclusionOfDistributorsInThePrincipalCertificate';
import { InclusionOfInsecticideFormCO_OTHERS } from '../options/InclusionOfInsecticidesFormOTHERS';
import { DeletionOfInsecticidesByOthers } from '../options/DeletionOfInsecticideByOthers';
import { DeletionOfInsecticidesCo } from '../options/DeletionOfInsecticideCo';
import { Schema } from 'zod';
import { FormButtons } from '@/app/(client)/applicant/pesticides/applicant-form/amendment/FormButtons';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { ChangeOfFirmName } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionOfProducts';
import { ChangeOfFirmNameForm } from '../options/ChangeOfFirmNameForm';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useSession } from 'next-auth/react';
import { InclusionOfManufactureUnitForm } from '../options/InclusionOfNewManufactureUnit';

// Type for amendment configuration
type AmendmentConfig = {
    schema: Schema;
    component: (subCategory?: SubCategory) => any;
};

// Props interface for the main component
interface PesticidesMarketingAmendmentFormProps {
    onNext: (data: Partial<MarketingAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: PesticidesMarketingApplication;
    subCategory?: SubCategory;
    isFromSelectedAmendment?: boolean;
}

const getSubCategoryName = (subCategory?: SubCategory): string => {
    switch (subCategory) {
        case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
            return 'own products and co marketing';
        case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
            return 'Own Products and Other Marketers';
        case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
            return 'own products other than AP';
        case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
            return 'own Products within AP';
        default:
            return '';
    }
};

export default function PesticidesMarketingAmendmentForm({
    onNext,
    amendmentApplication,
    subCategory,
    isFromSelectedAmendment = false,
}: PesticidesMarketingAmendmentFormProps) {
    const selectedAmendment = useRef<string | null>(amendmentApplication?.amendmentData?.firmType);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [forceRender, setForceRender] = useState(0);
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const router = useRouter();

    // Update selectedAmendment ref when amendmentApplication changes
    useEffect(() => {
        if (amendmentApplication?.amendmentData?.firmType) {
            selectedAmendment.current = amendmentApplication.amendmentData.firmType;
            console.log('Updated selectedAmendment.current to:', selectedAmendment.current);
            // Force re-render to show the associated form component
            setForceRender((prev) => prev + 1);
        }
    }, [amendmentApplication?.amendmentData?.firmType]);

    const getInclusionOfPesticideKey = useCallback((subCategory?: SubCategory) => {
        switch (subCategory) {
            case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
                return InclusionOfInsecticideForm;
            case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
                return InclusionOfInsecticideFormCO_OTHERS;
            case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
                return InclusionOfInsecticideFormCO;
            case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
                return InclusionOfInsecticideFormByOther;
            default:
                return InclusionOfInsecticideForm;
        }
    }, []);

    const getDeletionOfPesticideKey = useCallback((subCategory?: SubCategory) => {
        switch (subCategory) {
            case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
                return DeletionOfInsecticidesForm;
            case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
                return DeletionOfInsecticidesOthers;
            case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
                return DeletionOfInsecticidesCo;
            case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
                return DeletionOfInsecticidesByOthers;
            default:
                return DeletionOfInsecticidesForm;
        }
    }, []);

    const amendmentConfigs = useMemo(
        (): Record<string, AmendmentConfig> => ({
            [PesticidesMarketingAmendments.INCLUSION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE]: {
                schema:
                    subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS ||
                    subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING
                        ? inclusionOfInsecticideCO_OTHERS
                        : inclusionOfInsecticideSchema,
                component: getInclusionOfPesticideKey,
            },
            [PesticidesMarketingAmendments.DELETION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE]: {
                schema: deletionOfInsecticidesSchema,
                component: getDeletionOfPesticideKey,
            },

            [PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION]: {
                schema: inclusionOfPersonResponsibleDayToDaySchema,
                component: () => InclusionOfPersonResponsibleForDayToDayForm,
            },
            // [PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION]: {
            //     schema: deletionOfPersonResponsibleDayToDaySchema,
            //     component: () => DeletionOfPersonResponsibleDayToDayForm,
            // },

            [PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL]: {
                schema: inclusionOfPersonResponsibleForQualityControlSchema,
                component: () => InclusionOfPersonResponsibleForQualityControlForm,
            },
            // [PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL]: {
            //     schema: deletionOfPersonResponsibleForQualityControlSchema,
            //     component: () => DeletionOfPersonResponsibleForQualityControlForm,
            // },

            [PesticidesMarketingAmendments.INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE]: {
                schema: inclusionOfAuthorizedPersonSchema,
                component: () => InclusionAuthorizedSignatoryPrincipalCertificateForm,
            },

            // [PesticidesMarketingAmendments.DELETION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE]: {
            //     schema: deletionOfAuthorizedPersonSchema,
            //     component: () => DeletionAuthorizedSignatoryPrincipalCertificateForm,
            // },

            [PesticidesMarketingAmendments.INCLUSION_OF_SALE_STOCK_POINT]: {
                schema: inclusionOfSalePointSchema,
                component: () => InclusionOfSaleStockPointForm,
            },
            [PesticidesMarketingAmendments.DELETION_OF_SALE_STOCK_POINT]: {
                schema: deletionOfSalePointSchema,
                component: () => DeletionOfSaleStockPointForm,
            },

            [PesticidesMarketingAmendments.INCLUSION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE]: {
                schema: inclusionOfDistributorsPrincipalCertificateSchema,
                component: () => InclusionOfDistributorsPrincipalCertificateForm,
            },
            [PesticidesMarketingAmendments.DELETION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE]: {
                schema: deletionOfDistributorsPrincipalCertificateSchema,
                component: () => DeletionOfDistributorsPrincipalCertificateForm,
            },

            [PesticidesMarketingAmendments.INCLUSION_OF_MARKETER_PESTICIDES]: {
                schema: inclusionOfMarketerPesticidesSchema,
                component: () => InclusionOfMarketerPesticidesForm,
            },
            [PesticidesMarketingAmendments.DELETION_OF_MARKETER_PESTICIDES]: {
                schema: deletionOfMarketerPesticidesSchema,
                component: () => DeletionOfMarketerPesticidesForm,
            },
            [PesticidesMarketingAmendments.INCLUSION_OF_MARKETERS]: {
                schema: inclusionOfMarketerSchema,
                component: (subCategory?: SubCategory) => InclusionOfUnitMarketers,
            },
            [PesticidesMarketingAmendments.DELETION_OF_MARKETERS]: {
                schema: deletionOfMarketersSchema,
                component: () => DeletionOfUnitMarketers,
            },
            [PesticidesMarketingAmendments.CHANGE_OF_FIRM_NAME]: {
                schema: changeOfFirmNamesSchema,
                component: (subCategory?: SubCategory) => ChangeOfFirmNameForm,
            },
            [PesticidesMarketingAmendments.INCLUSION_OF_NEW_MANUFACTURING_UNIT]: {
                schema: inclusionOfNewManufactureunitSchema,
                component: (subCategory?: SubCategory) => InclusionOfManufactureUnitForm,
            },
            default: {
                schema: changeOfFirmNameOrPremisesSchema,
                component: () => null,
            },
        }),
        [subCategory, getInclusionOfPesticideKey, getDeletionOfPesticideKey]
    );

    const activeConfig: AmendmentConfig = useMemo(() => {
        if (!selectedAmendment.current) return amendmentConfigs.default;
        return amendmentConfigs[selectedAmendment.current as keyof typeof amendmentConfigs] || amendmentConfigs.default;
    }, [selectedAmendment.current, amendmentConfigs, forceRender]);

    const form = useForm({
        mode: 'all',
        resolver: zodResolver(activeConfig.schema),
    });

    const { handleSubmit, reset, setValue } = form;

    const onSubmit = (data: Partial<MarketingAmendmentType>) => {
        const firmType = data.firmType || selectedAmendment.current;
        const completeData = {
            firmType: firmType || '',
            inclusionOfInsecticideInPC: amendmentApplication?.amendmentData
                ?.inclusionOfInsecticideInPC as InclusionOfInsecticides,
            deletionOfInsecticideInPC: amendmentApplication?.amendmentData?.deletionOfInsecticideInPC as DeletionOfInsecticide,
            inclusionOfPersonResponsibleDayToDay: amendmentApplication?.amendmentData
                ?.inclusionOfPersonResponsibleDayToDay as InclusionOfPersonResponsibleDayToDay,
            inclusionOfPersonResponsibleForQualityControl: amendmentApplication?.amendmentData
                ?.inclusionOfPersonResponsibleForQualityControl as InclusionOfPersonResponsibleForQualityControl,
            inclusionOfAuthorizedPerson: amendmentApplication?.amendmentData
                ?.inclusionOfAuthorizedPerson as InclusionOfAuthorizedPerson,
            // deletionOfPersonResponsibleForQualityControl: amendmentApplication?.amendmentData
            //     ?.deletionOfPersonResponsibleForQualityControl as DeletionOfPersonResponsibleForQualityControl,

            // deletionOfPersonResponsibleDayToDay: amendmentApplication?.amendmentData
            //     ?.deletionOfPersonResponsibleDayToDay as DeletionOfPersonResponsibleDayToDay,
            // deletionOfAuthorizedPerson: amendmentApplication?.amendmentData
            //     ?.deletionOfAuthorizedPerson as DeletionOfAuthorizedPerson,
            inclusionOfSalePoint: amendmentApplication?.amendmentData?.inclusionOfSalePoint as InclusionOfSalePoint,
            deletionOfSalePoint: amendmentApplication?.amendmentData?.deletionOfSalePoint as DeletionOfSalePoint,
            inclusionOfDistributorsPrincipalCertificate: amendmentApplication?.amendmentData
                ?.inclusionOfDistributorsPrincipalCertificate as InclusionOfDistributorsPrincipalCertificate,
            deletionOfDistributorsPrincipalCertificate: amendmentApplication?.amendmentData
                ?.deletionOfDistributorsPrincipalCertificate as DeletionOfDistributorsPrincipalCertificate,
            inclusionOfMarketerPesticides: amendmentApplication?.amendmentData
                ?.inclusionOfMarketerPesticides as InclusionOfMarketerPesticides,
            deletionOfMarketerPesticides: amendmentApplication?.amendmentData
                ?.deletionOfMarketerPesticides as DeletionOfMarketerPesticides,
            inclusionOfMarketers: amendmentApplication?.amendmentData
                ?.inclusionOfMarketerPesticides as unknown as InclusionOfMarketers,
            deletionOfMarketers: amendmentApplication?.amendmentData
                ?.deletionOfMarketerPesticides as unknown as DeletionOfMarketers,
            changeOfFirmName: amendmentApplication?.amendmentData?.changeOfFirmName as ChangeOfFirmName,
            inclusionOfNewManufactureUnit: amendmentApplication?.amendmentData
                ?.inclusionOfNewManufactureUnit as InclusionOfNewManufactureUnit,
            challanDetails: {},
        };

        switch (firmType) {
            case PesticidesMarketingAmendments.INCLUSION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE:
                completeData.inclusionOfInsecticideInPC = data.inclusionOfInsecticideInPC || ({} as InclusionOfInsecticides);
                break;
            case PesticidesMarketingAmendments.DELETION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE:
                completeData.deletionOfInsecticideInPC = data.deletionOfInsecticideInPC || ({} as DeletionOfInsecticide);
                break;
            case PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION:
                completeData.inclusionOfPersonResponsibleDayToDay =
                    data.inclusionOfPersonResponsibleDayToDay || ({} as InclusionOfPersonResponsibleDayToDay);
                completeData.inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.map((x) => {
                    if (x.aadharNumber) {
                        x.aadharNumber = encryptAadhaar(x.aadharNumber);
                    }
                });
                break;
            case PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL:
                completeData.inclusionOfPersonResponsibleForQualityControl =
                    data.inclusionOfPersonResponsibleForQualityControl || ({} as InclusionOfPersonResponsibleForQualityControl);
                completeData.inclusionOfPersonResponsibleForQualityControl.proposedPerson.map((x) => {
                    if (x.aadhaar) {
                        x.aadhaar = encryptAadhaar(x.aadhaar);
                    }
                });
                break;
            case PesticidesMarketingAmendments.INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE: {
                completeData.inclusionOfAuthorizedPerson =
                    data.inclusionOfAuthorizedPerson || ({} as InclusionOfAuthorizedPerson);
                completeData.inclusionOfAuthorizedPerson.proposedPerson.map((x) => {
                    if (x.aadharNumber) {
                        x.aadharNumber = encryptAadhaar(x.aadharNumber);
                    }
                });
                break;
            }
            // case PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION:
            //     completeData.deletionOfPersonResponsibleDayToDay =
            //         data.deletionOfPersonResponsibleDayToDay || ({} as DeletionOfPersonResponsibleDayToDay);
            //     break;
            // case PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL:
            //     completeData.deletionOfPersonResponsibleForQualityControl =
            //         data.deletionOfPersonResponsibleForQualityControl || ({} as DeletionOfPersonResponsibleForQualityControl);
            //     break;
            // case PesticidesMarketingAmendments.DELETION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE:
            //     completeData.deletionOfAuthorizedPerson = data.deletionOfAuthorizedPerson || ({} as DeletionOfAuthorizedPerson);
            case PesticidesMarketingAmendments.INCLUSION_OF_SALE_STOCK_POINT:
                completeData.inclusionOfSalePoint = data.inclusionOfSalePoint || ({} as InclusionOfSalePoint);
                break;
            case PesticidesMarketingAmendments.DELETION_OF_SALE_STOCK_POINT:
                completeData.deletionOfSalePoint = data.deletionOfSalePoint || ({} as DeletionOfSalePoint);
                break;
            case PesticidesMarketingAmendments.INCLUSION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE:
                completeData.inclusionOfDistributorsPrincipalCertificate =
                    data.inclusionOfDistributorsPrincipalCertificate || ({} as InclusionOfDistributorsPrincipalCertificate);
                break;
            case PesticidesMarketingAmendments.DELETION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE:
                completeData.deletionOfDistributorsPrincipalCertificate =
                    data.deletionOfDistributorsPrincipalCertificate || ({} as DeletionOfDistributorsPrincipalCertificate);
                break;
            case PesticidesMarketingAmendments.INCLUSION_OF_MARKETER_PESTICIDES:
                completeData.inclusionOfMarketerPesticides =
                    data.inclusionOfMarketerPesticides || ({} as InclusionOfMarketerPesticides);
                break;
            case PesticidesMarketingAmendments.DELETION_OF_MARKETER_PESTICIDES:
                completeData.deletionOfMarketerPesticides =
                    data.deletionOfMarketerPesticides || ({} as DeletionOfMarketerPesticides);
                break;
            case PesticidesMarketingAmendments.INCLUSION_OF_MARKETERS:
                completeData.inclusionOfMarketers = data.inclusionOfMarketers || ({} as InclusionOfMarketers);
                break;
            case PesticidesMarketingAmendments.DELETION_OF_MARKETERS:
                completeData.deletionOfMarketers = data.deletionOfMarketers || ({} as DeletionOfMarketers);
                break;
            case PesticidesMarketingAmendments.CHANGE_OF_FIRM_NAME:
                completeData.changeOfFirmName = data.changeOfFirmName || ({} as ChangeOfFirmName);
                break;
            case PesticidesMarketingAmendments.INCLUSION_OF_NEW_MANUFACTURING_UNIT:
                completeData.inclusionOfNewManufactureUnit =
                    data.inclusionOfNewManufactureUnit || ({} as InclusionOfNewManufactureUnit);
                break;

            default:
                break;
        }
        onNext(completeData as unknown as MarketingAmendmentType);
        if (completeData) {
            setIsModalOpen(true);
        }
    };

    const handleDropdownChange = (e: { target: { value: string } }) => {
        const value = e.target.value;
        setValue('firmType', value);
        if (value && amendmentConfigs[value as keyof typeof amendmentConfigs]) {
            selectedAmendment.current = value;
            reset({ firmType: value });
        }
    };

    const renderSelectedFormComponent = () => {
        if (!selectedAmendment.current) {
            console.log('No selectedAmendment.current, returning null');
            return null;
        }
        const Component = activeConfig.component(subCategory as SubCategory);
        return <Component amendmentApplication={amendmentApplication} form={form} subCategory={subCategory} />;
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            reset({
                firmType: amendmentApplication?.amendmentData?.firmType,
                inclusionOfInsecticideInPC: amendmentApplication?.amendmentData
                    ?.inclusionOfInsecticideInPC as InclusionOfInsecticides,
                deletionOfInsecticideInPC: amendmentApplication?.amendmentData
                    ?.deletionOfInsecticideInPC as DeletionOfInsecticide,
                inclusionOfPersonResponsibleDayToDay: amendmentApplication?.amendmentData
                    ?.inclusionOfPersonResponsibleDayToDay as InclusionOfPersonResponsibleDayToDay,
                inclusionOfPersonResponsibleForQualityControl: amendmentApplication?.amendmentData
                    ?.inclusionOfPersonResponsibleForQualityControl as InclusionOfPersonResponsibleForQualityControl,
                inclusionOfAuthorizedPerson: amendmentApplication?.amendmentData
                    ?.inclusionOfAuthorizedPerson as InclusionOfAuthorizedPerson,
                // deletionOfPersonResponsibleForQualityControl: amendmentApplication?.amendmentData
                //     ?.deletionOfPersonResponsibleForQualityControl as DeletionOfPersonResponsibleForQualityControl,

                // deletionOfPersonResponsibleDayToDay: amendmentApplication?.amendmentData
                //     ?.deletionOfPersonResponsibleDayToDay as DeletionOfPersonResponsibleDayToDay,
                // deletionOfAuthorizedPerson: amendmentApplication?.amendmentData
                //     ?.deletionOfAuthorizedPerson as DeletionOfAuthorizedPerson,
                inclusionOfSalePoint: amendmentApplication?.amendmentData?.inclusionOfSalePoint as InclusionOfSalePoint,
                deletionOfSalePoint: amendmentApplication?.amendmentData?.deletionOfSalePoint as DeletionOfSalePoint,
                inclusionOfDistributorsPrincipalCertificate: amendmentApplication?.amendmentData
                    ?.inclusionOfDistributorsPrincipalCertificate as InclusionOfDistributorsPrincipalCertificate,
                deletionOfDistributorsPrincipalCertificate: amendmentApplication?.amendmentData
                    ?.deletionOfDistributorsPrincipalCertificate as DeletionOfDistributorsPrincipalCertificate,
                inclusionOfMarketerPesticides: amendmentApplication?.amendmentData
                    ?.inclusionOfMarketerPesticides as InclusionOfMarketerPesticides,
                deletionOfMarketerPesticides: amendmentApplication?.amendmentData
                    ?.deletionOfMarketerPesticides as DeletionOfMarketerPesticides,
                inclusionOfMarketers: amendmentApplication?.amendmentData?.inclusionOfMarketers as InclusionOfMarketers,
                deletionOfMarketers: amendmentApplication?.amendmentData?.deletionOfMarketers as DeletionOfMarketers,
                changeOfFirmName: amendmentApplication?.amendmentData?.changeOfFirmName as unknown as ChangeOfFirmName,
                inclusionOfNewManufactureUnit: amendmentApplication?.amendmentData
                    ?.inclusionOfNewManufactureUnit as InclusionOfNewManufactureUnit,
            });
        }
    }, [amendmentApplication?.amendmentData, reset]);

    const subCategoryName = useMemo(() => getSubCategoryName(subCategory), [subCategory]);
    const onError = (error: unknown) => {
        console.log('Form error', error);
    };
    return (
        <div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div className="container my-10">
                        <div className="mb-4">
                            <div className="flex items-center gap-3 mb-2">
                                <button
                                    type="button"
                                    onClick={() => router.push('/applicant/my-licence')}
                                    className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 transition-colors duration-200"
                                    title="Back to My License"
                                >
                                    <ArrowLeft className="w-5 h-5 text-[#0B5F72]" />
                                </button>
                                <Text className="text-left text-[#0B5F72] text-2xl font-bold">
                                    Pesticide marketing amendment form for {subCategoryName}
                                </Text>
                            </div>
                            {selectedAmendment.current && (
                                <Text className="text-left text-[#4BBA5C] text-sm font-medium mt-2">
                                    {isFromSelectedAmendment
                                        ? 'Amendment type pre-selected from existing draft'
                                        : 'Amendment type selected - dropdown disabled'}
                                </Text>
                            )}
                        </div>
                        <OlmsDropdownField
                            control={form.control}
                            name="firmType"
                            label="Amendment Type"
                            items={PesticidesMarketingAmendmentTypes}
                            placeholder="Choose Amendment"
                            onChange={handleDropdownChange}
                            disable={!!selectedAmendment.current}
                        />

                        {selectedAmendment.current && (
                            <div key={`${selectedAmendment.current}-${forceRender}`}>{renderSelectedFormComponent()}</div>
                        )}

                        <FormButtons selectedAmendment={selectedAmendment.current!} />
                    </div>
                </form>
            </FormProvider>
            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={amendmentApplication?.id}
                accessToken={accessToken}
                isAmendment={true}
                isPesticideAmendment={true}
            />
        </div>
    );
}
