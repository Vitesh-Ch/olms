import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import EquipInline from '../../../../shared/components/OLMSEquipInline';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { equipmentFields, EquipmentReportKeys } from './config';
import { getEquipmentComponent } from './categoryToComponentMap';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { singleFileValidationSchema } from '../../../../../shared/validation/validation-schema';
import ConfirmLinkModal from '../../../../license/ConfirmLicenseModal';
import ShowModal from '../../../../shared/components/ShowModal';
import { handleFileRemoveForField } from '../../../helpers/fileHandlers';

interface Props {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  category: string;
}

// Helper function to determine if a category is F-inspection (has separate image schema)
const isFInspectionCategory = (category: string): boolean => {
  // Use human-readable names that match our categoryToComponentMap
  const fInspectionCategories = [
    'NPK Granulated Mixture',      
    'AP mixtures of micronutrients' 
  ];
  return fInspectionCategories.includes(category);
};

// Create dynamic validation schema based on equipment fields
const createEquipmentValidationSchema = (fields: Array<{ key: string; title: string }>, category: string) => {
  const equipmentSchema: Record<string, any> = {};
  
  // Add validation for each equipment field
  fields.forEach(field => {
    equipmentSchema[field.key] = z.object({
      workingCondition: z.boolean({ required_error: 'Working Condition is required' }),
      numberOfEquip: z.string()
        .trim()
        .min(1, 'Number of units is required')
        .regex(/^\d+$/, 'Count must be a number'),
      title: z.string().optional(),
    });
  });
  
  // Add validation for image uploads only for F-inspection categories
  if (isFInspectionCategory(category)) {
    equipmentSchema.image1 = singleFileValidationSchema(true, 'Image 1 is required');
    equipmentSchema.image2 = singleFileValidationSchema(true, 'Image 2 is required');
  }
  
  return z.object(equipmentSchema);
};

// Helper function to extract error message for equipment fields
const getEquipmentErrorMessage = (errors: any, fieldKey: string): string => {
  const fieldErrors = errors?.[fieldKey];
  if (!fieldErrors) return '';
  
  // Check for workingCondition error first
  if (fieldErrors.workingCondition?.message) {
    return fieldErrors.workingCondition.message;
  }
  
  // Check for numberOfEquip error
  if (fieldErrors.numberOfEquip?.message) {
    return fieldErrors.numberOfEquip.message;
  }
  
  return '';
};

