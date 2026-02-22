import React, { useEffect } from 'react';
import { Path, UseFormReturn, FieldErrors } from 'react-hook-form';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { SeasonalInspection } from '../../../shared/interfaces/seasonal/seasonalInspection.interface';

const getNestedError = (
    errors: FieldErrors<Partial<SeasonalInspection>>,
    prefix: string,
    index: number,
    field: string
): string | undefined => {
    const pathParts = prefix.split('.');
    let error: unknown = errors;

    for (const part of pathParts) {
        if (error && typeof error === 'object' && part in error) {
            error = (error as Record<string, unknown>)[part];
        } else {
            return undefined;
        }
    }

    if (error && typeof error === 'object' && Array.isArray(error)) {
        const item = error[index];
        if (item && typeof item === 'object') {
            const fieldParts = field.split('.');
            let fieldError: unknown = item;

            for (const fieldPart of fieldParts) {
                if (fieldError && typeof fieldError === 'object' && fieldPart in fieldError) {
                    fieldError = (fieldError as Record<string, unknown>)[fieldPart];
                } else {
                    return undefined;
                }
            }

            if (fieldError && typeof fieldError === 'object' && 'message' in fieldError) {
                return (fieldError as { message?: string }).message;
            }
        }
    }

    return undefined;
};

function RawMaterialsPurchased({
    form,
    namePrefix,
    isAddMoreMode,
    index,
    categoryOptions,
}: {
    form: UseFormReturn<Partial<SeasonalInspection>>;
    namePrefix: string;
    isAddMoreMode: boolean;
    index: number;
    categoryOptions: Array<{ label: string; value: string }>;
}) {
    const {
        control,
        formState: { errors },
        watch,
        setValue,
    } = form;

    const categoryPath = `${namePrefix}.category` as Path<Partial<SeasonalInspection>>;
    const selectedCategory = watch(categoryPath) as string | undefined;
    const isNPKSelected = selectedCategory === 'NPK_GRANULATED_MIXTURE';

    const openingBalanceAsOn01AprilMTs = watch(`${namePrefix}.openingBalanceAsOn01AprilMTs` as Path<Partial<SeasonalInspection>>);
    const rawMaterialProcuredFrom01AprilMTs = watch(`${namePrefix}.rawMaterialProcuredFrom01AprilMTs` as Path<Partial<SeasonalInspection>>);
    const totalAvailabilityMTs = watch(`${namePrefix}.totalAvailabilityMTs` as Path<Partial<SeasonalInspection>>);
    const rawMaterialConsumedMTs = watch(`${namePrefix}.rawMaterialConsumedMTs` as Path<Partial<SeasonalInspection>>);

    // Auto-calculate totalAvailabilityMTs (sum of openingBalanceAsOn01AprilMTs + rawMaterialProcuredFrom01AprilMTs)
    useEffect(() => {
        const openingBalance = Number(openingBalanceAsOn01AprilMTs);
        const procured = Number(rawMaterialProcuredFrom01AprilMTs);

        if (!isNaN(openingBalance) || !isNaN(procured)) {
            const result = (isNaN(openingBalance) ? 0 : openingBalance) + (isNaN(procured) ? 0 : procured);
            setValue(
                `${namePrefix}.totalAvailabilityMTs` as Path<Partial<SeasonalInspection>>,
                result.toString(),
                { shouldValidate: true },
            );
        }
    }, [openingBalanceAsOn01AprilMTs, rawMaterialProcuredFrom01AprilMTs, namePrefix, setValue]);

    // Auto-calculate balanceAvailableAsOnDateMTs (difference of totalAvailabilityMTs and rawMaterialConsumedMTs)
    useEffect(() => {
        const availability = Number(totalAvailabilityMTs);
        const consumed = Number(rawMaterialConsumedMTs);

        if (!isNaN(availability) || !isNaN(consumed)) {
            const result = (isNaN(availability) ? 0 : availability) - (isNaN(consumed) ? 0 : consumed);
            setValue(
                `${namePrefix}.balanceAvailableAsOnDateMTs` as Path<Partial<SeasonalInspection>>,
                result.toString(),
                { shouldValidate: true },
            );
        }
    }, [totalAvailabilityMTs, rawMaterialConsumedMTs, namePrefix, setValue]);

    return (
        <>
            <OLMSSelectField
                label="Category"
                data={categoryOptions}
                name={categoryPath}
                control={control}
                errorMessage={getNestedError(errors, 'inspectionData.rawMaterialsPurchasedDetails', index, 'category')}
                isDisabled={isAddMoreMode}
            />
            {isNPKSelected && (
                <>
                    <OLMSInputField
                        label="Name of the Raw Material"
                        control={control}
                        name={`${namePrefix}.nameOfRawMaterial` as Path<Partial<SeasonalInspection>>}
                        errorMessage={getNestedError(errors, 'inspectionData.rawMaterialsPurchasedDetails', index, 'nameOfRawMaterial')}
                        disabled={isAddMoreMode}
                    />
                    <OLMSInputField
                        label="Opening Balance of the Raw Material as on 01.04 (MTs)"
                        control={control}
                        name={`${namePrefix}.openingBalanceAsOn01AprilMTs` as Path<Partial<SeasonalInspection>>}
                        keyboardType="numeric"
                        errorMessage={getNestedError(errors, 'inspectionData.rawMaterialsPurchasedDetails', index, 'openingBalanceAsOn01AprilMTs')}
                        disabled={isAddMoreMode}
                    />
                    <OLMSInputField
                        label="Raw Material Procured from 01.04 (MTs)"
                        control={control}
                        name={`${namePrefix}.rawMaterialProcuredFrom01AprilMTs` as Path<Partial<SeasonalInspection>>}
                        keyboardType="numeric"
                        errorMessage={getNestedError(errors, 'inspectionData.rawMaterialsPurchasedDetails', index, 'rawMaterialProcuredFrom01AprilMTs')}
                        disabled={isAddMoreMode}
                    />
                    <OLMSInputField
                        label="Total Availability of Raw Material (MTs)"
                        control={control}
                        name={`${namePrefix}.totalAvailabilityMTs` as Path<Partial<SeasonalInspection>>}
                        keyboardType="numeric"
                        errorMessage={getNestedError(errors, 'inspectionData.rawMaterialsPurchasedDetails', index, 'totalAvailabilityMTs')}
                        disabled={true}
                    />
                    <OLMSInputField
                        label="Raw Material Consumed (MTs)"
                        control={control}
                        name={`${namePrefix}.rawMaterialConsumedMTs` as Path<Partial<SeasonalInspection>>}
                        keyboardType="numeric"
                        errorMessage={getNestedError(errors, 'inspectionData.rawMaterialsPurchasedDetails', index, 'rawMaterialConsumedMTs')}
                        disabled={isAddMoreMode}
                    />
                    <OLMSInputField
                        label="Balance of Raw Material Available as on date (MTs)"
                        control={control}
                        name={`${namePrefix}.balanceAvailableAsOnDateMTs` as Path<Partial<SeasonalInspection>>}
                        keyboardType="numeric"
                        errorMessage={getNestedError(errors, 'inspectionData.rawMaterialsPurchasedDetails', index, 'balanceAvailableAsOnDateMTs')}
                        disabled={true}
                    />
                </>
            )}
        </>
    );
}

export default RawMaterialsPurchased;

