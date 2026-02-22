import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useForm, useFieldArray, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidesBioPesticidesInspectionReport,
  PesticidesBioPesticidesReportData,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import { theme } from '../../../../theme/core';
import { TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';

// Define the schema for step 5

const detailsOfInstalledSchema = z.object({
  formulationType: z.string().min(1, 'Formulation type is required'),
  installedCapacity: z.string().min(1, 'Installed capacity is required'),
  appcbConsentCapacity: z.string().optional(),
  existingProduction: z.string().min(1, 'Existing production is required'),
  balance: z.string().min(1, 'Balance is required'),
  proposedQuantity: z.string().min(1, 'Proposed quantity is required'),
  remarks: z.string().min(1, 'Remarks are required'),
});
const bioPesticidesInspectionReportSchema5 = z.object({
  saleInspectionDetails: z.object({
    detailsOfInstalled: z
      .array(detailsOfInstalledSchema)
      .min(1, 'At least one detail of installed capacity is required'),
  }),
});

interface BioPesticidesInspectionStep5Props {
  onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const BioPesticidesInspectionStep5: React.FC<BioPesticidesInspectionStep5Props> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesBioPesticidesReportData;

  const form = useForm<PesticidesBioPesticidesInspectionReport>({
    resolver: zodResolver(bioPesticidesInspectionReportSchema5),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: {
        detailsOfInstalled: saleData?.detailsOfInstalled || [
          {
            formulationType: '',
            installedCapacity: '',
            appcbConsentCapacity: '',
            existingProduction: '',
            balance: '',
            proposedQuantity: '',
            remarks: '',
          },
        ],
      },
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'saleInspectionDetails.detailsOfInstalled',
  });

  const getFieldError = (fieldName: string) => {
    const fieldPath = fieldName.split('.');
    let error: FieldErrors<PesticidesBioPesticidesInspectionReport> | unknown = errors;
    for (const path of fieldPath) {
      if (error && typeof error === 'object' && path in error) {
        error = (error as Record<string, unknown>)[path];
      } else {
        return undefined;
      }
    }
    return (error as { message?: string })?.message;
  };

  const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
    console.log('BioPesticidesInspectionStep5 data:', data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('BioPesticidesInspectionStep5 error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  const addFormulation = () => {
    append({
      formulationType: '',
      installedCapacity: '',
      appcbConsentCapacity: '',
      existingProduction: '',
      balance: '',
      proposedQuantity: '',
      remarks: '',
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>
          Details of Installed <Text style={styles.requiredText}>*</Text>
        </Text>
        <Text style={styles.description}>
          Utilized and Available Production Capacities in the Manufacturing Unit
        </Text>

        <View style={styles.formContainer}>
          {fields.map((field, index) => (
            <View key={field.id} style={styles.formulationContainer}>
              <View style={styles.formulationHeader}>
                <Text style={styles.formulationTitle}>Formulation Type {index + 1}</Text>
                {fields.length > 1 && (
                  <TouchableOpacity
                    onPress={() =>
                      confirmDelete(
                        `Are you sure you want to delete Formulation Type ${index + 1}?`,
                        () => remove(index),
                      )
                    }>
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color={theme.colors.olms_error_red}
                    />
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.inputGrid}>
                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInstalled.${index}.formulationType`}
                  label="Formulation Type"
                  // placeholder="Formulation Type"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInstalled.${index}.formulationType`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInstalled.${index}.installedCapacity`}
                  label="Installed Capacity (KL/MTs)"
                  //  placeholder="Installed Capacity (KL/MTs)"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInstalled.${index}.installedCapacity`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInstalled.${index}.appcbConsentCapacity`}
                  label="APPCB Consent Capacity"
                  //  placeholder="APPCB Consent Capacity"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInstalled.${index}.appcbConsentCapacity`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInstalled.${index}.existingProduction`}
                  label="Existing Production (KL/MTs)"
                  // placeholder="Existing Production (KL/MTs)"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInstalled.${index}.existingProduction`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInstalled.${index}.balance`}
                  label="Balance (KL/MTs)"
                  // placeholder="Balance (KL/MTs)"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInstalled.${index}.balance`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInstalled.${index}.proposedQuantity`}
                  label="Proposed Quantity to be manufactured"
                  //placeholder="Proposed Quantity to be manufactured"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInstalled.${index}.proposedQuantity`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInstalled.${index}.remarks`}
                  label="Remarks"
                  // placeholder="Remarks"
                  multiline={true}
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInstalled.${index}.remarks`,
                  )}
                />
              </View>
            </View>
          ))}

          <OLMSButton
            title="+ Add Formulation"
            onPress={addFormulation}
            buttonSizeStyle={styles.buttonSize}
            buttonStyle={styles.primaryButtonStyle}
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Previous"
          onPress={onPrev}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.secondaryButtonStyle}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title="Next"
          onPress={handleSubmit(onSubmit, onError)}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.primaryButtonStyle}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 8,
  },
  requiredText: {
    color: theme.colors.olms_error_red,
  },
  description: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 20,
    lineHeight: 24,
  },
  formContainer: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.olms_primary_dark,
    padding: 16,
    marginBottom: 20,
  },
  formulationContainer: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
  },
  formulationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  formulationTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
  },
  deleteButton: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '500',
  },
  inputGrid: {
    gap: 16,
  },
  addButtonSize: {
    width: '100%',
    height: 48,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  addButtonStyle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    gap: 16,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 150 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  primaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  secondaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default BioPesticidesInspectionStep5;
