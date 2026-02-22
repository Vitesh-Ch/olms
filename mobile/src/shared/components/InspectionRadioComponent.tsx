import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../theme/core';
import OLMSRadioGroup from './OLMSRadioGroup';

interface InspectionRadioComponentProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  title: string;
  trueLabel?: string;
  falseLabel?: string;
  disabled?: boolean;
}

export function InspectionRadioComponent<T extends FieldValues>({
  control,
  name,
  title,
  trueLabel = "Yes",
  falseLabel = "No",
  disabled,
}: InspectionRadioComponentProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>
          <OLMSRadioGroup
            control={control}
            name={name}
            trueLabelText={trueLabel}
            falseLabelText={falseLabel}
            errorMessage={fieldState.error?.message}
            //disabled={disabled}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
    fontWeight: '400',
  },
});

export default InspectionRadioComponent;
