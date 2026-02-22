import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Controller, Control, Path, FieldValues, FieldErrors } from 'react-hook-form';
import { theme } from '../../theme/core';

interface InlineProps<T extends FieldValues> {
  title: string;
  name: Path<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  errorMessage?: string;
  showSpecification?: boolean;
  specification?: string;
}

const OLMSEquipInline = <T extends FieldValues>({ title, control, name, errors, errorMessage, showSpecification, specification }: InlineProps<T>) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {title} <Text style={styles.mandatory}>*</Text>
      </Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value } }) => {
          return (
            <View>
              <View style={styles.row}>
                <View style={{ display: 'flex', flexDirection: 'column' }}>
                  <Text style={styles.label}>Working Condition</Text>
                </View>
                <View style={styles.radioGroup}>
                  <TouchableOpacity
                    style={styles.radioButton}
                    onPress={() =>
                      onChange({
                        ...value,
                        title: value?.title || title,
                        workingCondition: true,
                      })
                    }>
                    <View style={[styles.circle, value?.workingCondition === true && styles.selectedCircle]}>
                      {value?.workingCondition === true && <View style={styles.innerCircle} />}
                    </View>
                    <Text style={styles.radioText}>Yes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.radioButton}
                    onPress={() =>
                      onChange({
                        ...value,
                        title: value?.title || title,
                        workingCondition: false,
                      })
                    }>
                    <View style={[styles.circle, value?.workingCondition === false && styles.selectedCircle]}>
                      {value?.workingCondition === false && <View style={styles.innerCircle} />}
                    </View>
                    <Text style={styles.radioText}>No</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TextInput
                style={[styles.input, errorMessage && styles.inputError]}
                keyboardType="numeric"
                placeholder="Number of units"
                placeholderTextColor="grey"
                value={value?.numberOfEquip !== undefined ? String(value.numberOfEquip) : ''}
                onChangeText={(text) =>
                  onChange({
                    ...value,
                    title: value?.title || title,
                    numberOfEquip: text,
                  })
                }
              />
              
              {/* Specification field for specific categories */}
              {showSpecification && (
                <TextInput
                  style={[styles.input, styles.specificationInput]}
                  placeholder="Specification (e.g., 10-25°C)"
                  placeholderTextColor="grey"
                  value={specification || ''}
                  editable={false}
                />
              )}
              
              {errorMessage && (
                <Text style={styles.errorText}>{errorMessage}</Text>
              )}
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2F4859',
    marginBottom: 8,
    width: '100%',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 6,
  },
  mandatory: {
    color: theme.colors.olms_error_red,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  radioGroup: {
    flexDirection: 'row',
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  radioText: {
    fontSize: 14,
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#888',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 5,
  },
  selectedCircle: {
    borderColor: '#169C78',
  },
  innerCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#169C78',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 4,
  },
  inputError: {
    borderColor: theme.colors.olms_error_red,
  },
  errorText: {
    color: theme.colors.olms_error_red,
    fontSize: 12,
    marginTop: 4,
  },
  specificationInput: {
    marginTop: 8,
  },
});

export default OLMSEquipInline;


