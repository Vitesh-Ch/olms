import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Control, Controller, FieldValues, Path, PathValue, UseFormSetValue } from 'react-hook-form';
import { theme } from '../../../theme/core';

interface RadioButtonGroupProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  setSelectedOption?: (value: boolean) => void;
  setValue: UseFormSetValue<T>;
  errorMessage?: string;
  trigger?: (name: Path<T>) => Promise<boolean>;
}

const RadioButtonGroup = <T extends FieldValues>({
  control,
  name,
  label,
  setSelectedOption,
  setValue,
  errorMessage,
  trigger
}: RadioButtonGroupProps<T>) => {
  return (
    <View>
      <Text style={styles.cardHeader}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value } }) => (
          <View style={styles.radioButtonContainer}>
            <TouchableOpacity
              style={[
                styles.radioButton,
                value === true ? styles.selectedRadio : styles.unselectedRadio,
              ]}
              onPress={() => {
                onChange(true);
                setSelectedOption?.(true);
                setValue(name, true as PathValue<T, Path<T>>);
                trigger?.(name);
              }}>
              <View
                style={[
                  styles.radioCircle,
                  value === true ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
                ]}>
                {value === true && <View style={styles.innerCircle} />}
              </View>
              <Text
                style={[
                  styles.radioText,
                  value === true ? styles.selectedRadioText : styles.unSelectedRadioText,
                ]}>
                Yes
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.radioButton,
                value === false ? styles.selectedRadio : styles.unselectedRadio,
              ]}
              onPress={() => {
                onChange(false);
                setSelectedOption?.(false);
                setValue(name, false as PathValue<T, Path<T>>);
                trigger?.(name);
              }}>
              <View
                style={[
                  styles.radioCircle,
                  value === false ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
                ]}>
                {value === false && <View style={styles.innerCircle} />}
              </View>
              <Text
                style={[
                  styles.radioText,
                  value === false ? styles.selectedRadioText : styles.unSelectedRadioText,
                ]}>
                No
              </Text>
            </TouchableOpacity>
          </View>
          
        )}
      />
      {errorMessage && (
        <Text style={styles.errorText}>{errorMessage}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cardHeader: {
    textAlign: 'left',
    fontSize: 14,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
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
  unSelectedRadioCircle: {
    borderColor: theme.colors.olms_primary_black,
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  selectedCircle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  radioText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  selectedRadioText: {
    color: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
  errorText: {
    color: theme.colors.olms_error_red,
    fontSize: 12,
    marginTop: 5,
  },
});

export default RadioButtonGroup;
