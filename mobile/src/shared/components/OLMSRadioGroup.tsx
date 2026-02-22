import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Control, Controller, FieldValues, Path, RegisterOptions } from 'react-hook-form';
import { theme } from '../../theme/core';

interface OLMSRadioGroupProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  trueLabelText: string;
  falseLabelText: string;
  errorMessage?: string;
  rules?: RegisterOptions<T>;
  isDisabled?: boolean;
}

const OLMSRadioGroup = <T extends FieldValues>({
  control,
  name,
  label,
  trueLabelText,
  falseLabelText,
  rules,
  isDisabled,
}: OLMSRadioGroupProps<T>) => {
  const renderOption = (
    isSelected: boolean,
    label: string,
    onSelect: () => void,
    hasError: boolean,
  ) => (
    <TouchableOpacity
      style={[
        styles.radioButton,
        isSelected ? styles.selectedRadio : styles.unselectedRadio,
        hasError ? styles.errorRadio : null,
      ]}
      disabled={isDisabled ?? false}
      onPress={onSelect}>
      <View
        style={[
          styles.radioCircle,
          isSelected ? styles.selectedRadioCircle : styles.unselectedRadioCircle,
        ]}>
        {isSelected && <View style={styles.innerCircle} />}
      </View>
      <Text
        style={[
          styles.radioText,
          isSelected ? styles.selectedRadioText : styles.unselectedRadioText,
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.radioStyle}>
      {label && <Text style={styles.cardHeader}>{label}</Text>}
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <View>
            <View style={styles.radioButtonContainer}>
              {renderOption(value === false, falseLabelText, () => onChange(false), !!error)}
              {renderOption(value === true, trueLabelText, () => onChange(true), !!error)}
            </View>
            {error?.message && <Text style={styles.errorText}>{error.message}</Text>}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  radioStyle: {
    marginTop: 4,
    marginBottom: 14,
  },
  cardHeader: {
    fontSize: 14,
    fontWeight: 500,
    color: theme.colors.olms_primary_black,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    width: '100%',
    marginVertical: 10,
    gap: 23,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '46%',
  },
  selectedRadio: {
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_off_white,
  },
  unselectedRadio: {
    borderColor: theme.colors.olms_primary_black,
    backgroundColor: theme.colors.olms_primary_white,
  },
  radioCircle: {
    width: 15,
    height: 15,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedRadioCircle: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  unselectedRadioCircle: {
    borderColor: theme.colors.olms_primary_black,
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  radioText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  selectedRadioText: {
    color: theme.colors.olms_primary_dark_cyan,
  },
  unselectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
  errorText: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_small,
    marginBottom: 5,
  },
  errorRadio: {
    borderColor: theme.colors.olms_error_red,
  },
});

export default OLMSRadioGroup;
