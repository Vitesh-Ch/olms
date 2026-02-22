import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View,Platform } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FertilizerRetailApplication } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersRetailRequiredDocs } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailRequiredDocs.interface';
import { stepSixFertilizerRetail } from '../../../../shared/utilities/document-preview/fertilizers';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { formStyles } from '../../../seeds/steps/formstyles';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSFileUploadItem from '../../../shared/components/OLMSFertizerUpload';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import { theme } from '../../../theme/core';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import OLMSFertilizerUpload from '../../../shared/components/OLMSFertizerUpload';
import { Document } from '../../../../shared/interfaces/document/document.interface';
interface Step {
  fertilizersData: FertilizerRetailApplication;
  nextStep: (data: FertilizersRetailRequiredDocs) => void;
  prevStep: () => void;
}


const RetailStepSeven: React.FC<Step> = ({ fertilizersData, nextStep, prevStep }) => {
  const requiredDocsData =
    fertilizersData?.formData?.fertilizersRetailRequiredDocs ??
    ({} as FertilizersRetailRequiredDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const isWaterSolubleMixture = fertilizersData.formData?.importedProducts?.some((product) => 
    product.importCategory.chooseFertilizerCategory === '100% Water Soluble Mixture Fertilizers'
  ) || false;


  // Define the base document list (matching web RetailLicence[0].newManufacturingA2Licence)
  const baseDocumentList = [
    { key: 'requestLetter', text: 'Request Letter by the Applicant' },
    { key: 'memorandomOfIntimation', text: 'Memorandum of intimation in Form D duly signed by the Applicant (The Applicant name should be one whose name is in GST)' },
    { key: 'responsiblePerson', text: 'Person responsible for dealing with legal tangles and compliance with the order of FCO 1985' },
    { key: 'qualificatinDoc', text: 'Educational Qualification certificate of the Applicant/ Person Responsible' },
    { key: 'appointmentLetter', text: 'Appointment Letter' },
    { key: 'proofOfLeaseDeed', text: 'Proof of lease deed or rental deed (Should submit the proof of ownership like house tax receipt of the Owner). The lease deed should be included in the GST. The lease deed should be between the Owner and the Authorized person whose name is in GST' },
    { key: 'additionalDocuments', text: 'Additional documents like GST of the Firm, Aadhar of the Applicant' },
    { key: 'intimationLetterToAllDAO', text: 'Intimation letters to All DAOs, District collectors' },
    { key: 'intimationLetterToSecretary', text: 'Intimation letter to Secretary Agriculture or Horticulture of the concerned State' },
    { key: 'intimationLetterToDirector', text: 'Intimation letter to Director of Agriculture or Horticulture of the Concerned State' },
    { key: 'intimationLetterToSecretaryIntegratedNutrient', text: 'Intimation letter to Joint Secretary Integrated Nutrient Management, Department of Agriculture, Cooperation and Farmers Welfare, Ministry of Agriculture and Farmers welfare, Krishi Bhavan, New Delhi' },
    { key: 'intimationLetterToDepartmentOfFertilizers', text: 'Intimation letter to Joint Secretary, Department of Fertilizers, Ministry of Chemicals and Fertilizers, Krishi Bhavan, New Delhi' },
    { key: 'intimationLetterToCentralfertilizerQualityControl', text: 'Intimation letter to Director, Central fertilizer Quality Control and Training Institute, Faridabad' },
    { key: 'AdvertisementInTwoLocal', text: 'Advertisement in Two Local Newspaper' },
  ];

  // Filter documents based on water soluble mixture (matching web logic)
  const requiredDocsList = useMemo(() => {
    if (isWaterSolubleMixture) {
      return baseDocumentList;
    }
    // Exclude documents with IDs 9, 10, 11, 12, 13, 14, 15 (matching web excludedIds)
    const excludedKeys = ['qualificatinDoc', 'appointmentLetter', 'formA2OandO', 'intimationLetterToAllDAO', 'intimationLetterToSecretary', 'intimationLetterToDirector', 'intimationLetterToSecretaryIntegratedNutrient'];
    return baseDocumentList.filter((doc) => !excludedKeys.includes(doc.key));
  }, [isWaterSolubleMixture]);

  // Dynamic schema based on required documents
  const createDynamicSchema = () => {
    const schemaFields: Record<string, any> = {};
    
    requiredDocsList.forEach(({ key }) => {
      if (key === 'responsiblePerson') {
        // For responsiblePerson, use dynamic count
        const count = fertilizersData?.formData?.responsiblePerson?.length || 0;
        schemaFields[key] = z.array(DocumentSchemaMobile).min(count, `At least ${count} document(s) required`);
      } else {
        schemaFields[key] = z.array(DocumentSchemaMobile).min(1, 'At least one document is required');
      }
    });
    
    return z.object(schemaFields);
  };

  const stepSixSchema = createDynamicSchema();
  const responsiblepersonlength = fertilizersData?.formData?.responsiblePerson
    ? Object.keys(fertilizersData.formData.responsiblePerson).length
    : 0;
  // Create dynamic default values based on required documents
  const createDefaultValues = useMemo(() => {
    const defaultValues: Record<string, any> = {};
    
    requiredDocsList.forEach(({ key }) => {
      defaultValues[key] = requiredDocsData[key as keyof FertilizersRetailRequiredDocs] ?? [];
    });
    
    return defaultValues;
  }, [requiredDocsList, requiredDocsData]);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(stepSixSchema),
    mode: 'all',
    defaultValues: createDefaultValues,
  });

  useEffect(() => {
    reset(createDefaultValues);
  }, [fertilizersData?.formData?.fertilizersRetailRequiredDocs, reset, createDefaultValues]);

  // const handleDocumentUpload = async (field: keyof FertilizersRetailRequiredDocs, file: Upload) => {
  //   if (!file || !fertilizersData?.id) return;

  //   showLoading();
  //   try {
  //     const res = await fileUpload(fertilizersData.id, file);
  //     if (res && (res[field])) {
  //       const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
  //       const existingDocs = watch(`fertilizersRetailRequiredDocs.${field}`) || [];
  //       const updatedDocs = [...existingDocs, ...newDocs].filter(
  //         (doc, index, self) => index === self.findIndex((d) => d.id === doc.id),
  //       );

  //       setValue(`fertilizersRetailRequiredDocs.${field}`, updatedDocs, {
  //         shouldValidate: true,
  //       });
  //     }
  //   } catch (error) {
  //     console.error('Upload error:', error);
  //   } finally {
  //     hideLoading();
  //   }
  // };
  const handleDocumentUpload = async (field: keyof FertilizersRetailRequiredDocs, file: Upload) => {
    if (!file || !fertilizersData?.id) {
      return;
    }

    showLoading();
    try {
      const res = await fileUpload(fertilizersData?.id, file);
      if (res && res[field]) {
        const newDocs = res[field].map(({ name, id, url }: Document) => ({ name, id, url }));
        const existingDocs = watch(field as keyof typeof stepSixSchema.shape) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(field as keyof typeof stepSixSchema.shape, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };
  const handleRemove = async (field: keyof FertilizersRetailRequiredDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(field as keyof typeof stepSixSchema.shape) || [];
      const docToRemove = docs.find((doc: Document) => doc.name === fileName);

      const updatedFormData: FertilizerRetailApplication = {
        ...fertilizersData,
        formData: {
          ...fertilizersData.formData,
          fertilizersRetailRequiredDocs: {
            ...fertilizersData.formData.fertilizersRetailRequiredDocs,
            [field]: docs.reduce((acc: Document[], doc: Document) => {
              if (doc.name === fileName) {
                return acc;
              } else {
                return [...acc, doc];
              }
            }, [] as Document[]),
          },
        },
      };
      if (docToRemove && fertilizersData.id)
        await deleteUploadFile(docToRemove.url, fertilizersData.id, updatedFormData);

      setValue(
        `${field}`,
        docs.filter((doc: Document) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleStepSix = async (data: FertilizersRetailRequiredDocs) => {
    console.log(' step 6 data', JSON.stringify(data));
    nextStep(data);
  };

  const handleStepSixError = (errors: unknown) => {
    console.log('handleStepSixError', JSON.stringify(errors));
  };

  return (
    <View style={formStyles.sixth_form_head}>
      <View style={formStyles.sixth_form}>
        <View style={formStyles.header_view}>
          <Text style={formStyles.sixth_header_text}>
            {Messages.ApplicantFormMessages.six_header_text}
          </Text>
          <Text style={formStyles.asterisk}>{Messages.ApplicantFormMessages.asterisk}</Text>
        </View>
        <View>
          {requiredDocsList.map(({ key, text }) => {
            // Get dynamic count for responsiblePerson (matching web logic)
            const count = key === 'responsiblePerson' ? responsiblepersonlength : undefined;
            
            return (
          <OLMSFertilizerUpload
                key={key}
            control={control}
                text={text}
                name={key}
                label={key}
            handleSelectFile={(upload) =>
                  handleDocumentUpload(key as keyof FertilizersRetailRequiredDocs, upload)
            }
            handleRemoveFile={(name) =>
                  handleRemove(key as keyof FertilizersRetailRequiredDocs, name)
            }
                errorMessage={
                  (errors[key as keyof typeof errors] as any)?.message
                }
                {...(count !== undefined && { requiredDocs: count })}
              />
            );
          })}
        </View>
      </View>
      <View style={formStyles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        {/* <OLMSButton
          title="Preview"
          onPress={handleSubmit(
            (data) => handleStepSeven(data as unknown as RequiredDocsForA2License),
            handleStepSevenError,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        /> */}
        <OLMSFButton
          title="Preview"
          onPress={handleSubmit(handleStepSix, handleStepSixError)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.nextButton}
          isValid={isValid}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  buttonSize: {
    width: 120,
  },
  nextButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -10,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default RetailStepSeven;
