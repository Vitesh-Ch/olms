import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { Text } from '@/components/ui/typography';
import { InsecticideDropDown } from '@/components/utils/dropdown-options';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { InsecticideAmandment } from '@/sharedutilities/enum/amendments';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
    CancellationAndSurrenderOfLicenseSchema,
    ChangeOfInsecticideFirmNameSchema,
    changeOfOwnershipSchema,
    ChangeOfSalePointSchema,
    ChangeOfTechnicalPersonSchema,
    DeletionOfGodownSchema,
    DeletionOfSalePointSchema,
    extensionofRentalagreementSchema,
    GodDownSchema,
    inclusionOfTechnicalPersonSchema,
    ChangeOfgodownSchema,
} from '@/sharedvalidation/pesticidesManufacturingAmendmentSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { AdditionOfGodown } from './amendmentOptions/AdditionOfGodown';
import { CancellationAndSurrenderInsecticide } from './amendmentOptions/CancellationAndSurrenderOfLicense';
import { ChangeOfInsecticideFirmNameAndAddress } from './amendmentOptions/ChangeOfFirmName';
import { ChangeOfOwnershipInsecticide } from './amendmentOptions/ChangeOfOwnerShip';
import { ChangeOfSalePointInsecticide } from './amendmentOptions/ChangeOfSalePoint';
import { InsecticideDeletionOfGodown } from './amendmentOptions/DeletionOfGodown';
import { DeletionOfSalePointInsecticide } from './amendmentOptions/DeletionOfSalePoint';
import { ExtensionRentalAgreementInsecticide } from './amendmentOptions/RentalAgreement';
import { ChangeOfGodown } from './amendmentOptions/ChangeOfGodown'
import {
    InsecticideChangeOfResponsiblePerson,
    InsecticideInclusionOfResponsiblePerson,
} from './amendmentOptions/InclusionOfResponsiblePerson';
import { FormButtons } from '@/app/(client)/applicant/pesticides/applicant-form/amendment/FormButtons';
import { Schema } from 'zod';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { useShowErrorToast } from '@/components/shared/toasts';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';

type AmendmentKey = keyof RetailAmendmentType;
type AmendmentConfig = {
    key: AmendmentKey;
    schema: Schema;
    component: any;
};

const amendmentSchemaAndComponentMap: Record<InsecticideAmandment, AmendmentConfig> = {
    [InsecticideAmandment.CHANGE_OF_FIRM_NAME]: {
        key: 'changeOfFirmName',
        schema: ChangeOfInsecticideFirmNameSchema,
        component: ChangeOfInsecticideFirmNameAndAddress,
    },
    [InsecticideAmandment.CHANGE_OF_OWNERSHIP]: {
        key: 'changeOfOwnership',
        schema: changeOfOwnershipSchema,
        component: ChangeOfOwnershipInsecticide,
    },
    [InsecticideAmandment.CHANGE_OF_SALE_POINT]: {
        key: 'changeOfSalePoint',
        schema: ChangeOfSalePointSchema,
        component: ChangeOfSalePointInsecticide,
    },
    [InsecticideAmandment.DELETION_OF_SALE_POINT]: {
        key: 'deletionOfSalePoint',
        schema: DeletionOfSalePointSchema,
        component: DeletionOfSalePointInsecticide,
    },
    [InsecticideAmandment.ADDITION_OF_GODOWN_IN_THE_LICENSE]: {
        key: 'additionOfGodown',
        schema: GodDownSchema,
        component: AdditionOfGodown,
    },
    [InsecticideAmandment.DELETION_OF_GODOWN]: {
        key: 'deletionOfGodown',
        schema: DeletionOfGodownSchema,
        component: InsecticideDeletionOfGodown,
    },
    [InsecticideAmandment.CHANGE_OF_RESPONSIBLE_PERSON]: {
        key: 'changeOfResponsiblePerson',
        schema: ChangeOfTechnicalPersonSchema,
        component: InsecticideChangeOfResponsiblePerson,
    },
    [InsecticideAmandment.INCLUSION_OF_RESPONSIBLE_PERSON]: {
        key: 'inclusionOfResponsiblePerson',
        schema: inclusionOfTechnicalPersonSchema,
        component: InsecticideInclusionOfResponsiblePerson,
    },
    [InsecticideAmandment.CANCELLATION_AND_SURRENDER_OF_LICENSE]: {
        key: 'cancellationAndSurrenderOfLicense',
        schema: CancellationAndSurrenderOfLicenseSchema,
        component: CancellationAndSurrenderInsecticide,
    },
    [InsecticideAmandment.EXTENSION_OF_RENTAL_AGREEMENT]: {
        key: 'extensionofRentalagreement',
        schema: extensionofRentalagreementSchema,
        component: ExtensionRentalAgreementInsecticide,
    },
    [InsecticideAmandment.CHANGE_OF_GODOWN]: {
        key: 'changeOfGodwn',
        schema: ChangeOfgodownSchema,
        component: ChangeOfGodown,
    },
};

