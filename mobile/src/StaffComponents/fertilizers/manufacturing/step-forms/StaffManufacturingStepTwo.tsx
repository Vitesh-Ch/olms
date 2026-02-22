import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSYesNoNA from '../../../../shared/components/OLMSYesNoNA';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport, SampleInspection, Stocks } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { fertilizerManufacturingSchema2 } from '../../../../../shared/validation/insepection-reports-schema';
import { 
  MANUFACTURING_CATEGORY_OPTIONS,
  getGradeOptionsForCategory,
  createCategoryChangeHandler
} from '../../../helpers/fertilizerUtils';
import OLMSFButton from '../../../../shared/components/OLMSFButton';

interface Props {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

type FormValues = Partial<FertilizerFandA2InspectionReport> & {
  saleInspectionDetails: {
    samplesInspection: SampleInspection[];
    numberOfActSamples?: string;
    numberOfNonStandardSamples?: string;
    stocksFCO: Stocks[];
    actionOfRectifiableOffences?: string;
    actionOfNonRectifiableOffences?: string;
    anyPendingCases?: boolean | string;
    stockRegisterRemarks?: string;
  };
};

export default function StaffManufacturingStepTwo({ applicationData, onNext, onPrevious }: Props) {
  const sale = (applicationData?.verificationData as Partial<FertilizerFandA2InspectionReport>)?.saleInspectionDetails;

  const defaultValues: FormValues = useMemo(() => ({
    saleInspectionDetails: {
      // Provide required base keys from FandA2InspectionReportData so types align
      id: '',
      siteLocation: '',
      isDisplayedFAndA2Certificate: 'NA',
      isFirmGrades: 'NA',
      isListOfProducts: 'NA',
      isDetailsRawMaterial: 'NA',
      externalPhoto: {} as any,
      internalPhoto: {} as any,
      isRawMaterialRegister: 'NA',
      isManufacturerGoodsRegister: 'NA',
      isManufacturerLabAnalysisRegister: 'NA',
      isManufacturerDispatchRegister: 'NA',
      isManufacturerStockRegister: 'NA',

      // Step 2 fields (web parity)
      samplesInspection: (sale?.samplesInspection as SampleInspection[]) || [{ category: '', gradeAndComposition: [] }],
      numberOfActSamples: sale?.numberOfActSamples || '',
      numberOfNonStandardSamples: sale?.numberOfNonStandardSamples || '',
      stocksFCO: (sale?.stocksFCO as Stocks[]) || [{ category: '', gradeAndComposition: [], value: '' }],
      actionOfRectifiableOffences: sale?.actionOfRectifiableOffences || '',
      actionOfNonRectifiableOffences: sale?.actionOfNonRectifiableOffences || '',
      anyPendingCases: sale?.anyPendingCases,
      stockRegisterRemarks: sale?.stockRegisterRemarks || '',
      isManufacturerFinishedRegister: sale?.isManufacturerFinishedRegister || 'NA',
    } as any,
  }), [applicationData?.verificationData]);

  const { control, handleSubmit, formState: { isValid, errors }, reset, watch, setValue } = useForm<FormValues>({
    resolver: zodResolver(fertilizerManufacturingSchema2 as any),
    mode: 'all',
    defaultValues,
  });

  const { fields: sampleFields, append: appendSample, remove: removeSample ,  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.samplesInspection',
  });

