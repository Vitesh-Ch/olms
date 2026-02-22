import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import OLMSMultiSelectField from '../../shared/components/OLMSMultiSelectField';
import { theme } from '../../theme/core';

interface DynamicFormFieldProps {
  index: number;
  field: any;
  categoryName: string;
  gradesName: string;
  selectedCategory: string | undefined;
  gradeOptions: { value: string; label: string }[];
  control: any;
  errors: any;
  onCategoryChange: (index: number, value: string) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
  title: string;
  additionalFields?: React.ReactNode;
  categoryOptions: { value: string; label: string }[];
}

export const DynamicFormField: React.FC<DynamicFormFieldProps> = ({
  index,
  field,
  categoryName,
  gradesName,
  selectedCategory,
  gradeOptions,
  control,
  errors,
  onCategoryChange,
  onRemove,
  canRemove,
  title,
  additionalFields,
  categoryOptions,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{title} {index + 1}</Text>
        {canRemove && (
          <TouchableOpacity onPress={() => onRemove(index)} style={styles.closeIcon}>
            <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
          </TouchableOpacity>
        )}
      </View>
      
      <OLMSSelectField
        label="Choose Category"
        data={categoryOptions}
        name={categoryName as any}
        control={control as any}
        errorMessage={(errors as any)?.saleInspectionDetails?.[field.name]?.[index]?.category?.message as string}
        onSelect={(value: string) => onCategoryChange(index, value)}
      />
      
      <OLMSMultiSelectField
        label="Grade & Composition"
        data={gradeOptions}
        name={gradesName as any}
        control={control as any}
        errorMessage={(errors as any)?.saleInspectionDetails?.[field.name]?.[index]?.gradeAndComposition?.message as string}
      />
      
      {additionalFields}
    </View>
  );
};

const styles = {
  card: {
    backgroundColor: theme.colors.olms_white_smoke,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
  },
  cardHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold' as const,
  },
  closeIcon: {
    padding: 4,
  },
};
