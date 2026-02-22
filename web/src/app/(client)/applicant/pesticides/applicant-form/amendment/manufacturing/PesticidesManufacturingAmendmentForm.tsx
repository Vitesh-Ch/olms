import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import React, { useEffect, useMemo, useState } from 'react';
import { pesticideManufacturingAmendmentSchema } from '@/sharedvalidation/pesticidesManufacturingAmendmentSchema';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { Text } from '@/components/ui/typography';
import { FormButtons } from '@/app/(client)/applicant/pesticides/applicant-form/amendment/FormButtons';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
    AmendmentConfig,
    AmendmentKey,
    manufacturingAmendmentSchemaAndComponents,
    PesticidesManufacturingAmendmentsEnums,
} from '@/app/(client)/applicant/pesticides/applicant-form/amendment/manufacturing/ManufacturingAmendmentSchemaAndComponents';

type Props = {
    title: string;
    dropdownItems: DropdownItem[];
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    onNext: (data: Partial<ManufacturingAmendmentType>, isReset?: boolean) => void;
};

export const PesticidesManufacturingAmendmentForm = ({ title, dropdownItems, amendmentApplication, onNext }: Props) => {
    const router = useRouter();
    const initialAmendment = amendmentApplication?.amendmentData?.firmType as PesticidesManufacturingAmendmentsEnums;

    const [selectedAmendment, setSelectedAmendment] = useState<PesticidesManufacturingAmendmentsEnums | undefined>(
        initialAmendment
    );

    const activeConfig: AmendmentConfig = useMemo(
        (): AmendmentConfig => manufacturingAmendmentSchemaAndComponents[selectedAmendment!],
        [selectedAmendment]
    );

    const resolver = useMemo(() => {
        return zodResolver(activeConfig?.schema ?? pesticideManufacturingAmendmentSchema);
    }, [activeConfig?.schema]);

    const form = useForm({
        mode: 'all',
        resolver,
    });
    const { handleSubmit, reset, setValue } = form;

    const onerrors = (errors: any) => {
        console.log('errosrs', errors)
    }

    const onSubmit = (data: Partial<ManufacturingAmendmentType>) => {
        const firmType: PesticidesManufacturingAmendmentsEnums =
            (data.firmType as PesticidesManufacturingAmendmentsEnums) ?? selectedAmendment;
        if (data.inclusionOfPesticide?.proposedPesticideFormulation) {
            data.inclusionOfPesticide.proposedPesticideFormulation = [...new Set(data.inclusionOfPesticide.proposedPesticideFormulation)];
        }
        const key: AmendmentKey = activeConfig.key;
        const completeData: Partial<ManufacturingAmendmentType> = {
            firmType,
            [key]: data[key] ?? {},
        };

        onNext(completeData as unknown as ManufacturingAmendmentType);
    };

    const handleDropdownChange = (e: { target: { value: string } }) => {
        const value = e.target.value as PesticidesManufacturingAmendmentsEnums;
        setValue('firmType', value);
        if (value && manufacturingAmendmentSchemaAndComponents[value]) {
            setSelectedAmendment(value);
        }
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            const firmType = amendmentApplication.amendmentData.firmType as PesticidesManufacturingAmendmentsEnums;
            const field: AmendmentKey = manufacturingAmendmentSchemaAndComponents[firmType].key;
            reset({
                ...form.getValues(),
                firmType,
                [field]: (amendmentApplication.amendmentData as ManufacturingAmendmentType)[field] || {},
                challanDetails: (amendmentApplication.amendmentData as ManufacturingAmendmentType).challanDetails || {},
            });

            setSelectedAmendment(firmType);
        }
    }, [amendmentApplication?.amendmentData, reset]);

    // Handler for back arrow icon - navigates to my-licence page
    const handleBackClick = () => {
        router.push('/applicant/my-licence');
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit, onerrors)}>
                <div className="container my-20">
                    <div className="mb-4 flex items-center gap-3">
                        <ArrowLeft
                            onClick={handleBackClick}
                            className="cursor-pointer text-[#0B5F72] hover:opacity-70 transition-opacity"
                            style={{ width: '28px', height: '28px' }}
                        />
                        <Text className="text-left text-[#0B5F72] text-2xl font-bold">{title}</Text>
                    </div>
                    <OlmsDropdownField
                        control={form.control}
                        name="firmType"
                        label="Amendment Type"
                        items={dropdownItems}
                        placeholder="Choose Amendment"
                        onChange={handleDropdownChange}
                        disable={!!selectedAmendment}
                    />

                    {/* Dynamically rendered component*/}
                    {activeConfig && <activeConfig.component amendmentApplication={amendmentApplication} form={form} />}

                    <FormButtons selectedAmendment={selectedAmendment!} />
                </div>
            </form>
        </FormProvider>
    );
};
