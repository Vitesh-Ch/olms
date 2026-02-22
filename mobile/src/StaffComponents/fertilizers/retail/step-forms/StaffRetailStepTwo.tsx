import React, { useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSYesNoNA from '../../../../shared/components/OLMSYesNoNA';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerRetailInspectionReport, RetailInspectionReportData, SampleInspection, GroundAndEPOsBalance, StockSeized } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { fertilizerRetailInspectionReportSchema2 } from '../../../../../shared/validation/insepection-reports-schema';
import { 
  RETAIL_CATEGORY_OPTIONS,
  getGradeOptionsForCategory,
  createCategoryChangeHandler,
  isCurrentFormValid
} from '../../../helpers/fertilizerUtils';

interface Props {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerRetailInspectionReport>) => void;
  onPrevious: () => void;
}

interface FormValues {
  saleInspectionDetails: {
    samplesInspection: SampleInspection[];
    numberOfActSamples: string;
    numberOfNonStandardSamples: string;
    actionTakenOnNonStandardFertilizers: string;
    isDealerLicenseWithValidity: boolean | string;
    encloseDetails: string;
    groundAndEPOsBalance: GroundAndEPOsBalance[];
    stockSeizedFCO1985: StockSeized[];
    actionOfRectifiableOffences: string;
    actionOfNonRectifiableOffences: string;
    anyPendingCases: boolean | string;
    stockRegisterRemarks: string;
  };
}

