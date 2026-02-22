'use client'; // Add this directive to mark as a client component

import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { PcoAmendmentTypes } from '@/components/utils/dropdown-options';
import { PcoAmendment } from '@/sharedutilities/enum/amendments';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { useRouter } from 'next/navigation'; // Use App Router's useRouter
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { ChangeOfPCOFirmNameOrPremises } from '@/sharedinterfaces/pesticides/amendment/manufacturing/changeOfFirmName.interface';
import {
    changeOfFirmNameOrPremisesPCOSchema,
    DeletionOfInsecticidesSchema,
    DeletionOfOperatorsSchema,
    InclusionOfOperatorSchema,
    InclusionOrDeletionOfInsecticidesSchema,
    UpdateOfPesticideValiditySchema,
} from '@/sharedvalidation/pesticidesManufacturingAmendmentSchema';
import { PcoChangeOfFirmNameOrAddresss } from './amendmentoptions/ChangeOfFirmNameOrAddress';
import { InclusionOfOperator } from './amendmentoptions/InclusionOfOperator';
import { PcoChangeOfPesticide } from './amendmentoptions/InclusionOfPesticide';
import {
    InclsuionOrDeletionOfOperator,
    InclusionOfInsecticide,
    DeletionOfInsecticides,
} from '@/sharedinterfaces/pesticides/amendment/pco/pcoAllAmendment.interface';
import { PesticidesFumigationFormData } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { PcoAluminumPhosphine } from './amendmentoptions/AluminumPhosphine';
import { PcoDeletionPesticide } from './amendmentoptions/DeletionOfPesticide';
import { PcoDeletionOfOperator } from './amendmentoptions/DeletionOfOperator';
import { PcoUpdateOfValidity } from './amendmentoptions/UpdateOfValidity';
import { UpdateOfPesticideValidity } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAllAmendment.interface';