export default function StaffEquipmentForm({ applicationData, onNext, category }: Props) {
  // Use the new direct mapping from API category to equipment component
  const reportKey = getEquipmentComponent(category);
  
  // If no equipment component is found for this category, show error
  if (!reportKey) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          No equipment form found for category: "{category}"
        </Text>
        <Text style={styles.errorSubtext}>
          Please check if this category is supported or contact support.
        </Text>
      </View>
    );
  }
  
  const fields = equipmentFields[reportKey];
  
  // State for confirmation modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined);
  
  // Create dynamic validation schema
  const validationSchema = createEquipmentValidationSchema(fields, category);
  
  // Extract existing equipment data for pre-filling (matching web logic)
  const existingEquipmentData = reportKey ? (applicationData?.verificationData as Partial<FertilizerFandA2InspectionReport>)?.equipmentInspectionReport?.[reportKey as keyof FertilizerFandA2InspectionReport['equipmentInspectionReport']] : undefined;
  
  // Create default values with pre-fill mechanism (matching web pattern)
  const defaultValues: Record<string, any> = {};
  fields.forEach(field => {
    const existingData = (existingEquipmentData as any)?.[field.key];
    defaultValues[field.key] = {
      workingCondition: existingData?.workingCondition ?? undefined,
      numberOfEquip: existingData?.numberOfEquip ? String(existingData.numberOfEquip) : '',
      title: field.title,
    };
  });
  
  // Pre-fill image data only for F-inspection categories
  if (isFInspectionCategory(category)) {
    defaultValues.image1 = (existingEquipmentData as any)?.image1 || {};
    defaultValues.image2 = (existingEquipmentData as any)?.image2 || {};
  }

  const { 
    control, 
    handleSubmit, 
    formState: { errors, isValid, isDirty, isSubmitting },
    reset,
    setValue
  } = useForm({
    resolver: zodResolver(validationSchema),
    mode: 'all',
    defaultValues,
  });

  // Reset form when defaultValues change (for pre-filling)
  useEffect(() => {
    reset(defaultValues);
  }, [existingEquipmentData, reset]);

  const submit = (values: Record<string, any>) => {
    const mapped: Record<string, any> = {};
    
    // Map form data to equipment structure (matching web pattern)
    for (const f of fields) {
      const v = values[f.key] || {};
      mapped[f.key] = {
        workingCondition: v.workingCondition ?? undefined,
        numberOfEquip: v.numberOfEquip ? Number(v.numberOfEquip) : undefined,
        title: f.title, // Set title from field config (matching web pattern)
      };
    }
    
    // Add images only for F-inspection categories
    if (isFInspectionCategory(category)) {
      mapped.image1 = values.image1;
      mapped.image2 = values.image2;
    }
    
    // Only create payload if we have a valid report key
    if (!reportKey) {
      console.error('No equipment component found for category:', category);
      return;
    }

    const payload: Partial<FertilizerFandA2InspectionReport> = {
      equipmentInspectionReport: {
        [reportKey]: {
          ...mapped,
          isSigned: true,
        },
      } as any,
    };
    
    // Show confirmation modal before proceeding (matching web behavior)
    setSubmitData(payload);
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = () => {
    if (submitData) {
      onNext(submitData);
    }
    setShowConfirmModal(false);
  };

  const handleCancelSubmit = () => {
    setSubmitData(undefined);
    setShowConfirmModal(false);
  };

  // Get category display name
  const getCategoryDisplayName = (category: string): string => {
    const displayNames: Record<string, string> = {
      'NPK_GRANULATED_MIXTURE': 'NPK Granulated Mixture Fertilizers',
      'AP_MICRO_NUTRIENTS': 'Micro Nutrients',
      '100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS': '100% Water Soluble Complex Fertilizers',
      '100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS': '100% Water Soluble Mixture Fertilizers',
      'BENEFICIAL_ELEMENT_FERTILIZERS': 'Beneficial Element Fertilizers',
      'STRAIGHT_PHOSPHOROUS_FERTILIZERS': 'Straight Phosphorous Fertilizers',
      'FORTIFIED_FERTILIZERS': 'Fortified Fertilizers',
      'LIQUID_FERTILIZERS': 'Liquid Fertilizers',
      'STRAIGHT_MICRO_NUTRIENTS': 'Straight Micro Nutrients',
      'STRAIGHT_NITROGENOUS_FERTILIZERS': 'Straight Nitrogenous Fertilizers',
      'STRAIGHT_POTASSIUM_FERTILIZERS': 'Straight Potassium Fertilizers',
      'STRAIGHT_SULPHUR_FERTILIZERS': 'Straight Sulphur Fertilizers',
      'HUMIC_ACID_5_POWDER': 'Humic Acid 5% Powder',
      'POTASSIUM_HUMATE_49_POWDER': 'Potassium Humate 49% Powder',
      'HUMATES_AND_FULVATES_22_LIQUID': 'Humates and Fulvates 22% Liquid',
      'HUMATES_12_5_LIQUID': 'Humates 12.5% Liquid',
      'HUMIC_ACID_51_GRANULAR': 'Humic Acid 51% Granular',
      'HUMIC_ACID_6_LIQUID': 'Humic Acid 6% Liquid',
      'HUMIC_ACID_15_GRANULAR': 'Humic Acid 15% Granular',
      'HUMIC_ACID_AND_FULVIC_ACID_2505_LIQUID': 'Humic Acid and Fulvic Acid 25.05% Liquid',
      'HUMIC_ACID_AND_FULVIC_ACID_76_POWDER': 'Humic Acid and Fulvic Acid 76% Powder',
      'ASCOPHYLLUM_NODOSUM_15_LIQUID': 'Ascophyllum Nodosum 15% Liquid',
      'SARGASSUM_TENERRIMUM_2_GRANULAR': 'Sargassum Tenerrimum 2% Granular',
      'KAPPAHYCUS_ALVAREZII_24_LIQUID': 'Kappaphycus Alvarezii 24% Liquid',
      'SARGASSUM_TENERRIMUM_10_LIQUID': 'Sargassum Tenerrimum 10% Liquid',
      'ASCOPHYLLUM_NODOSUM_7_LIQUID': 'Ascophyllum Nodosum 7% Liquid',
      'KAPPAHYCUS_ALVAREZII_7_2_LIQUID': 'Kappaphycus Alvarezii 7.2% Liquid',
      'KAPPAHYCUS_ALVAREZII_9_5_LIQUID': 'Kappaphycus Alvarezii 9.5% Liquid',
      'KAPPAPHYCUS_ALVAREZII_AND_SARGASSUM_SWARTZII_1_1_LIQUID': 'Kappaphycus Alvarezii and Sargassum Swartzii 1:1 Liquid',
      'ADHATODA_VASSICA_POWDER': 'Adhatoda Vassica Powder',
      'SPIRULINA_10_LIQUID': 'Spirulina 10% Liquid',
      'ADHATODA_VASICA_EXTRACT_2_LIQUID': 'Adhatoda Vasica Extract 2% Liquid',
      'MIXTURE_HUMIC_ACID_AMINO_ACID_VITAMINS_BIOCHEMICALS_POWDER': 'Mixture Humic Acid, Amino Acid, Vitamins & Biochemicals Powder',
      'MIXTURE_SEAWEED_ALGAL_EXTRACT_LIQUID': 'Mixture Seaweed and Algal Extract Liquid',
      'MIXTURE_SEAWEED_HUMIC_FULVIC_AMINO_VITAMINS_LIQUID': 'Mixture Seaweed, Humic, Fulvic, Amino & Vitamins Liquid',
      'MIXTURE_ANTIOXIDANT_VITAMINS_POWDER': 'Mixture Antioxidant and Vitamins Powder',
      'MIXTURE_HUMIC_SEAWEED_LIQUID': 'Mixture Humic Acid Seaweed Extract Liquid',
      'MIXTURE_HUMIC_SEAWEED_POWDER': 'Mixture Humic Acid Seaweed Extract Powder',
      'MIXTURE_HUMIC_ACID_SEAWEED_EXTRACT_GRANULES': 'Mixture Humic Acid Seaweed Extract Granules',
      'MIXTURE_BOTANICAL_SEAWEED_EXTRACT_LIQUID': 'Mixture Botanical Seaweed Extract Liquid',
      'PROTEIN_HYDROLYSATE_62_ANIMAL_LIQUID': 'Protein Hydrolysate 62% Animal Liquid',
      'PROTEIN_HYDROLYSATE_36_ANIMAL_LIQUID': 'Protein Hydrolysate 36% Animal Liquid',
      'PROTEIN_HYDROLYSATES_25_PLANT_LIQUID': 'Protein Hydrolysates 25% Plant Liquid',
      'VINASSE_RESIDUE_GLUTAMIC_ACID_18_LIQUID': 'Vinasse Residue Glutamic Acid 18% Liquid',
      'PROTEIN_HYDROLYSATE_169_PLANT_LIQUID': 'Protein Hydrolysate 16.9% Plant Liquid',
      'BACTERIAL_BIOMASS_HYDROLYSATE_AMINO_ACIDS_2_LIQUID': 'Bacterial Biomass Hydrolysate Amino Acids 2% Liquid',
      'PROTEIN_HYDROLYSATE_15_PLANT_GRANULES': 'Protein Hydrolysate 1.5% Plant Granules',
      'PROTEIN_HYDROLYSATE_625_ANIMAL_LIQUID': 'Protein Hydrolysate 62.5% Animal Liquid',
      'AMINO_ACID_LIQUID': 'Amino Acid Liquid',
      'AMINO_ACID_POWDER': 'Amino Acid Powder',
      'AMINO_ACID_GRANULES': 'Amino Acid Granules',
      'VITAMIN_LIQUID': 'Vitamin Liquid',
      'VITAMIN_POWDER': 'Vitamin Powder',
      'VITAMIN_GRANULES': 'Vitamin Granules',
      'ENZYME_LIQUID': 'Enzyme Liquid',
      'ENZYME_POWDER': 'Enzyme Powder',
      'ENZYME_GRANULES': 'Enzyme Granules',
      'BIO_CHEMICAL_LIQUID': 'Bio Chemical Liquid',
      'BIO_CHEMICAL_POWDER': 'Bio Chemical Powder',
      'BIO_CHEMICAL_GRANULES': 'Bio Chemical Granules',
      'ANTIOXIDANT_LIQUID': 'Antioxidant Liquid',
      'ANTIOXIDANT_POWDER': 'Antioxidant Powder',
      'ANTIOXIDANT_GRANULES': 'Antioxidant Granules',
      'MICROBIAL_LIQUID': 'Microbial Liquid',
      'MICROBIAL_POWDER': 'Microbial Powder',
      'MICROBIAL_GRANULES': 'Microbial Granules',
      'MICROBIAL_CELL_METHYLOCOCCUS_CAPSULATUS_1E9_POWDER': 'Microbial Cell Methylococcus Capsulatus 1E9 Powder',
      'PROTEIN_HYDROLYSATE_AMINO_ACIDS_10_PLANT_LIQUID': 'Protein Hydrolysate Amino Acids 10% Plant Liquid',
      'PROTEIN_HYDROLYSATE_AMINO_ACIDS_5_PLANT_POWDER': 'Protein Hydrolysate Amino Acids 5% Plant Powder',
      'PROTEIN_HYDROLYSATE_AMINO_ACIDS_20_PLANT_LIQUID': 'Protein Hydrolysate Amino Acids 20% Plant Liquid',
      'PROTEIN_HYDROLYSATE_27_PLANT_POWDER': 'Protein Hydrolysate 27% Plant Powder',
      'LIPO_CHITOOLIGOSACCHARIDES_E_COLI_LIQUID': 'Lipo Chitooligosaccharides E. Coli Liquid',
      'LIPASE_S_CEREVISIAE_POWDER': 'Lipase S. Cerevisiae Powder',
      'MICROBIAL_CONSORTIUM_1E7': 'Microbial Consortium 1E7',
      'BROMO_INDOL3_CARBOXALDEHYDE_1PPM_LIQUID': 'Bromo Indol3 Carboxaldehyde 1ppm Liquid',
    };
    
    return displayNames[category] || category.replaceAll('_', ' ');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingHorizontal: 24 }}>
      <Text style={styles.title}>Equipment Inspection Report for {getCategoryDisplayName(category)}</Text>
      <Text style={styles.subtitle}>
        List Of The Equipment Required<Text style={styles.required}> *</Text>
      </Text>
      
      <View style={styles.equipmentSection}>
        <Text style={styles.sectionTitle}>Equipments</Text>
        
        {fields.map((f: { key: string; title: string }) => (
          <EquipInline 
            key={f.key} 
            control={control} 
            name={f.key}
            title={f.title}
            errorMessage={getEquipmentErrorMessage(errors, f.key)}
          />
        ))}
      </View>
      
      {/* Show image uploads only for F-inspection categories */}
      {isFInspectionCategory(category) && (
        <View style={styles.imageSection}>
          <Text style={styles.sectionTitle}>Upload equipment images </Text>
          <OlmsFileUploader
            title={'Upload Image 1'}
            control={control as any}
            name={'image1' as any}
            id={applicationData.id || ''}
            label={'image1'}
            errorMessage={errors?.image1?.message as string}
            onRemove={async (docUrl: string) => {
              await handleFileRemoveForField(
                {
                  setValue: (name: string, value: unknown, options?: { shouldValidate?: boolean }) =>
                    setValue(name as any, value as any, options as any),
                  clearErrors: () => { },
                },
                `image1`,
                docUrl,
                applicationData.id || '',
                applicationData,
              );}}
          />
          <OlmsFileUploader
            title={'Upload Image 2'}
            control={control as any}
            name={'image2' as any}
            id={applicationData.id || ''}
            label={'image2'}
            errorMessage={errors?.image2?.message as string}
            onRemove={async (docUrl: string) => {
              await handleFileRemoveForField(
                {
                  setValue: (name: string, value: unknown, options?: { shouldValidate?: boolean }) =>
                    setValue(name as any, value as any, options as any),
                  clearErrors: () => { },
                },
                `image2`,

                docUrl,
                applicationData.id || '',
                applicationData,
              );}}
          />
        </View>
      )}
      
      <View style={styles.buttonContainer}>
        <OLMSFButton
          title="Next"
          onPress={handleSubmit(submit)}
          isValid={isValid}
          buttonSizeStyle={styles.nextButton}
          buttonStyle={styles.buttonText}
        />
      </View>

      <ShowModal visible={showConfirmModal} onClose={handleCancelSubmit}>
        <ConfirmLinkModal
          visible={showConfirmModal}
          text="Once submitted, you cannot make any changes to the report"
          onConfirm={handleConfirmSubmit}
          onCancel={handleCancelSubmit}
          isText={false}
        />
      </ShowModal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 0, paddingBottom: 20 },
  title: { fontSize: theme.fontSizes.olms_large, color: theme.colors.olms_dark_teal, fontWeight: 'bold', marginVertical: 10 },
  subtitle: { fontSize: theme.fontSizes.olms_medium, fontWeight: 'bold',color: theme.colors.olms_dark_teal, marginBottom: 10 },
  required: { color: '#D9534F' },
  equipmentSection: { marginTop: 10 },
  sectionTitle: { fontSize: theme.fontSizes.olms_medium, fontWeight: 'bold',color: theme.colors.olms_dark_teal, marginBottom: 10 },
  imageSection: { marginTop: 10 },
  buttonContainer: { flexDirection:'row', justifyContent:'flex-end', marginTop: 16, marginBottom: 20 },
  nextButton: { width: 130 },
  buttonText: { 
    color: theme.colors.olms_primary_white, 
    fontWeight: '600' 
  },
  errorText: { 
    fontSize: theme.fontSizes.olms_large, 
    color: theme.colors.olms_error_red, 
    fontWeight: 'bold', 
    textAlign: 'center',
    marginVertical: 20 
  },
  errorSubtext: { 
    fontSize: theme.fontSizes.olms_medium, 
    color: theme.colors.olms_dark_teal, 
    textAlign: 'center',
    marginHorizontal: 20 
  },
});