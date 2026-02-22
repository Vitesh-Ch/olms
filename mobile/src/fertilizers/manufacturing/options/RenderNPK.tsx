import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import OLMSButton from '../../../shared/components/OLMSButton';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../../theme/core';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { FieldValues, Control, Path, FieldErrors } from 'react-hook-form';

interface Props<T extends FieldValues> {
    index: number;
    title: string;
    control: Control<T>;
    options: { label: string; value: string }[];
    subOptionsMap: Record<string, { label: string; value: string }[]>;
    selectedCategory: string;
    selectedSubOptions: string[];
    onCategorySelect: (value: string, index: number) => void;
    onSubOptionsSelect: (values: string[], index: number) => void;
    onAddPress?: () => void;
    isAddVisible?: boolean;
    namePrefix: Path<T>;
    errors?: FieldErrors<T>;
    onRemove: (index: number) => void;
}

const DynamicProductCard = <T extends FieldValues>({
    index,
    title,
    control,
    options,
    subOptionsMap,
    selectedCategory,
    onCategorySelect,
    onSubOptionsSelect,
    onAddPress,
    isAddVisible = false,
    namePrefix,
    errors,
    onRemove,
    selectedSubOptions,
}: Props<T>) => {

    return (
        <View style={styles.card}>
            <Text style={styles.cardHeader}>{title}{index + 1}</Text>
            {index > 0 && (
                <View style={styles.removeContainer}>
                    <TouchableOpacity onPress={() =>
                        confirmDelete(
                            `Are you sure you want to delete this product ${index + 1}?`,
                            () => onRemove(index),
                        )
                    } style={styles.closeIcon}>
                        <MaterialCommunityIcons
                            name="trash-can-outline"
                            size={18}
                            color={theme.colors.olms_error_red}
                        />
                    </TouchableOpacity>
                </View>
            )}
            <OLMSSelectField
                label="Choose Fertilizer Category"
                control={control}
                data={options}
                name={`${namePrefix}.category` as Path<T>}
                onSelect={(val) => onCategorySelect(val, index)}
                errorMessage={errors?.category?.message as string | undefined}
            />
            <OLMSMultiSelectField
                label="Choose grade & composition"
                data={subOptionsMap[selectedCategory] || []}
                name={`${namePrefix}.gradeAndComposition` as Path<T>}
                control={control}
                onSelect={(vals) => onSubOptionsSelect(vals, index)}
                errorMessage={errors?.gradeAndComposition?.message as string | undefined}
            />
            {isAddVisible && (
                <View style={styles.addButtonContainer}>
                    <OLMSButton
                        title="+ Add Product"
                        onPress={onAddPress || (() => { })}
                        buttonStyle={styles.button}
                        disabled={!selectedCategory ||!selectedSubOptions.length}
                    />
                </View>
            )}
        </View>
    );
};

export default DynamicProductCard;

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#F4F4F4',
        padding: 10,
        borderRadius: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,

    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    removeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    cardHeader: {
        textAlign: 'left',
        fontSize: theme.fontSizes.olms_medium,
        letterSpacing: 0,
        color: theme.colors.olms_primary_black,
        opacity: 1,
        fontWeight: 'bold',
    },
    closeIcon: { flexDirection: 'row-reverse' },
    addButtonContainer: { alignSelf: 'flex-end', paddingTop: 20 },
    button: {
        width: 130,

    }
});