export default function PcoAmendmentForm({
    onNext,
    amendmentApplication,
}: {
    onNext: (data: Partial<PcoAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) {
    const [selectedAmendment, setSelectedAmendment] = useState<string | null>(null);
    const router = useRouter(); // For client-side navigation

    let validationsSchema;

    switch (selectedAmendment) {
        case PcoAmendment.CHANGE_OF_FIRM_NAME_OR_PREMISES:
            validationsSchema = changeOfFirmNameOrPremisesPCOSchema;
            break;
        case PcoAmendment.INCLUSION_OF_OPERATOR:
            validationsSchema = InclusionOfOperatorSchema;
            break;
        case PcoAmendment.INCLUSION_OF_INSECTICIDES:
            validationsSchema = InclusionOrDeletionOfInsecticidesSchema;
            break;
        case PcoAmendment.DELETION_OF_INSECTICIDES:
            validationsSchema = DeletionOfInsecticidesSchema;
            break;
        case PcoAmendment.DELETION_OF_OPERATOR:
            validationsSchema = DeletionOfOperatorsSchema;
            break;
        case PcoAmendment.UPDATE_OF_PESTICIDE_VALIDITY:
            validationsSchema = UpdateOfPesticideValiditySchema;
            break;
        default:
            validationsSchema = changeOfFirmNameOrPremisesPCOSchema;
            break;
    }

    const form = useForm({
        mode: 'all',
        resolver: zodResolver(validationsSchema),
    });
    const { handleSubmit, reset, setValue } = form;

    const onSubmit = (data: Partial<PcoAmendmentType>) => {
        const firmType = data.firmType || selectedAmendment;
        // Using Partial to allow empty objects initially, as they'll be populated based on the selected amendment type
        const completeData: PcoAmendmentType = {
            firmType: firmType || '',
            changeOfFirmNameOrPremises: {} as ChangeOfPCOFirmNameOrPremises,
            inclusionOfInsecticides: {} as InclusionOfInsecticide,
            DeletionOfInsecticides: {} as DeletionOfInsecticides,
            inclusionOfOperator: {} as InclsuionOrDeletionOfOperator,
            deletionOfOperator: {} as InclsuionOrDeletionOfOperator,
            updateOfPesticideValidity: {} as UpdateOfPesticideValidity,
            challanDetails: {},
        };

        switch (firmType) {
            case PcoAmendment.CHANGE_OF_FIRM_NAME_OR_PREMISES:
                completeData.changeOfFirmNameOrPremises = data.changeOfFirmNameOrPremises || ({} as ChangeOfPCOFirmNameOrPremises);
                break;
            case PcoAmendment.INCLUSION_OF_OPERATOR:
                completeData.inclusionOfOperator = data.inclusionOfOperator || ({} as InclsuionOrDeletionOfOperator);
                break;
            case PcoAmendment.INCLUSION_OF_INSECTICIDES:
                completeData.inclusionOfInsecticides = data.inclusionOfInsecticides || ({} as InclusionOfInsecticide);
                break;
            case PcoAmendment.DELETION_OF_INSECTICIDES:
                completeData.DeletionOfInsecticides = data.DeletionOfInsecticides || ({} as DeletionOfInsecticides);
                break;
            case PcoAmendment.DELETION_OF_OPERATOR:
                completeData.deletionOfOperator = data.deletionOfOperator || ({} as InclsuionOrDeletionOfOperator);
                break;
            case PcoAmendment.UPDATE_OF_PESTICIDE_VALIDITY:
                completeData.updateOfPesticideValidity = data.updateOfPesticideValidity || ({} as UpdateOfPesticideValidity);
                break;
            default:
                break;
        }

        onNext(completeData);
    };

    const handleDropdownChange = (e: { target: { value: string } }) => {
        const value = e.target.value;
        setSelectedAmendment(value);
        setValue('firmType', value);
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            reset({
                firmType: amendmentApplication?.amendmentData?.firmType,
                changeOfFirmNameOrPremises: (amendmentApplication?.amendmentData as PcoAmendmentType)?.changeOfFirmNameOrPremises,
                inclusionOfOperator: (amendmentApplication?.amendmentData as PcoAmendmentType)?.inclusionOfOperator,
                inclusionOfInsecticides: (amendmentApplication?.amendmentData as PcoAmendmentType)?.inclusionOfInsecticides,
                DeletionOfInsecticides: (amendmentApplication?.amendmentData as PcoAmendmentType)?.DeletionOfInsecticides,
                deletionOfOperator: (amendmentApplication?.amendmentData as PcoAmendmentType)?.deletionOfOperator,
                updateOfPesticideValidity: (amendmentApplication?.amendmentData as PcoAmendmentType)?.updateOfPesticideValidity,
                challanDetails: (amendmentApplication?.amendmentData as PcoAmendmentType)?.challanDetails,
            });
            setSelectedAmendment(amendmentApplication?.amendmentData?.firmType);
        }
    }, [amendmentApplication?.amendmentData, reset]);

    const getInsecticideDetails = () => {
        const insecticideDetails = (amendmentApplication?.formData as PesticidesFumigationFormData)?.insecticideDetails;
        let hasLegacyMethylBromide = false;
        let hasLegacyAluminumPhosphine = false;

        if (amendmentApplication?.formData?.legacyId) {
            const legacyInsecticideDetails = (amendmentApplication?.formData as PesticidesFumigationFormData)
                ?.approvalOfTechnicalExpertise;
            hasLegacyMethylBromide = !!legacyInsecticideDetails?.methylBromide;
            hasLegacyAluminumPhosphine = !!legacyInsecticideDetails?.aluminumPhosphine;
        }

        const hasMethylBromide = !!insecticideDetails?.insecticideMethylBromide;
        const hasAluminumPhosphine = !!insecticideDetails?.insecticideAluminumPhosphine;

        return {
            hasMethylBromide,
            hasAluminumPhosphine,
            hasLegacyMethylBromide,
            hasLegacyAluminumPhosphine,
        };
    };
    const onErrors = (error: unknown) => {
        console.log('errors', error)
    }
    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit, onErrors)}>
                <div className="container my-10">
                    <div className="mb-4 flex items-center space-x-3">
                        <ArrowLeft
                            className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83] transition-colors"
                            onClick={() => router.push('/applicant/my-licence')}
                        />
                        <Text className="text-left text-[#0B5F72] text-2xl font-bold">
                            Commercial pest control operations (Fumigation) License Amendment
                        </Text>
                    </div>
                    <OlmsDropdownField
                        control={form.control}
                        name="firmType"
                        label="Amendment Type"
                        items={PcoAmendmentTypes}
                        placeholder="Choose Amendment"
                        onChange={handleDropdownChange}
                        disable={!!selectedAmendment}
                    />

                    {selectedAmendment === PcoAmendment.CHANGE_OF_FIRM_NAME_OR_PREMISES && (
                        <PcoChangeOfFirmNameOrAddresss amendmentApplication={amendmentApplication} form={form} />
                    )}
                    {selectedAmendment === PcoAmendment.INCLUSION_OF_OPERATOR && (
                        <InclusionOfOperator amendmentApplication={amendmentApplication} form={form} />
                    )}
                    {selectedAmendment === PcoAmendment.DELETION_OF_INSECTICIDES &&
                        (() => {
                            const { hasMethylBromide, hasAluminumPhosphine, hasLegacyMethylBromide, hasLegacyAluminumPhosphine } =
                                getInsecticideDetails();
                            if (
                                (hasMethylBromide || hasLegacyMethylBromide) &&
                                (hasAluminumPhosphine || hasLegacyAluminumPhosphine)
                            ) {
                                return <PcoDeletionPesticide amendmentApplication={amendmentApplication} form={form} />;
                            }
                            return (
                                <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                                    This license has only one Insecticide and cannot be deleted
                                </Text>
                            );
                        })()}
                    {selectedAmendment === PcoAmendment.DELETION_OF_OPERATOR &&
                        ((amendmentApplication?.formData as PesticidesFumigationFormData)?.operatorTrainingDetails?.length > 1 ? (
                            <PcoDeletionOfOperator amendmentApplication={amendmentApplication} form={form} />
                        ) : (
                            <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                                This license has only one Operator Details unit and cannot be deleted
                            </Text>
                        ))}
                    {selectedAmendment === PcoAmendment.UPDATE_OF_PESTICIDE_VALIDITY && (
                        <PcoUpdateOfValidity amendmentApplication={amendmentApplication} form={form} />
                    )}
                    {selectedAmendment === PcoAmendment.INCLUSION_OF_INSECTICIDES &&
                        (() => {
                            const { hasMethylBromide, hasAluminumPhosphine, hasLegacyMethylBromide, hasLegacyAluminumPhosphine } =
                                getInsecticideDetails();

                            if (
                                (hasMethylBromide || hasLegacyMethylBromide) &&
                                (hasAluminumPhosphine || hasLegacyAluminumPhosphine)
                            ) {
                                return (
                                    <div className="text-olms-secondary-red flex justify-center mt-10">
                                        Methyl Bromide and Aluminum Phosphine are already filled.
                                    </div>
                                );
                            }

                            if (hasMethylBromide || hasLegacyMethylBromide) {
                                return <PcoChangeOfPesticide amendmentApplication={amendmentApplication} form={form} />;
                            }

                            if (hasAluminumPhosphine || hasLegacyAluminumPhosphine) {
                                return <PcoAluminumPhosphine amendmentApplication={amendmentApplication} form={form} />;
                            }

                            return null;
                        })()}

                    <div className="flex justify-between mb-52 items-center w-full">
                        <Button
                            type="button"
                            onClick={() => router.push('/applicant/my-licence')}
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">Back</span>
                        </Button>

                        {selectedAmendment && selectedAmendment.length > 0 && (
                            <Button
                                type="submit"
                                className="w-48 h-14 bg-olms-linear-gradient text-white text-xl mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                style={{
                                    background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                }}
                            >
                                <span className="flex-grow text-center">Next</span>
                                <ChevronRight style={{ width: '30px', height: '30px' }} />
                            </Button>
                        )}
                    </div>
                </div>
            </form>
        </FormProvider>
    );
}
