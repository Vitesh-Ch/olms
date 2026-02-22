import React from 'react';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../theme/core';

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  question: string;
  errorMessage?: string | null;
  disabled?: boolean;
  hideNotApplicable?: boolean;
};

export default function OLMSYesNoNA<T extends FieldValues>({
  control,
  name,
  question,
  errorMessage,
  disabled = false,
  hideNotApplicable = false,
}: Props<T>) {
  const allOptions: { label: string; value: boolean | 'NA' }[] = [
    { label: 'Yes', value: true },
    { label: 'No', value: false },
    { label: 'Not Applicable', value: 'NA' },
  ];

  const options = hideNotApplicable ? allOptions.filter((opt) => opt.value !== 'NA') : allOptions;

  return (
    <View style={styles.container}>
      {question && (
        <Text style={styles.question}>
          {question}
          <Text style={styles.required}> *</Text>
        </Text>
      )}
      <Controller
        control={control}
        name={name}
        render={({ field: { value, onChange, onBlur } }) => (
          <View style={styles.row}>
            {options.map((opt) => {
              const isSelected = value === opt.value;
              return (
                <TouchableOpacity
                  key={opt.label}
                  style={[styles.pill, isSelected ? styles.selected : styles.unselected]}
                  onPress={() => {
                    onChange(opt.value);
                    onBlur();
                  }}
                  disabled={disabled}>
                  <Text style={[styles.pillText, isSelected ? styles.selectedText : undefined]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      />
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 10 },
  question: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginBottom: 6,
  },
  required: { color: theme.colors.olms_error_red },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  unselected: {
    borderColor: theme.colors.olms_light_gray_2,
    backgroundColor: theme.colors.olms_primary_white,
  },
  selected: {
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_off_white,
  },
  pillText: { color: theme.colors.olms_primary_black, fontWeight: '600' },
  selectedText: { color: theme.colors.olms_primary_dark_cyan },
  error: { color: theme.colors.olms_error_red, marginTop: 4 },
});
