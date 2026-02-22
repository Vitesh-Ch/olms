import React from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { Control, FieldErrors, useFieldArray, useFormContext } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Pesticide } from '../../../../shared/interfaces/pesticides/pesticide.interface';
import { StyleSheet as RNStyleSheet } from 'react-native';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';

export interface ManufacturingUnitItemProps {
    control: Control<any>;
    unitPath: string;
    errors: FieldErrors;
    isExpanded: boolean;
    toggleUnit: () => void;
    defaultPesticide: Partial<Pesticide>;
    requiresAgreement: boolean;
    confirmDeletePesticide: (message: string, callback: () => void) => void;
    onDeleteUnit?: () => void;
    canDelete: boolean;
    unitType: 'own' | 'other' | 'coMarketing';
    suffix?: string;
}

const ManufacturingUnitItem: React.FC<ManufacturingUnitItemProps> = ({
    control,
    unitPath,
    errors,
    isExpanded,
    toggleUnit,
    defaultPesticide,
    requiresAgreement,
    confirmDeletePesticide,
    onDeleteUnit,
    canDelete,
    unitType,
    suffix,
}) => {
    const { fields: pesticideFields, append, remove } = useFieldArray({
        control,
        name: `${unitPath}.pesticides`,
    });

    const { getValues, watch } = useFormContext();
    const unitIndex = Number(unitPath.split('.')[1]);

    const isLastPesticideValid = (
        unitType: 'own' | 'other' | 'coMarketing',
        index: number,
        requiresAgreement: boolean = false
    ): boolean => {
        const unitPathMap = {
            own: `manufacturingUnitWithinAp.${index}.pesticides`,
            other: `manufacturingUnitsOtherThanAp.${index}.pesticides`,
            coMarketing: `coMarketingbyOthersManufacturingUnit.${index}.pesticides`,
        };

        const pesticides = watch(unitPathMap[unitType]) || [];
        const lastPesticideIndex = pesticides.length - 1;

        if (lastPesticideIndex < 0) return false;

        const last = pesticides[lastPesticideIndex];

        const basicValid =
            Boolean(last?.name?.trim()) &&
            Boolean(last?.tradeName?.trim()) &&
            Boolean(last?.cibrcRegistrationNo?.trim());

        const agreementValid = requiresAgreement ? Boolean(last?.agreementPeriod?.trim()) : true;

        return basicValid && agreementValid;
    };


    return (
        <View style={styles.manufactureContainer}>
            {/* Header with unit name and toggle. Optionally, show a delete icon for the unit if onDeleteUnit is provided */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={{ flex: 1 }} onPress={toggleUnit}>
                    <Text style={styles.cardHeader}>
                        {`${getValues(`${unitPath}.firmName`) ?? ''}${suffix || ''}` || 'Unit'}
                    </Text>

                </TouchableOpacity>
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity onPress={toggleUnit}>
                        <MaterialCommunityIcons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={24}
                            color={theme.colors.olms_primary_black}
                        />
                    </TouchableOpacity>
                    {/* {onDeleteUnit && canDelete && (
                        <TouchableOpacity onPress={onDeleteUnit}>
                            <MaterialCommunityIcons
                                name="trash-can-outline"
                                size={18}
                                color={theme.colors.olms_error_red}
                            />
                        </TouchableOpacity>
                    )} */}
                </View>
            </View>
            {isExpanded &&
                pesticideFields.map((pesticideField, index) => {
                    const pesticideErrors = (errors as any)[unitPath.split('.')[0]]?.[
                        Number(unitPath.split('.')[1])
                    ]?.pesticides?.[index] || {};
                    return (
                        <View key={pesticideField.id} style={styles.pesticideContainer}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text>Pesticide {index + 1}</Text>
                                {index > 0 && (
                                    <TouchableOpacity
                                        onPress={() =>
                                            confirmDeletePesticide(
                                                `Are you sure you want to delete pesticide ${index + 1}?`,
                                                () => remove(index)
                                            )
                                        }
                                    >
                                        <MaterialCommunityIcons
                                            name="trash-can-outline"
                                            size={18}
                                            color={theme.colors.olms_error_red}
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                            <OLMSInputField
                                label="Name of the insecticide"
                                control={control}
                                name={`${unitPath}.pesticides.${index}.name`}
                                errorMessage={pesticideErrors?.name?.message}
                            />
                            <OLMSInputField
                                label="Trade name"
                                control={control}
                                name={`${unitPath}.pesticides.${index}.tradeName`}
                                errorMessage={pesticideErrors?.tradeName?.message}
                            />
                            <OLMSInputField
                                label="CIB & RC Registration number"
                                control={control}
                                name={`${unitPath}.pesticides.${index}.cibrcRegistrationNo`}
                                errorMessage={pesticideErrors?.cibrcRegistrationNo?.message}
                            />
                            <OLMSDatePicker
                                label="CIB & RC Date of Issue"
                                control={control}
                                name={`${unitPath}.pesticides.${index}.dateOfLicenseIssue`}
                                errorMessage={pesticideErrors?.dateOfLicenseIssue?.message}
                                allowPastDates={false}

                            />
                            {requiresAgreement && (
                                <OLMSInputField
                                    label="Agreement Period"
                                    control={control}
                                    name={`${unitPath}.pesticides.${index}.agreementPeriod`}
                                    errorMessage={pesticideErrors?.agreementPeriod?.message}
                                />
                            )}
                        </View>
                    );
                })}
            {isExpanded && (
                <View style={styles.addButtonContainer}>
                    <OLMSButton
                        title="+ Add Pesticide"
                        onPress={() => append({ ...defaultPesticide } as Pesticide)}
                        disabled={!isLastPesticideValid(unitType, unitIndex, requiresAgreement) || pesticideFields.length >= 150}
                        buttonSizeStyle={styles.addButton}
                        buttonStyle={styles.addButtonText}
                    />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    manufactureContainer: {
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 10,
        marginTop: 10,
        padding: 15,
        backgroundColor: theme.colors.olms_primary_white,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardHeader: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: '500',
        color: theme.colors.olms_primary_black,
    },
    pesticideContainer: {
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 10,
        marginTop: 10,
        padding: 15,
        backgroundColor: theme.colors.olms_light_white,
    },
    addButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 10,
    },
    addButton: {
        width: Platform.OS === 'android' ? 180 : 200,
    },
    addButtonText: {
        color: theme.colors.olms_primary_white,
        fontWeight: '500',
    },
});

export default ManufacturingUnitItem;
