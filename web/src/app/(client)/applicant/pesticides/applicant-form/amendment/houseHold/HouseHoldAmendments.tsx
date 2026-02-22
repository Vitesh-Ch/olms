import { NonFumigationAmendmentType } from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { NonFumigation } from '@/sharedutilities/enum/amendments';
import { Schema } from 'zod';
import React, { useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { Text } from '@/components/ui/typography';
import { FormButtons } from '@/app/(client)/applicant/pesticides/applicant-form/amendment/FormButtons';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
    ChangeOfInsecticideFirmNameSchema,
    RentalAgreementSchema,
    SurrenderSchema,
    GodownAgreementSchema,
    HouseHoldTechnicalSchema,
    HouseHoldResponsiblePersonSchema,
    extensionofRentalagreementSchema,
} from '@/sharedvalidation/pesticidesManufacturingAmendmentSchema';
import { HouseHoldDropdown } from '@/components/utils/dropdown-options';
import { SurrenderLicense } from './amendmentOptions/SurrenderLicense';
import { GodownInclusion } from './amendmentOptions/GodownInclusion';
import { RentalAgreement } from './amendmentOptions/RentalAgreement';
import { TechnicalPersonHouseHold } from './amendmentOptions/TechnicalPerson';
import { ResponsiblePersonHouseHold } from './amendmentOptions/ResponsiblePersonHouseHold';
import { ExtensionRentalAgreementInsecticide } from '../insecticide/amendmentOptions/RentalAgreement';

import { InclusionOfTechnicalPersonHouseHold } from './amendmentOptions/InclusionOfTechnicalPersonHouseHold';
import { InclusionOfTechnicalPersonHouseHoldSchema } from '@/sharedvalidation/pesticidesManufacturingAmendmentSchema';

type AmendmentKey = keyof NonFumigationAmendmentType;
type AmendmentConfig = {
    key: AmendmentKey;
    schema: Schema;
    component: any;
};

const houseHoldAmendmentSchemaAndComponentMap: Record<NonFumigation, AmendmentConfig> = {
    [NonFumigation.CHANGE_OF_TECHNICAL_PERSON]: {
        key: 'changeOfTechnicalPerson',
        schema: HouseHoldTechnicalSchema,
        component: TechnicalPersonHouseHold,
    },
    [NonFumigation.INCLUSION_OF_TECHNICAL_PERSON]: {
        key: 'inclusionOfTechnicalPerson',
        schema: InclusionOfTechnicalPersonHouseHoldSchema,
        component: InclusionOfTechnicalPersonHouseHold,
    },
    [NonFumigation.CHANGE_OF_RESPONSIBLE_PERSON]: {
        key: 'changeOfResponsibleperson',
        schema: HouseHoldResponsiblePersonSchema,
        component: ResponsiblePersonHouseHold,
    },
    [NonFumigation.RENTAL_AGREEMENT]: {
        key: 'rentalAgreement',
        schema: extensionofRentalagreementSchema,
        component: ExtensionRentalAgreementInsecticide,
    },
    [NonFumigation.INCLUSION_OF_GODOWN]: {
        key: 'inclusionOfGodown',
        schema: GodownAgreementSchema,
        component: GodownInclusion,
    },
    [NonFumigation.CANCELLATION_OF_LICENSE]: {
        key: 'cancellationOfLicense',
        schema: SurrenderSchema,
        component: SurrenderLicense,
    },
};

export default function HouseHoldAmendments({
    onNext,
    amendmentApplication,
    isCancellationOnly = false,
}: {
    onNext: (data: Partial<NonFumigationAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    isCancellationOnly: boolean;
}) {
    const router = useRouter();
    const initialAmendment = amendmentApplication?.amendmentData?.firmType as NonFumigation | null;

    const [selectedAmendment, setSelectedAmendment] = useState<NonFumigation | null>(initialAmendment);

    const getAmendmentDropDown = () => {
        if (isCancellationOnly === true) {
            return HouseHoldDropdown.filter(item => item.value === NonFumigation.CANCELLATION_OF_LICENSE);
        }
        return HouseHoldDropdown;
    };

    const activeConfig: AmendmentConfig = useMemo(
        (): AmendmentConfig => houseHoldAmendmentSchemaAndComponentMap[selectedAmendment!],
        [selectedAmendment]
    );

    const resolver = useMemo(() => {
        return zodResolver(activeConfig?.schema ?? ChangeOfInsecticideFirmNameSchema);
    }, [activeConfig?.schema]);

    const form = useForm({
        mode: 'all',
        resolver,
    });

    const { handleSubmit, reset, setValue } = form;

    const onSubmit = (data: Partial<NonFumigationAmendmentType>) => {
        const firmType = (data.firmType as NonFumigation) || selectedAmendment;
        const key: AmendmentKey = activeConfig.key;
        const completeData: Partial<NonFumigationAmendmentType> = {
            firmType,
            [key]: data[key] ?? {},
        };
        onNext(completeData as NonFumigationAmendmentType);
    };

    const handleDropdownChange = (e: { target: { value: string } }) => {
        const value = e.target.value as NonFumigation;
        setValue('firmType', value);
        if (value && houseHoldAmendmentSchemaAndComponentMap[value]) {
            setSelectedAmendment(value);
        }
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            const firmType = amendmentApplication?.amendmentData?.firmType as NonFumigation;
            const field: AmendmentKey = activeConfig.key;
            reset({
                ...form.getValues(),
                firmType,
                challanDetails: (amendmentApplication.amendmentData as NonFumigationAmendmentType).challanDetails || {},
                [field]: (amendmentApplication.amendmentData as NonFumigationAmendmentType)[field] || {},
            });

            setSelectedAmendment(firmType);
        }
    }, [amendmentApplication?.amendmentData, reset]);

    // Handler for back arrow icon - navigates to my-licence page
    const handleBackClick = () => {
        router.push('/applicant/my-licence');
    };

    return (
        <div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="container my-10">
                        <div className="mb-4 flex items-center gap-3">
                            <ArrowLeft
                                onClick={handleBackClick}
                                className="cursor-pointer text-[#0B5F72] hover:opacity-70 transition-opacity"
                                style={{ width: '28px', height: '28px' }}
                            />
                            <Text className="text-left text-[#0B5F72] text-2xl font-bold">
                                Choose amendment <span className="text-olms-secondary-red">*</span>
                            </Text>
                        </div>
                        <OlmsDropdownField
                            control={form.control}
                            name="firmType"
                            label="Amendment Type"
                            items={getAmendmentDropDown()}
                            placeholder="Choose Amendment"
                            onChange={handleDropdownChange}
                            disable={!!selectedAmendment}
                        />


                        {activeConfig ? (
                            selectedAmendment === NonFumigation.CHANGE_OF_TECHNICAL_PERSON &&
                                !((amendmentApplication?.formData as NonFumigationFormData)?.nonFumigationoperatorTraningDetails?.length > 0) ? (
                                <Text className="text-olms-secondary-red text-lg font-semibold mt-4">
                                    Unable to change operator, No operators are available at this time. Please add the
                                    Operator or Technical person
                                </Text>
                            ) : (
                                <activeConfig.component amendmentApplication={amendmentApplication} form={form} />
                            )
                        ) : null}

                        <FormButtons
                            selectedAmendment={selectedAmendment!}
                            isNextDisabled={
                                selectedAmendment === NonFumigation.CHANGE_OF_TECHNICAL_PERSON &&
                                !(
                                    (amendmentApplication?.formData as NonFumigationFormData)
                                        ?.nonFumigationoperatorTraningDetails?.length > 0
                                )
                            }
                        />
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
