import React from 'react';
import { Path, UseFormReturn, FieldErrors } from 'react-hook-form';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import { getGradeOptionsForCategory, MANUFACTURING_CATEGORY_OPTIONS } from '../helpers/fertilizerUtils';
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
            // Handle nested field paths like 'whetherSCNIssued.isRequired'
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

function ProductsManufacturing({
    form,
    namePrefix,
    isAddMoreMode,
    index,
}: {
    form: UseFormReturn<Partial<SeasonalInspection>>;
    namePrefix: string;
    isAddMoreMode: boolean;
    index: number;
}) {
    const {
        control,
        formState: { errors },
        watch,
    } = form;

    const categoryName = `${namePrefix}.category` as Path<Partial<SeasonalInspection>>;
    const selectedCategory = watch(categoryName) as string | undefined;
    const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', true);

    return (
        <>
            <OLMSSelectField
                label="Category of fertilizer"
                data={MANUFACTURING_CATEGORY_OPTIONS}
                name={categoryName}
                control={control}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'category')}
                isDisabled={isAddMoreMode}
            />
            <OLMSSelectField
                label="Grade"
                data={gradeOptions}
                name={`${namePrefix}.grade` as Path<Partial<SeasonalInspection>>}
                control={control}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'grade')}
                isDisabled={isAddMoreMode}
            />
            <OLMSInputField
                label="Production Capacity of the Firm (MTs)"
                control={control}
                name={`${namePrefix}.productionCapacityMTs` as Path<Partial<SeasonalInspection>>}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'productionCapacityMTs')}
                disabled={isAddMoreMode}
                keyboardType='numeric'
            />
            <OLMSInputField
                label="Total Qty Produced during Previous Year (MTs)"
                control={control}
                name={`${namePrefix}.totalQtyProducedPreviousYearMTs` as Path<Partial<SeasonalInspection>>}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'totalQtyProducedPreviousYearMTs')}
                disabled={isAddMoreMode}
                keyboardType='numeric'
            />
            <OLMSInputField
                label="Overall Quantity Sold during Previous Year (MTs)"
                control={control}
                name={`${namePrefix}.overallQtySoldPreviousYearMTs` as Path<Partial<SeasonalInspection>>}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'overallQtySoldPreviousYearMTs')}
                disabled={isAddMoreMode}
                keyboardType='numeric'
            />
            <OLMSInputField
                label="Total Qty Sold in A.P. during Previous Year (MTs)"
                control={control}
                name={`${namePrefix}.totalQtySoldAPPreviousYearMTs` as Path<Partial<SeasonalInspection>>}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'totalQtySoldAPPreviousYearMTs')}
                disabled={isAddMoreMode}
                keyboardType='numeric'
            />
            <OLMSInputField
                label="Total Qty Produced during the current Year as on date of inspection (MTs)"
                control={control}
                name={`${namePrefix}.totalQtyProducedCurrentYearMTs` as Path<Partial<SeasonalInspection>>}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'totalQtyProducedCurrentYearMTs')}
                disabled={isAddMoreMode}
                keyboardType='numeric'
            />
            <OLMSInputField
                label="Overall Quantity Sold during the current Year (MTs)"
                control={control}
                name={`${namePrefix}.overallQtySoldCurrentYearMTs` as Path<Partial<SeasonalInspection>>}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'overallQtySoldCurrentYearMTs')}
                disabled={isAddMoreMode}
                keyboardType='numeric'
            />
            <OLMSInputField
                label="Total Qty. Sold with in A.P State during the current year as on date of inspection (MTs)"
                control={control}
                name={`${namePrefix}.totalQtySoldAPCurrentYearMTs` as Path<Partial<SeasonalInspection>>}
                errorMessage={getNestedError(errors, 'inspectionData.listOfProductsManufacturing', index, 'totalQtySoldAPCurrentYearMTs')}
                disabled={isAddMoreMode}
                keyboardType='numeric'
            />
        </>
    );
};

export default ProductsManufacturing;