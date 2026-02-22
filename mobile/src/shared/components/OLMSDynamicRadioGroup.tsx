import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../theme/core';

interface Option {
    label: string;
    value: string;
}

interface OLMSDynamicRadioGroupProps<T extends FieldValues> {
    control: Control<T>;
    name: Path<T>;
    label?: string;
    required?: boolean;
    options: Option[];
    errorMessage?: string;
}

const OLMSDynamicRadioGroup = <T extends FieldValues>({
    control,
    name,
    label,
    required = false,
    options,
    errorMessage,
}: OLMSDynamicRadioGroupProps<T>) => {
    return (
        <View style={styles.container}>
            {label && (
                <Text style={styles.heading}>
                    {label}
                    {required && <Text style={styles.required}> *</Text>}
                </Text>
            )}
            <Controller
                control={control}
                name={name}
                defaultValue={undefined as any}
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                    <>
                        <View style={styles.optionsContainer}>
                            {options.map(opt => {
                                const isSelected = value === opt.value;
                                return (
                                    <View key={opt.value} style={styles.optionRow}>
                                        {/* Circle only */}
                                        <TouchableOpacity
                                            onPress={() => {
                                                onChange(opt.value);
                                                onBlur();
                                            }}
                                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                        >
                                            <View
                                                style={[
                                                    styles.radioCircle,
                                                    isSelected ? styles.selectedCircle : styles.unselectedCircle,
                                                ]}
                                            >
                                                {isSelected && <View style={styles.innerCircle} />}
                                            </View>
                                        </TouchableOpacity>

                                        {/* Label only */}
                                        <TouchableOpacity
                                            onPress={() => {
                                                onChange(opt.value);
                                                onBlur();
                                            }}
                                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                        >
                                            <Text style={[styles.optionLabel, isSelected && styles.selectedLabel]}>
                                                {opt.label}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                );
                            })}
                        </View>

                        {(error?.message || errorMessage) && (
                            <Text style={styles.errorText}>{error?.message || errorMessage}</Text>
                        )}
                    </>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { marginVertical: 8 },
    heading: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: 'bold',
        color: theme.colors.olms_primary_black,
        marginBottom: 4,
    },
    required: { color: theme.colors.olms_error_red },
    optionsContainer: { flexDirection: 'column' },
    optionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 4,
    },
    radioCircle: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 2,
        marginRight: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectedCircle: { borderColor: theme.colors.olms_primary_dark_cyan },
    unselectedCircle: { borderColor: theme.colors.olms_light_gray_2 },
    innerCircle: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: theme.colors.olms_primary_dark_cyan,
    },
    optionLabel: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_primary_black,
        fontWeight: '500',
    },
    selectedLabel: { color: theme.colors.olms_primary_dark_cyan },
    errorText: {
        color: theme.colors.olms_error_red,
        fontSize: theme.fontSizes.olms_small,
        marginTop: 4,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 4,
    },
});

export default OLMSDynamicRadioGroup;