export default function StaffRetailStepTwo({ applicationData, onNext, onPrevious }: Props) {
  const saleData = applicationData?.verificationData?.saleInspectionDetails as RetailInspectionReportData;

  const defaultValues: FormValues = {
    saleInspectionDetails: {
      samplesInspection: saleData?.samplesInspection && saleData.samplesInspection.length > 0 
        ? saleData.samplesInspection 
        : [{ category: '', gradeAndComposition: [] }],
      numberOfActSamples: saleData?.numberOfActSamples || '',
      numberOfNonStandardSamples: saleData?.numberOfNonStandardSamples || '',
      actionTakenOnNonStandardFertilizers: saleData?.actionTakenOnNonStandardFertilizers || '',
      isDealerLicenseWithValidity: saleData?.isDealerLicenseWithValidity || false,
      encloseDetails: saleData?.encloseDetails || '',
      groundAndEPOsBalance: saleData?.groundAndEPOsBalance && saleData.groundAndEPOsBalance.length > 0 
        ? saleData.groundAndEPOsBalance 
        : [{ category: '', gradeAndComposition: '', manufactureCompany: '', eposBalance: '', bookBalance: '', actualBalance: '', remarks: '' }],
      stockSeizedFCO1985: saleData?.stockSeizedFCO1985 && saleData.stockSeizedFCO1985.length > 0 
        ? saleData.stockSeizedFCO1985 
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
    resolver: zodResolver(fertilizerRetailInspectionReportSchema2),
    mode: 'all',
    defaultValues,
  });

  const { fields: sampleFields, append: appendSample, remove: removeSample } = useFieldArray({
    control,
    name: 'saleInspectionDetails.samplesInspection',
  });

  const { fields: balanceFields, append: appendBalance, remove: removeBalance } = useFieldArray({
    control,
    name: 'saleInspectionDetails.groundAndEPOsBalance',
  });

  const { fields: seizedFields, append: appendSeized, remove: removeSeized } = useFieldArray({
    control,
    name: 'saleInspectionDetails.stockSeizedFCO1985',
  });

  useEffect(() => {
    reset(defaultValues);
  }, [applicationData, reset]);

  // Create category change handlers using the shared utility
  const handleSampleCategoryChange = (index: number, newCategory: string) => {
    const handler = createCategoryChangeHandler(watch, setValue, 'saleInspectionDetails.samplesInspection', index);
    handler(newCategory);
  };

  const handleBalanceCategoryChange = (index: number, newCategory: string) => {
    const handler = createCategoryChangeHandler(watch, setValue, 'saleInspectionDetails.groundAndEPOsBalance', index);
    handler(newCategory);
  };

  const handleSeizedCategoryChange = (index: number, newCategory: string) => {
    const handler = createCategoryChangeHandler(watch, setValue, 'saleInspectionDetails.stockSeizedFCO1985', index);
    handler(newCategory);
  };

  const submit = (values: FormValues) => {
    const payload: Partial<FertilizerRetailInspectionReport> = {
      // Send only what user edited; backend has full shape and we deep-merge in flow
      saleInspectionDetails: values.saleInspectionDetails as any,
    };
    onNext(payload);
  };

  const checkFormO = watch('saleInspectionDetails.isDealerLicenseWithValidity');

  // Check if current sample form is valid to enable add button
  const isCurrentSampleValid = (index: number) => {
    return isCurrentFormValid(watch, 'saleInspectionDetails.samplesInspection', index);
  };

  // Check if current balance form is valid to enable add button
  const isCurrentBalanceValid = (index: number) => {
    return isCurrentFormValid(watch, 'saleInspectionDetails.groundAndEPOsBalance', index, ['manufactureCompany']);
  };

  // Check if current seized form is valid to enable add button
  const isCurrentSeizedValid = (index: number) => {
    return isCurrentFormValid(watch, 'saleInspectionDetails.stockSeizedFCO1985', index, ['source', 'quantity', 'value']);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Retail Inspection - Step 2</Text>

      {/* Samples Inspection Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>14. Samples drawn during inspection <Text style={styles.mandatory}>*</Text></Text>
        <View style={styles.cardContainer}>
          {sampleFields.map((field, index) => {
            const categoryName = `saleInspectionDetails.samplesInspection.${index}.category` as const;
            const gradesName = `saleInspectionDetails.samplesInspection.${index}.gradeAndComposition` as const;
            const selectedCategory = watch(categoryName) as string | undefined;
            const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', false); // false for retail (no OTHER_STATE_FORMULATIONS)
            
            return (
              <View key={field.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Sample {index + 1}</Text>
                  {sampleFields.length > 1 && (
                    <TouchableOpacity onPress={() => removeSample(index)} style={styles.closeIcon}>
                      <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                    </TouchableOpacity>
                  )}
                </View>
                
                <OLMSSelectField
                  label="Choose Category"
                  data={RETAIL_CATEGORY_OPTIONS}
                  name={categoryName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.samplesInspection?.[index]?.category?.message as string}
                  onSelect={(value: string) => handleSampleCategoryChange(index, value)}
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
              title="+ Add sample" 
              onPress={() => appendSample({ category: '', gradeAndComposition: [] })} 
              buttonSizeStyle={styles.addButton} 
              disabled={!isCurrentSampleValid(sampleFields.length - 1)} 
            />
          </View>
        </View>
      </View>

      {/* Act Samples Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>15. Cumulative No. of Act samples drawn during the year <Text style={styles.mandatory}>*</Text></Text>

          <OLMSInputField
            label="Number of Act Samples"
            control={control as any}
            name="saleInspectionDetails.numberOfActSamples"
            keyboardType="numeric"
            errorMessage={errors?.saleInspectionDetails?.numberOfActSamples?.message as string}
          />

      </View>

      {/* Non-Standard Samples Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>16. No. of Non standard Samples in the year <Text style={styles.mandatory}>*</Text></Text>
          <OLMSInputField
            label="Number of Non-Standard Samples"
            control={control as any}
            name="saleInspectionDetails.numberOfNonStandardSamples"
            keyboardType="numeric"
            errorMessage={errors?.saleInspectionDetails?.numberOfNonStandardSamples?.message as string}
          />
      </View>

      {/* Action on Non-Standard Fertilizers */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>17. Action taken on Non standard fertilisers <Text style={styles.mandatory}>*</Text></Text>
          <OLMSInputField
            label="Action taken on Non-Standard Fertilisers"
            control={control as any}
            name="saleInspectionDetails.actionTakenOnNonStandardFertilizers"
            multiline
            numberOfLines={3}
            errorMessage={errors?.saleInspectionDetails?.actionTakenOnNonStandardFertilizers?.message as string}
          />
      </View>

      {/* Form O Check */}
      <View style={styles.sectionContainer}>
        <OLMSYesNoNA
          control={control as any}
          name="saleInspectionDetails.isDealerLicenseWithValidity"
          question="18. Check all Form Os for which the dealer is carrying business of fertilizers are included in the License along with validity"
          errorMessage={errors?.saleInspectionDetails?.isDealerLicenseWithValidity?.message as string}
        />

        {checkFormO === false && (
            <OLMSInputField
              label="If no, enclose details"
              control={control as any}
              name="saleInspectionDetails.encloseDetails"
              multiline
              numberOfLines={3}
              errorMessage={errors?.saleInspectionDetails?.encloseDetails?.message as string}
            />
        )}
      </View>

      {/* Ground and ePOS Balance Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>19. Verify the actual stock position with ground balance and ePOS balance <Text style={styles.mandatory}>*</Text></Text>
        <View style={styles.cardContainer}>
          {balanceFields.map((field, index) => {
            const categoryName = `saleInspectionDetails.groundAndEPOsBalance.${index}.category` as const;
            const gradesName = `saleInspectionDetails.groundAndEPOsBalance.${index}.gradeAndComposition` as const;
            const selectedCategory = watch(categoryName) as string | undefined;
            const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', false); // false for retail (no OTHER_STATE_FORMULATIONS)
            
            return (
              <View key={field.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Fertilizer {index + 1}</Text>
                  {balanceFields.length > 1 && (
                    <TouchableOpacity onPress={() => removeBalance(index)} style={styles.closeIcon}>
                      <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                    </TouchableOpacity>
                  )}
                </View>
                
                <OLMSSelectField
                  label="Choose Category"
                  data={RETAIL_CATEGORY_OPTIONS}
                  name={categoryName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.groundAndEPOsBalance?.[index]?.category?.message as string}
                  onSelect={(value: string) => handleBalanceCategoryChange(index, value)}
                />
                
                <OLMSMultiSelectField
                  label="Grade & Composition"
                  data={gradeOptions}
                  name={gradesName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.groundAndEPOsBalance?.[index]?.gradeAndComposition?.message as string}
                />
                
                <OLMSInputField
                  label="Manufacture company"
                  control={control as any}
                  name={`saleInspectionDetails.groundAndEPOsBalance.${index}.manufactureCompany` as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.groundAndEPOsBalance?.[index]?.manufactureCompany?.message as string}
                />
                
                <OLMSInputField
                  label="E PoS Balance"
                  control={control as any}
                  name={`saleInspectionDetails.groundAndEPOsBalance.${index}.eposBalance` as any}
                  keyboardType="numeric"
                  errorMessage={(errors as any)?.saleInspectionDetails?.groundAndEPOsBalance?.[index]?.eposBalance?.message as string}
                />
                
                <OLMSInputField
                  label="Book Balance"
                  control={control as any}
                  name={`saleInspectionDetails.groundAndEPOsBalance.${index}.bookBalance` as any}
                  keyboardType="numeric"
                  errorMessage={(errors as any)?.saleInspectionDetails?.groundAndEPOsBalance?.[index]?.bookBalance?.message as string}
                />
                
                <OLMSInputField
                  label="Actual Balance"
                  control={control as any}
                  name={`saleInspectionDetails.groundAndEPOsBalance.${index}.actualBalance` as any}
                  keyboardType="numeric"
                  errorMessage={(errors as any)?.saleInspectionDetails?.groundAndEPOsBalance?.[index]?.actualBalance?.message as string}
                />
                
                <OLMSInputField
                  label="Remarks"
                  control={control as any}
                  name={`saleInspectionDetails.groundAndEPOsBalance.${index}.remarks` as any}
                  multiline
                  numberOfLines={3}
                  errorMessage={(errors as any)?.saleInspectionDetails?.groundAndEPOsBalance?.[index]?.remarks?.message as string}
                />
              </View>
            );
          })}
          <View style={styles.addButtonContainer}>
            <OLMSButton 
              title="+ Add Fertilizer" 
              onPress={() => appendBalance({ 
                category: '', 
                gradeAndComposition: '', 
                manufactureCompany: '', 
                eposBalance: '', 
                bookBalance: '', 
                actualBalance: '', 
                remarks: '' 
              })} 
              buttonSizeStyle={styles.addButton} 
              disabled={!isCurrentBalanceValid(balanceFields.length - 1)} 
            />
          </View>
        </View>
      </View>

      {/* Stock Seized Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>20. Any stock detained/Seized due to violation of FCO 1985 <Text style={styles.mandatory}>*</Text></Text>
        <View style={styles.cardContainer}>
          {seizedFields.map((field, index) => {
            const categoryName = `saleInspectionDetails.stockSeizedFCO1985.${index}.category` as const;
            const gradesName = `saleInspectionDetails.stockSeizedFCO1985.${index}.gradeAndComposition` as const;
            const selectedCategory = watch(categoryName) as string | undefined;
            const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', false); // false for retail (no OTHER_STATE_FORMULATIONS)
            
            return (
              <View key={field.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Fertilizer {index + 1}</Text>
                  {seizedFields.length > 1 && (
                    <TouchableOpacity onPress={() => removeSeized(index)} style={styles.closeIcon}>
                      <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                    </TouchableOpacity>
                  )}
                </View>
                
                <OLMSSelectField
                  label="Choose Category"
                  data={RETAIL_CATEGORY_OPTIONS}
                  name={categoryName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.stockSeizedFCO1985?.[index]?.category?.message as string}
                  onSelect={(value: string) => handleSeizedCategoryChange(index, value)}
                />
                
                <OLMSMultiSelectField
                  label="Grade & Composition"
                  data={gradeOptions}
                  name={gradesName as any}
                  control={control as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.stockSeizedFCO1985?.[index]?.gradeAndComposition?.message as string}
                />
                
                <OLMSInputField
                  label="Manufacture company"
                  control={control as any}
                  name={`saleInspectionDetails.stockSeizedFCO1985.${index}.source` as any}
                  errorMessage={(errors as any)?.saleInspectionDetails?.stockSeizedFCO1985?.[index]?.source?.message as string}
                />
                
                <OLMSInputField
                  label="Quantity (in MTs)"
                  control={control as any}
                  name={`saleInspectionDetails.stockSeizedFCO1985.${index}.quantity` as any}
                  keyboardType="numeric"
                  errorMessage={(errors as any)?.saleInspectionDetails?.stockSeizedFCO1985?.[index]?.quantity?.message as string}
                />
                
                <OLMSInputField
                  label="Value (Rs)"
                  control={control as any}
                  name={`saleInspectionDetails.stockSeizedFCO1985.${index}.value` as any}
                  keyboardType="numeric"
                  errorMessage={(errors as any)?.saleInspectionDetails?.stockSeizedFCO1985?.[index]?.value?.message as string}
                />
              </View>
            );
          })}
          <View style={styles.addButtonContainer}>
            <OLMSButton 
              title="+ Add Fertilizer" 
              onPress={() => appendSeized({ 
                category: '', 
                gradeAndComposition: [], 
                source: '', 
                quantity: '', 
                value: '' 
              })} 
              buttonSizeStyle={styles.addButton} 
              disabled={!isCurrentSeizedValid(seizedFields.length - 1)} 
            />
          </View>
        </View>
      </View>

      {/* Action on Rectifiable Offences */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>21. Action on rectifiable offences <Text style={styles.mandatory}>*</Text></Text>

          <OLMSInputField
            label="Specify in detail, if any"
            control={control as any}
            name="saleInspectionDetails.actionOfRectifiableOffences"
            multiline
            numberOfLines={3}
            errorMessage={errors?.saleInspectionDetails?.actionOfRectifiableOffences?.message as string}
          />
      </View>

      {/* Action on Non-Rectifiable Offences */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>22. Action on Non rectifiable offences <Text style={styles.mandatory}>*</Text></Text>
          <OLMSInputField
            label="Specify in detail, if any"
            control={control as any}
            name="saleInspectionDetails.actionOfNonRectifiableOffences"
            multiline
            numberOfLines={3}
            errorMessage={errors?.saleInspectionDetails?.actionOfNonRectifiableOffences?.message as string}
          />
      </View>

      {/* Pending Cases */}
      <View style={styles.sectionContainer}>
        <OLMSYesNoNA
          control={control as any}
          name="saleInspectionDetails.anyPendingCases"
          question="23. Any cases pending against the Dealer (6A, FCO)"
          errorMessage={errors?.saleInspectionDetails?.anyPendingCases?.message as string}
        />
      </View>

      {/* Stock Register Remarks */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>24. Remarks recorded in stock register <Text style={styles.mandatory}>*</Text></Text>
          <OLMSInputField
            label="Stock Register Remarks"
            control={control as any}
            name="saleInspectionDetails.stockRegisterRemarks"
            multiline
            numberOfLines={3}
            errorMessage={errors?.saleInspectionDetails?.stockRegisterRemarks?.message as string}
          />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <OLMSButton 
          title="Previous" 
          onPress={onPrevious} 
          buttonSizeStyle={styles.footerButton} 
          // buttonStyle={styles.previousButton}
        />
        <OLMSButton 
          title="Next" 
          onPress={handleSubmit(submit)} 
          buttonSizeStyle={styles.footerButton} 
          // buttonStyle={styles.nextButton}
          disabled={!isValid} 
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: theme.colors.olms_primary_white,
  },
  header: {
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 12,
    lineHeight: 22,
  },
  mandatory: {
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
    marginBottom: 16,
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
    alignItems: 'flex-end',
    marginTop: 8,
  },
  addButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inputContainer: {
    backgroundColor: theme.colors.olms_white_smoke,
    borderRadius: 8,
    padding: 16,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  footerButton: {
    width: 140,
    height: 48,
  },
  previousButton: {
    backgroundColor: theme.colors.olms_primary_dark,
  },
  nextButton: {
    backgroundColor: theme.colors.olms_success_green,
  },
});
