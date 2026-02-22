import React from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { Control, FieldErrors, useFieldArray, useFormContext } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import { PesticidesMarketerDetails } from '../../../../shared/interfaces/additionalInterfaces/marketerPesticidesDetails';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import OLMSMenu from '../../../shared/components/OLMSMenu';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';


export interface MarketerItemProps {
    control: Control<any>;
    unitPath: string;
    errors: FieldErrors;
    isExpanded: boolean;
    toggleUnit: () => void;
    defaultMarketer: Partial<PesticidesMarketerDetails>;
    confirmDeleteMarketer: (message: string, callback: () => void) => void;
    onDeleteUnit?: () => void;
    canDelete: boolean;
    pesticideOptions: { label: string; value: string }[];
    suffix?: string;
}

const MarketerItem: React.FC<MarketerItemProps> = ({
    control,
    unitPath,
    errors,
    isExpanded,
    toggleUnit,
    defaultMarketer,
    confirmDeleteMarketer,
    onDeleteUnit,
    canDelete,
    pesticideOptions,
    suffix,
}) => {
    const { fields: marketerFields, append, remove } = useFieldArray({
        control,
        name: `${unitPath}.marketerPesticidesDetails`,
    });

    const { getValues, watch } = useFormContext();
    const unitIndex = Number(unitPath.split('.')[1]);

    const isLastMarketerValid = (index: number): boolean => {
        const marketers = watch(`${unitPath}.marketerPesticidesDetails`) || [];
        const lastMarketerIndex = marketers.length - 1;

        if (lastMarketerIndex < 0) return false;

        const last = marketers[lastMarketerIndex];
        return Boolean(last?.marketerName?.trim()) && 
               Boolean(last?.marketerFirmAddress?.trim()) && 
               Boolean(last?.marketerPesticides);
    };

    return (
        <View style={styles.manufactureContainer}>
            <View style={styles.headerContainer}>
                <TouchableOpacity style={{ flex: 1 }} onPress={toggleUnit}>
                    <Text style={styles.cardHeader}>
                    {`${getValues(`${unitPath}.firmName`) ?? ''}` || 'Unit'}
                    </Text>
                    <Text style={styles.cardHeader}>
                    {`${getValues(`${unitPath}.address`) ?? ''}` || 'Unit'}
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
                </View>
            </View>
            
            {isExpanded &&
                marketerFields.map((marketerField, index) => {
                    const marketerErrors = (errors as any)[unitPath.split('.')[0]]?.[
                        Number(unitPath.split('.')[1])
                    ]?.marketerPesticidesDetails?.[index] || {};
                    
                    return (
                        <View key={marketerField.id} style={styles.pesticideContainer}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text>Marketer {index + 1}</Text>
                                {index > 0 && (
                                    <TouchableOpacity
                                        onPress={() =>
                                            confirmDeleteMarketer(
                                                `Are you sure you want to delete marketer ${index + 1}?`,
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
                                label="Marketer Name"
                                control={control}
                                name={`${unitPath}.marketerPesticidesDetails.${index}.marketerName`}
                                errorMessage={marketerErrors?.marketerName?.message}
                            />
                              <OLMSDatePicker
                                label="Marketer Validity"
                                control={control}
                                name={`${unitPath}.marketerPesticidesDetails.${index}.marketerValidity`}
                                errorMessage={marketerErrors?.marketerValidity?.message}
                                allowPastDates={false}
                            />
                            
                            <OLMSInputField
                                label="Marketer Firm Address"
                                control={control}
                                name={`${unitPath}.marketerPesticidesDetails.${index}.marketerFirmAddress`}
                                errorMessage={marketerErrors?.marketerFirmAddress?.message}
                            />
                            
                            <OLMSMultiSelectField
                                label="Pesticides"
                                control={control}
                                name={`${unitPath}.marketerPesticidesDetails.${index}.marketerPesticides`}
                                data={pesticideOptions}
                                errorMessage={marketerErrors?.marketerPesticides?.message}
                               
                            />
                            
                          
                        </View>
                    );
                })}
                
            {isExpanded && (
                <View style={styles.addButtonContainer}>
                    <OLMSButton
                        title="+ Add Marketer"
                        onPress={() => append({ ...defaultMarketer })}
                        disabled={!isLastMarketerValid(unitIndex) || marketerFields.length >= 150}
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

export default MarketerItem;