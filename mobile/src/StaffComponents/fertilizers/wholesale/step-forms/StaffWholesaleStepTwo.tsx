import React, { useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerWholesaleInspectionReport, WholesaleInspectionReportData, SampleInspection, StockSeized } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { wholesaleInspectionStep2Schema } from '../../../../../shared/validation/insepection-reports-schema';
import { z } from 'zod';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import OLMSYesNoNA from '../../../../shared/components/OLMSYesNoNA';
import { 
  WHOLESALE_CATEGORY_OPTIONS,
  getGradeOptionsForCategory,
  createCategoryChangeHandler,
  isCurrentFormValid
} from '../../../helpers/fertilizerUtils';

interface Props {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerWholesaleInspectionReport>) => void;
  onPrevious: () => void;
}

interface FormValues {
  saleInspectionDetails: {
    samplesInspection: SampleInspection[];
    cumulativeSamples: number;
    nonStandardSamples: number;
    stocksDetainedSeized: StockSeized[];
    actionOfRectifiableOffences: string;
    actionOfNonRectifiableOffences: string;
    anyPendingCases: boolean | string;
    stockRegisterRemarks: string;
  };
}

export default function StaffWholesaleStepTwo({ applicationData, onNext, onPrevious }: Props) {
  const saleData = applicationData?.verificationData?.saleInspectionDetails as WholesaleInspectionReportData;

  const defaultValues: FormValues = {
    saleInspectionDetails: {
      samplesInspection: saleData?.samplesInspection && saleData.samplesInspection.length > 0 
        ? saleData.samplesInspection 
        : [{ category: '', gradeAndComposition: [] }],
      // Keep undefined when empty so numberValidation triggers required error
      cumulativeSamples: saleData?.cumulativeSamples ?? undefined,
      nonStandardSamples: saleData?.nonStandardSamples ?? undefined,
      stocksDetainedSeized: saleData?.stocksDetainedSeized && saleData.stocksDetainedSeized.length > 0 
        ? saleData.stocksDetainedSeized 
        : [{ category: '', gradeAndComposition: [], source: '', quantity: '', value: '' }],
      actionOfRectifiableOffences: saleData?.actionOfRectifiableOffences || '',
      actionOfNonRectifiableOffences: saleData?.actionOfNonRectifiableOffences || '',
      anyPendingCases: saleData?.anyPendingCases || false,
      stockRegisterRemarks: saleData?.stockRegisterRemarks || '',
    },
  };

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isValid },
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(z.object({
      saleInspectionDetails: wholesaleInspectionStep2Schema,
    })),
    mode: 'all',
    defaultValues,
  });

  const { fields: samplesFields, append: appendSample, remove: removeSample } = useFieldArray({
    control,
    name: 'saleInspectionDetails.samplesInspection',
  });

  const { fields: stocksFields, append: appendStock, remove: removeStock } = useFieldArray({
    control,
    name: 'saleInspectionDetails.stocksDetainedSeized',
  });

  useEffect(() => {
    reset(defaultValues);
  }, [applicationData, reset]);

  const submit = (values: FormValues) => {
    onNext(values as Partial<FertilizerWholesaleInspectionReport>);
  };

  const handleSampleCategoryChange = createCategoryChangeHandler(watch, setValue, 'saleInspectionDetails.samplesInspection', 0);
  const handleStockCategoryChange = createCategoryChangeHandler(watch, setValue, 'saleInspectionDetails.stocksDetainedSeized', 0);

  const isCurrentSampleValid = (index: number) => isCurrentFormValid(watch, 'saleInspectionDetails.samplesInspection', index);
  const isCurrentStockValid = (index: number) => isCurrentFormValid(watch, 'saleInspectionDetails.stocksDetainedSeized', index, ['source', 'quantity', 'value']);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Samples Inspection Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>13. Samples drawn during inspection</Text>
        <View style={styles.cardContainer}>
          {samplesFields.map((field, index) => {
            const categoryName = `saleInspectionDetails.samplesInspection.${index}.category` as const;
            const gradesName = `saleInspectionDetails.samplesInspection.${index}.gradeAndComposition` as const;
            const selectedCategory = watch(categoryName) as string | undefined;
            const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', true); // true for wholesale (includes OTHER_STATE_FORMULATIONS)
            
            return (
              <View key={field.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Sample {index + 1}</Text>
                  {samplesFields.length > 1 && (
                    <TouchableOpacity onPress={() => removeSample(index)} style={styles.closeIcon}>
                      <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                    </TouchableOpacity>
                  )}
                </View>
                
                <OLMSSelectField
                  label="Choose Category"
                  data={WHOLESALE_CATEGORY_OPTIONS}
                  name={categoryName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.samplesInspection?.[index]?.category?.message as string}
                  onSelect={(value: string) => handleSampleCategoryChange(value)}
                />
                
                <OLMSMultiSelectField
                  label="Grade & Composition"
                  data={gradeOptions}
                  name={gradesName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.samplesInspection?.[index]?.gradeAndComposition?.message as string}
                />
              </View>
            );
          })}
          <View style={styles.addButtonContainer}>
            <OLMSButton 
              title=" + Add sample " 
              onPress={() => appendSample({ category: '', gradeAndComposition: [] })} 
              buttonSizeStyle={styles.addButton} 
              disabled={!isCurrentSampleValid(samplesFields.length - 1)} 
            />
          </View>
        </View>
      </View>

      {/* Cumulative Samples Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>
          14. Cumulative No. of Act samples drawn during year
          <Text style={styles.requiredStar}>*</Text>
        </Text>
        <OLMSInputField
          label="Number of Act Samples"
          control={control as any}
          name="saleInspectionDetails.cumulativeSamples"
          keyboardType="numeric"
          errorMessage={errors?.saleInspectionDetails?.cumulativeSamples?.message as string}
        />
      </View>

      {/* Non-Standard Samples Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>
          15. No. of Non standard Samples in the year
          <Text style={styles.requiredStar}>*</Text>
        </Text>
        <OLMSInputField
          label="Number of Non-Standard Samples"
          control={control as any}
          name="saleInspectionDetails.nonStandardSamples"
          keyboardType="numeric"
          errorMessage={errors?.saleInspectionDetails?.nonStandardSamples?.message as string}
        />
      </View>

      {/* Stocks Detained/Seized Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>16. Any stock detained/Seized due to violation of FCO 1985</Text>
        <View style={styles.cardContainer}>
          {stocksFields.map((field, index) => {
            const categoryName = `saleInspectionDetails.stocksDetainedSeized.${index}.category` as const;
            const gradesName = `saleInspectionDetails.stocksDetainedSeized.${index}.gradeAndComposition` as const;
            const selectedCategory = watch(categoryName) as string | undefined;
            const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', true); // true for wholesale (includes OTHER_STATE_FORMULATIONS)
            
            return (
              <View key={field.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Fertilizer {index + 1}</Text>
                  {stocksFields.length > 1 && (
                    <TouchableOpacity onPress={() => removeStock(index)} style={styles.closeIcon}>
                      <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                    </TouchableOpacity>
                  )}
                </View>
                
                <OLMSSelectField
                  label="Choose Category"
                  data={WHOLESALE_CATEGORY_OPTIONS}
                  name={categoryName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.stocksDetainedSeized?.[index]?.category?.message as string}
                  onSelect={(value: string) => handleStockCategoryChange(value)}
                />
                
                <OLMSMultiSelectField
                  label="Grade & Composition"
                  data={gradeOptions}
                  name={gradesName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.stocksDetainedSeized?.[index]?.gradeAndComposition?.message as string}
                />
                
                <OLMSInputField
                  label="Source"
                  control={control as any}
                  name={`saleInspectionDetails.stocksDetainedSeized.${index}.source`}
                  errorMessage={(errors as any)?.saleInspectionDetails?.stocksDetainedSeized?.[index]?.source?.message as string}
                />
                
                <OLMSInputField
                  label="Quantity (in MTs)"
                  control={control as any}
                  name={`saleInspectionDetails.stocksDetainedSeized.${index}.quantity`}
                  errorMessage={(errors as any)?.saleInspectionDetails?.stocksDetainedSeized?.[index]?.quantity?.message as string}
                />
                
                <OLMSInputField
                  label="Value (Rs)"
                  control={control as any}
                  name={`saleInspectionDetails.stocksDetainedSeized.${index}.value`}
                  errorMessage={(errors as any)?.saleInspectionDetails?.stocksDetainedSeized?.[index]?.value?.message as string}
                />
              </View>
            );
          })}
          <View style={styles.addButtonContainer}>
            <OLMSButton 
              title="+ Add Fertilizer" 
              onPress={() => appendStock({ category: '', gradeAndComposition: [], source: '', quantity: '', value: '' })} 
              buttonSizeStyle={styles.addButton} 
              disabled={!isCurrentStockValid(stocksFields.length - 1)} 
            />
          </View>
        </View>
      </View>

      {/* Action on Rectifiable Offences Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>
          17. Action on rectifiable offences
          <Text style={styles.requiredStar}>*</Text>
        </Text>
        <OLMSInputField
          label="Specify in detail, if any"
          control={control as any}
          name="saleInspectionDetails.actionOfRectifiableOffences"
          multiline
          numberOfLines={3}
          errorMessage={errors?.saleInspectionDetails?.actionOfRectifiableOffences?.message as string}
        />
      </View>

      {/* Action on Non-Rectifiable Offences Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>
          18. Action on Non rectifiable offences
          <Text style={styles.requiredStar}>*</Text>
        </Text>
        <OLMSInputField
          label="Specify in detail, if any"
          control={control as any}
          name="saleInspectionDetails.actionOfNonRectifiableOffences"
          multiline
          numberOfLines={3}
          errorMessage={errors?.saleInspectionDetails?.actionOfNonRectifiableOffences?.message as string}
        />
      </View>

      {/* Any Pending Cases Section */}
      <View style={styles.sectionContainer}>
        <OLMSYesNoNA
          control={control as any}
          name="saleInspectionDetails.anyPendingCases"
          question="19. Any cases pending against the Dealer (6A, FCO)"
          errorMessage={errors?.saleInspectionDetails?.anyPendingCases?.message as string}
        />
      </View>

      {/* Stock Register Remarks Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>
          20. Remarks recorded in stock register
          <Text style={styles.requiredStar}>*</Text>
        </Text>
        <OLMSInputField
          label="Stock Register Remarks"
          control={control as any}
          name="saleInspectionDetails.stockRegisterRemarks"
          errorMessage={errors?.saleInspectionDetails?.stockRegisterRemarks?.message as string}
        />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <OLMSButton
          title="Previous"
          onPress={onPrevious}
          buttonSizeStyle={styles.footerButton}
        />
        <OLMSButton
          title="Next"
          onPress={handleSubmit(submit)}
          buttonSizeStyle={styles.footerButton}
          disabled={!isValid}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
    padding: 20,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  requiredStar: {
    color: theme.colors.olms_error_red,
  },
  cardContainer: {
    backgroundColor: theme.colors.olms_white_smoke,
    borderRadius: 8,
    padding: 16,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray,
  },
  card: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  closeIcon: {
    padding: 4,
  },
  addButtonContainer: {
    marginTop: 8,
    alignSelf:'flex-end'
  },
  addButton: {
    width: '100%',
    height: 48,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    marginBottom: 24,
  },
  footerButton: {
    width: 140,
    height: 48,
  },
  previousButton: {
    backgroundColor: theme.colors.olms_primary_dark,
  },
});