  const { fields: stockFields, append: appendStock, remove: removeStock } = useFieldArray({
    control,
    name: 'saleInspectionDetails.stocksFCO',
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  // Create category change handlers using the shared utility
  const handleSampleCategoryChange = (index: number, newCategory: string) => {
    const handler = createCategoryChangeHandler(watch, setValue, 'saleInspectionDetails.samplesInspection', index);
    handler(newCategory);
  };

  const handleStockCategoryChange = (index: number, newCategory: string) => {
    const handler = createCategoryChangeHandler(watch, setValue, 'saleInspectionDetails.stocksFCO', index);
    handler(newCategory);
  };

  const submit = (values: FormValues) => {
    const payload: Partial<FertilizerFandA2InspectionReport> = {
      saleInspectionDetails: values.saleInspectionDetails as any,
    };
    onNext(payload);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Manufacturing Inspection - Step 2</Text>

      <Text style={styles.sectionTitle}>11. Samples drawn during inspection <Text style={styles.mandatory}>*</Text></Text>
      {sampleFields.map((field, index) => {
        const categoryName = `saleInspectionDetails.samplesInspection.${index}.category` as const;
        const gradesName = `saleInspectionDetails.samplesInspection.${index}.gradeAndComposition` as const;
        const selectedCategory = watch(categoryName) as string | undefined;
        const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', true); // true for manufacturing (includes OTHER_STATE_FORMULATIONS)
        return (
          <View key={field.id} style={styles.card}>
             <View style={styles.rowEnd}>
              {sampleFields.length > 1 && (
                <TouchableOpacity onPress={() => removeSample(index)} style={styles.closeIcon}>
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                </TouchableOpacity>
              )}
            </View>
            <OLMSSelectField
              label={'Choose Category'}
              data={MANUFACTURING_CATEGORY_OPTIONS}
              name={categoryName as any}
              control={control as any}
              errorMessage={(errors as any)?.saleInspectionDetails?.samplesInspection?.[index]?.category?.message as string}
              onSelect={(value: string) => handleSampleCategoryChange(index, value)}
            />
            <OLMSMultiSelectField
              label={'Grade & Composition'}
              data={gradeOptions}
              name={gradesName as any}
              control={control as any}
              errorMessage={(errors as any)?.saleInspectionDetails?.samplesInspection?.[index]?.gradeAndComposition?.message as string}
            />
           
          </View>
        );
      })}
      <View style={styles.rowEnd}>
        <OLMSButton 
          title={'+ Add sample'} 
          onPress={() => appendSample({ category: '', gradeAndComposition: [] })} 
          buttonSizeStyle={styles.smallBtn}
          disabled={sampleFields.length > 0 && (
            !watch(`saleInspectionDetails.samplesInspection.${sampleFields.length - 1}.category`) ||
            !watch(`saleInspectionDetails.samplesInspection.${sampleFields.length - 1}.gradeAndComposition`) ||
            (watch(`saleInspectionDetails.samplesInspection.${sampleFields.length - 1}.gradeAndComposition`) as string[])?.length === 0
          )}
        />
      </View>

      <Text style={styles.sectionTitle}>12. Cumulative No. of Act samples drawn during <Text style={styles.mandatory}>*</Text></Text>
      <OLMSInputField
        label={'Number of Act Samples'}
        control={control as any}
        name={'saleInspectionDetails.numberOfActSamples' as any}
        keyboardType={'numeric'}
        errorMessage={(errors as any)?.saleInspectionDetails?.numberOfActSamples?.message as string}
      />

      <Text style={styles.sectionTitle}>13. No. of Non standard Samples in the year <Text style={styles.mandatory}>*</Text></Text>
      <OLMSInputField
        label={'Number of Non-Standard Samples'}
        control={control as any}
        name={'saleInspectionDetails.numberOfNonStandardSamples' as any}
        keyboardType={'numeric'}
        errorMessage={(errors as any)?.saleInspectionDetails?.numberOfNonStandardSamples?.message as string}
      />

      <Text style={styles.sectionTitle}>14. Any stock detained/Seized due to violation of FCO 1985 <Text style={styles.mandatory}>*</Text></Text>
      {stockFields.map((field, index) => {
        const stockCategory = `saleInspectionDetails.stocksFCO.${index}.category` as const;
        const stockGrades = `saleInspectionDetails.stocksFCO.${index}.gradeAndComposition` as const;
        const selectedStockCat = watch(stockCategory) as string | undefined;
        const gradeOptions = getGradeOptionsForCategory(selectedStockCat || '', true); // true for manufacturing (includes OTHER_STATE_FORMULATIONS)
        return (
          <View key={field.id} style={styles.card}>
             <View style={styles.rowEnd}>
              {stockFields.length > 1 && (
                <TouchableOpacity onPress={() => removeStock(index)} style={styles.closeIcon}>
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                </TouchableOpacity>
              )}
            </View>
            <OLMSSelectField
              label={'Choose Category'}
              data={MANUFACTURING_CATEGORY_OPTIONS}
              name={stockCategory as any}
              control={control as any}
              errorMessage={(errors as any)?.saleInspectionDetails?.stocksFCO?.[index]?.category?.message as string}
              onSelect={(value: string) => handleStockCategoryChange(index, value)}
            />
            <OLMSMultiSelectField
              label={'Grade & Composition'}
              data={gradeOptions}
              control={control as any}
              name={stockGrades as any}
              errorMessage={(errors as any)?.saleInspectionDetails?.stocksFCO?.[index]?.gradeAndComposition?.message as string}
            />
            <OLMSInputField
              label={'Value in Kilograms'}
              control={control as any}
              name={`saleInspectionDetails.stocksFCO.${index}.value` as any}
              errorMessage={(errors as any)?.saleInspectionDetails?.stocksFCO?.[index]?.value?.message as string}
            />
           
          </View>
        );
      })}
      <View style={styles.rowEnd}>
        <OLMSButton 
          title={'+ Add Product'} 
          onPress={() => appendStock({ category: '', gradeAndComposition: [], value: '' })} 
          buttonSizeStyle={styles.smallBtn}
          disabled={stockFields.length > 0 && (
            !watch(`saleInspectionDetails.stocksFCO.${stockFields.length - 1}.category`) ||
            !watch(`saleInspectionDetails.stocksFCO.${stockFields.length - 1}.gradeAndComposition`) ||
            (watch(`saleInspectionDetails.stocksFCO.${stockFields.length - 1}.gradeAndComposition`) as string[])?.length === 0 ||
            !watch(`saleInspectionDetails.stocksFCO.${stockFields.length - 1}.value`)
          )}
        />
      </View>

      <Text style={styles.sectionTitle}>15. Action on rectifiable offences <Text style={styles.mandatory}>*</Text></Text>
      <OLMSInputField
        label={'Specify in detail, if any'}
        control={control as any}
        name={'saleInspectionDetails.actionOfRectifiableOffences' as any}
        errorMessage={(errors as any)?.saleInspectionDetails?.actionOfRectifiableOffences?.message as string}
        multiline
      />

      <Text style={styles.sectionTitle}>16. Action on Non rectifiable offences <Text style={styles.mandatory}>*</Text></Text>
      <OLMSInputField
        label={'Specify in detail, if any'}
        control={control as any}
        name={'saleInspectionDetails.actionOfNonRectifiableOffences' as any}
        errorMessage={(errors as any)?.saleInspectionDetails?.actionOfNonRectifiableOffences?.message as string}
        multiline
      />

      <OLMSYesNoNA
        control={control as any}
        name={'saleInspectionDetails.anyPendingCases' as any}
        question={'17. Any cases pending against the Dealer (6A, FCO)'}
        errorMessage={(errors as any)?.saleInspectionDetails?.anyPendingCases?.message as string}
      />

      <Text style={styles.sectionTitle}>18. Remarks recorded in stock register <Text style={styles.mandatory}>*</Text></Text>
      <OLMSInputField
        label={'Stock Register Remarks'}
        control={control as any}
        name={'saleInspectionDetails.stockRegisterRemarks' as any}
        errorMessage={(errors as any)?.saleInspectionDetails?.stockRegisterRemarks?.message as string}
        multiline
      />

      <View style={styles.footerRow}>
        <OLMSButton title={'Previous'} onPress={onPrevious} buttonSizeStyle={styles.prevSize} />
        <OLMSFButton title={'Next'} onPress={handleSubmit(submit)} buttonSizeStyle={styles.nextSize} buttonStyle={styles.nextText} isValid={isValid} rightIcon='chevron-forward' />
        
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 20 },
  header: { fontSize: theme.fontSizes.olms_large, color: theme.colors.olms_dark_teal, fontWeight: 'bold', marginBottom: 10 },
  sectionTitle: { fontSize: theme.fontSizes.olms_medium, fontWeight: 'bold', marginTop: 14, marginBottom: 6, color: theme.colors.olms_primary_black },
  mandatory: { color: theme.colors.olms_error_red },
  card: { backgroundColor: theme.colors.olms_white_smoke, padding: 10, borderRadius: 8, marginTop: 8 },
  rowEnd: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  closeIcon: { padding: 6 },
  smallBtn: { width: 150 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  prevSize: { width: 150 },
  nextSize: { width: 150 },
  nextText: { color: theme.colors.olms_primary_white, fontWeight: '600' },
});

// TODO: Implement Step Two; placeholder re-export for now