export default function InsecticideAmendmentForm({
    onNext,
    amendmentApplication,
}: {
    onNext: (data: Partial<RetailAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) {
    const router = useRouter();
    const initialAmendment = amendmentApplication?.amendmentData?.firmType as InsecticideAmandment | null;
    const { showErrorToast } = useShowErrorToast();
    const [selectedAmendment, setSelectedAmendment] = useState<InsecticideAmandment | null>(initialAmendment);

    const activeConfig: AmendmentConfig = useMemo(
        (): AmendmentConfig => amendmentSchemaAndComponentMap[selectedAmendment!],
        [selectedAmendment, amendmentApplication?.amendmentData]
    );

    const resolver = useMemo(() => {
        return zodResolver(activeConfig?.schema ?? ChangeOfInsecticideFirmNameSchema);
    }, [activeConfig?.schema]);

    const form = useForm({
        mode: 'all',
        resolver,
    });

    const { handleSubmit, reset, setValue } = form;

    const onSubmit = (data: Partial<RetailAmendmentType>) => {
        const firmType = (data.firmType as InsecticideAmandment) || selectedAmendment;
        const key: AmendmentKey = activeConfig.key;
        const completeData: Partial<RetailAmendmentType> = {
            firmType,
            [key]: data[key] ?? {},
        };
        data.changeOfResponsiblePerson?.proposedPerson.map((x) => {
            if (x.responsiblePerson?.aadharNumber) {
                x.responsiblePerson.aadharNumber = encryptAadhaar(x.responsiblePerson?.aadharNumber);
            }
        });
        if (completeData.firmType === 'Deletion of Godown') {
            const applicationStoragesLength = (amendmentApplication?.formData as InsecticideFormData)?.godownAddress.length;
            const deletionStoragesLength = data.deletionOfGodown?.existingGodownAdress?.length
            if (applicationStoragesLength && deletionStoragesLength && applicationStoragesLength === deletionStoragesLength) {
                showErrorToast('All godown addresses cannot be deselected. At least one address is required');
                return;
            }
        }
        onNext(completeData as RetailAmendmentType);
    };

    const handleDropdownChange = (e: { target: { value: string } }) => {
        const value = e.target.value as InsecticideAmandment;
        setValue('firmType', value);
        if (value && amendmentSchemaAndComponentMap[value]) {
            setSelectedAmendment(value);
        }
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            const firmType = amendmentApplication?.amendmentData?.firmType as InsecticideAmandment;
            const field: AmendmentKey = activeConfig?.key ?? amendmentSchemaAndComponentMap[firmType]?.key;
            reset({
                ...form.getValues(),
                firmType,
                challanDetails: (amendmentApplication.amendmentData as RetailAmendmentType).challanDetails || {},
                [field]: (amendmentApplication.amendmentData as RetailAmendmentType)[field] || {},
            });

            setSelectedAmendment(firmType);
        }
    }, [amendmentApplication?.amendmentData, reset]);

    // Handler for back arrow icon - navigates to my-licence page
    const handleBackClick = () => {
        router.push('/applicant/my-licence');
    };

    const onerror = (errors: any) => {
        console.log(errors, 'errors');
    };

    return (
        <div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onerror)}>
                    <div className="container my-10">
                        <div className="mb-4 flex items-center gap-3">
                            <ArrowLeft
                                onClick={handleBackClick}
                                className="cursor-pointer text-[#0B5F72] hover:opacity-70 transition-opacity"
                                style={{ width: '28px', height: '28px' }}
                            />
                            <Text className="text-left text-[#0B5F72] text-2xl font-bold">Insecticide Amendment form</Text>
                        </div>
                        <OlmsDropdownField
                            control={form.control}
                            name="firmType"
                            label="Amendment Type"
                            items={InsecticideDropDown}
                            placeholder="Choose Amendment"
                            onChange={handleDropdownChange}
                            disable={!!selectedAmendment}
                        />

                        {activeConfig && <activeConfig.component amendmentApplication={amendmentApplication} form={form} />}

                        <FormButtons selectedAmendment={selectedAmendment!} />
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
