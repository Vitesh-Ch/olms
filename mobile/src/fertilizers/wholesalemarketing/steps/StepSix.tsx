import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { Upload, Document } from '../../../../shared/interfaces/document/document.interface';
// Removed unused ManufacturingFLicence and manufacturing F docs imports for wholesale
import { FertilizersWholesaleApplication } from '../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersWholesaleRequiredDocs } from '../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleRequiredDocs.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { useSeeds } from '../../../composable/seeds';
import { formStyles } from '../../../seeds/steps/formstyles';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFertilizerUpload from '../../../shared/components/OLMSFertizerUpload';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSFButton from '../../../shared/components/OLMSFButton';
// import OLMSFertilizerUpload from '../../../shared/components/OLMSFileUploadItem';
// No category fetching needed; we compare selected subcategory names from application (web parity)

interface Step {
  fertilizersApplication: FertilizersWholesaleApplication;
  nextStep: (data: FertilizersWholesaleRequiredDocs) => void;
  prevStep: () => void;
}

const StepSix: React.FC<Step> = ({ fertilizersApplication, nextStep, prevStep }) => {
  const requiredDocsData =
    fertilizersApplication?.formData?.requiredDocsForWholesale ??
    ({} as FertilizersWholesaleRequiredDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const responsiblepersonlength = fertilizersApplication?.formData?.responsiblePerson
    ? Object.keys(fertilizersApplication.formData.responsiblePerson).length
    : 0;
    
  // Web checks selected subcategory NAME directly; mirror that logic here
  const showAdditionalDocs = Array.isArray(fertilizersApplication?.formData?.importedProducts)
    ? (fertilizersApplication.formData.importedProducts as any[]).some((p) => {
      console.log('names: ', p?.importCategory?.chooseFertilizerCategory)
        const name = String(p?.importCategory?.chooseFertilizerCategory ?? '');
        return name === '100% Water Soluble Mixture Fertilizers';
      })
    : false;

  console.log('importedproducts water solibilitycheck', showAdditionalDocs);

  const getSchema = (requireIntimation: boolean) => z.object({
    requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    memorandomOfIntimation: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    proofOfLeaseDeed: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    additionalDocuments: z.array(DocumentSchemaMobile).optional(),
    ...(requireIntimation
      ? {
          intimationLetterToAllDAO: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
          intimationLetterToSecretary: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
          intimationLetterToDirector: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
          intimationLetterToSecretaryIntegratedNutrient: z
            .array(DocumentSchemaMobile)
            .min(1, 'At least one document is required'),
          intimationLetterToDepartmentOfFertilizers: z
            .array(DocumentSchemaMobile)
            .min(1, 'At least one  document is required'),
          intimationLetterToCentralfertilizerQualityControl: z
            .array(DocumentSchemaMobile)
            .min(1, 'At least one document is required'),
          AdvertisementInTwoLocal: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
        }
      : {
          intimationLetterToAllDAO: z.array(DocumentSchemaMobile).optional(),
          intimationLetterToSecretary: z.array(DocumentSchemaMobile).optional(),
          intimationLetterToDirector: z.array(DocumentSchemaMobile).optional(),
          intimationLetterToSecretaryIntegratedNutrient: z.array(DocumentSchemaMobile).optional(),
          intimationLetterToDepartmentOfFertilizers: z.array(DocumentSchemaMobile).optional(),
          intimationLetterToCentralfertilizerQualityControl: z.array(DocumentSchemaMobile).optional(),
          AdvertisementInTwoLocal: z.array(DocumentSchemaMobile).optional(),
        }),
  });
  type StepSixField =
    | 'requestLetter'
    | 'memorandomOfIntimation'
    | 'responsiblePerson'
    | 'proofOfLeaseDeed'
    | 'additionalDocuments'
    | 'intimationLetterToAllDAO'
    | 'intimationLetterToSecretary'
    | 'intimationLetterToDirector'
    | 'intimationLetterToSecretaryIntegratedNutrient'
    | 'intimationLetterToDepartmentOfFertilizers'
    | 'intimationLetterToCentralfertilizerQualityControl'
    | 'AdvertisementInTwoLocal';


  const {
    control,
    handleSubmit,
    formState: { errors ,isValid},
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: (values, ctx, opts) => zodResolver(getSchema(showAdditionalDocs))(values, ctx, opts),
    mode: 'all',
    defaultValues: {
      requestLetter: requiredDocsData.requestLetter ?? [],
      memorandomOfIntimation: requiredDocsData.memorandomOfIntimation ?? [],
      proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? [],
      responsiblePerson: requiredDocsData.responsiblePerson ?? [],
      additionalDocuments: requiredDocsData.additionalDocuments ?? [],
      intimationLetterToAllDAO: requiredDocsData.intimationLetterToAllDAO ?? [],
      intimationLetterToSecretary: requiredDocsData.intimationLetterToSecretary ?? [],
      intimationLetterToDirector: requiredDocsData.intimationLetterToDirector ?? [],
      intimationLetterToSecretaryIntegratedNutrient:
        requiredDocsData.intimationLetterToSecretaryIntegratedNutrient ?? [],
      intimationLetterToDepartmentOfFertilizers:
        requiredDocsData.intimationLetterToDepartmentOfFertilizers ?? [],
      intimationLetterToCentralfertilizerQualityControl:
        requiredDocsData.intimationLetterToCentralfertilizerQualityControl ?? [],
      AdvertisementInTwoLocal: requiredDocsData.AdvertisementInTwoLocal ?? [],
    },
  });

  useEffect(() => {
    const newValues = {
      requestLetter:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.requestLetter ?? [],
      memorandomOfIntimation:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.memorandomOfIntimation ?? [],
      proofOfLeaseDeed:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.proofOfLeaseDeed ?? [],
      responsiblePerson:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.responsiblePerson ?? [],
      additionalDocuments:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.additionalDocuments ?? [],
      intimationLetterToAllDAO:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.intimationLetterToAllDAO ??
        [],
      intimationLetterToSecretary:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.intimationLetterToSecretary ??
        [],
      intimationLetterToDirector:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.intimationLetterToDirector ??
        [],
      intimationLetterToSecretaryIntegratedNutrient:
        fertilizersApplication?.formData?.requiredDocsForWholesale
          ?.intimationLetterToSecretaryIntegratedNutrient ?? [],
      intimationLetterToDepartmentOfFertilizers:
        fertilizersApplication?.formData?.requiredDocsForWholesale
          ?.intimationLetterToDepartmentOfFertilizers ?? [],
      intimationLetterToCentralfertilizerQualityControl:
        fertilizersApplication?.formData?.requiredDocsForWholesale
          ?.intimationLetterToCentralfertilizerQualityControl ?? [],
      AdvertisementInTwoLocal:
        fertilizersApplication?.formData?.requiredDocsForWholesale?.AdvertisementInTwoLocal ?? [],
    };
    reset(newValues);
  }, [fertilizersApplication?.formData?.requiredDocsForWholesale, reset]);
  const handleDocumentUpload = async (
    field: StepSixField,
    file: Upload,
  ) => {
    if (!file || !fertilizersApplication?.id) {
      return;
    }

    showLoading();
    try {
      const res = await fileUpload(fertilizersApplication?.id, file);
      if (res && (res as any)[field]) {
        const newDocs = ((res as any)[field] as Document[]).map(({ name, id, url }: Document) => ({ name, id, url }));
        const existingDocs = (watch(field as any) as Document[]) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(field as any, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (label: StepSixField, fileName: string) => {
    try {
      showLoading();
      const docs = (watch(label as any) as Document[]) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedApplication: any = {
        ...fertilizersApplication,
        formData: {
          ...fertilizersApplication.formData,
      requiredDocsForWholesale: {
        ...fertilizersApplication.formData.requiredDocsForWholesale,
            [label]: docs.reduce((acc: Document[], doc) => {
              if (doc.name === fileName) {
                return acc;
              } else {
                return [...acc, doc];
              }
            }, [] as Document[]),
          },
        },
      };
      if (docToRemove && fertilizersApplication.id)
        await deleteUploadFile(docToRemove.url, fertilizersApplication.id, updatedApplication);

      setValue(
        `${label}`,
        docs.filter((doc) => doc.name !== fileName),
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

  const handleStepSix = (data: Partial<FertilizersWholesaleRequiredDocs>) => {
    console.log(' step 6 data', JSON.stringify(data));
    nextStep(data as FertilizersWholesaleRequiredDocs);
  };
  const handleValidation = (errors: unknown) => {
    console.log('errors for step one', JSON.stringify(errors));
  };
  return (
    <View style={{ padding: 20 }}>
      <View style={formStyles.sixth_form_head}>
        <View style={formStyles.header_view}>
          <Text style={formStyles.sixth_header_text}>
            {Messages.ApplicantFormMessages.six_header_text}
          </Text>
          <Text style={formStyles.asterisk}>{Messages.ApplicantFormMessages.asterisk}</Text>
        </View>
        <View>
          <OLMSFertilizerUpload
            control={control}
            name="requestLetter"
            text='Request Letter by the Applicant'
            label="requestLetter"
            handleSelectFile={(upload) => handleDocumentUpload('requestLetter', upload)}
            handleRemoveFile={(name) => handleRemove('requestLetter', name)}
            errorMessage={errors.requestLetter?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="memorandomOfIntimation"
            text='Memorandum of intimation in Form D duly signed by the Applicant (The Applicant name should be one whose name is in GST)'
            label="memorandomOfIntimation"
            handleSelectFile={(upload) => handleDocumentUpload('memorandomOfIntimation', upload)}
            handleRemoveFile={(name) => handleRemove('memorandomOfIntimation', name)}
            errorMessage={errors.memorandomOfIntimation?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="responsiblePerson"
            text='Person responsible for dealing with legal tangles and compliance with the order of FCO 1985 (To be signed by the Authorized person whose name is in GST and Person Responsible as well)'
            label="responsiblePerson"
            handleSelectFile={(upload) => handleDocumentUpload('responsiblePerson', upload)}
            handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
            errorMessage={errors.responsiblePerson?.message}
            requiredDocs={responsiblepersonlength}
          />
          <OLMSFertilizerUpload
            control={control}
            name="proofOfLeaseDeed"
            text='Proof of lease deed or rental deed (Should submit the proof of owner ship like house tax receipt of the Owner) The lease deed should be included in the GST. The lease deed should be between the Owner and the Authorized person whose name is in GST'
            label="proofOfLeaseDeed"
            handleSelectFile={(upload) => handleDocumentUpload('proofOfLeaseDeed', upload)}
            handleRemoveFile={(name) => handleRemove('proofOfLeaseDeed', name)}
            errorMessage={errors.proofOfLeaseDeed?.message}
          />

          <OLMSFertilizerUpload
            control={control}
            name="additionalDocuments"
            text="Additional documents (if any)"
            label="additionalDocuments"
            handleSelectFile={(upload) => handleDocumentUpload('additionalDocuments', upload)}
            handleRemoveFile={(name) => handleRemove('additionalDocuments', name)}
            errorMessage={errors.additionalDocuments?.message}
          />

          {/* Conditional intimation documents - only show when 100% Water Soluble Mixture Fertilizers is selected */}
          {showAdditionalDocs && (
            <>
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToAllDAO"
                text="Intimation letters to All DAOs, District collectors"
                label="intimationLetterToAllDAO"
                handleSelectFile={(upload) => handleDocumentUpload('intimationLetterToAllDAO', upload)}
                handleRemoveFile={(name) => handleRemove('intimationLetterToAllDAO', name)}
                errorMessage={errors.intimationLetterToAllDAO?.message}
              />
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToSecretary"
                text="Intimation letter to Secretary Agriculture or Horticulture of the concerned State"
                label="intimationLetterToSecretary"
                handleSelectFile={(upload) => handleDocumentUpload('intimationLetterToSecretary', upload)}
                handleRemoveFile={(name) => handleRemove('intimationLetterToSecretary', name)}
                errorMessage={errors.intimationLetterToSecretary?.message}
              />
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToDirector"
                text="Intimation letter to Director of Agriculture or Horticulture of the Concerned State"
                label="intimationLetterToDirector"
                handleSelectFile={(upload) => handleDocumentUpload('intimationLetterToDirector', upload)}
                handleRemoveFile={(name) => handleRemove('intimationLetterToDirector', name)}
                errorMessage={errors.intimationLetterToDirector?.message}
              />
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToSecretaryIntegratedNutrient"
                text="Intimation letter to Joint Secretary Integrated Nutrient Management, Department of Agriculture, Cooperation and Farmers Welfare, Ministry of Agriculture and Farmers welfare, Krishi Bhavan, New Delhi"
                label="intimationLetterToSecretaryIntegratedNutrient"
                handleSelectFile={(upload) => handleDocumentUpload('intimationLetterToSecretaryIntegratedNutrient', upload)}
                handleRemoveFile={(name) => handleRemove('intimationLetterToSecretaryIntegratedNutrient', name)}
                errorMessage={errors.intimationLetterToSecretaryIntegratedNutrient?.message}
              />
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToDepartmentOfFertilizers"
                text="Intimation letter to Joint Secretary, Department of Fertilizers, Ministry of Chemicals and Fertilizers, Krishi Bhavan, New Delhi"
                label="intimationLetterToDepartmentOfFertilizers"
                handleSelectFile={(upload) => handleDocumentUpload('intimationLetterToDepartmentOfFertilizers', upload)}
                handleRemoveFile={(name) => handleRemove('intimationLetterToDepartmentOfFertilizers', name)}
                errorMessage={errors.intimationLetterToDepartmentOfFertilizers?.message}
              />
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToCentralfertilizerQualityControl"
                text="Intimation letter to Director, Central fertilizer Quality Control and Training Institute, Faridabad"
                label="intimationLetterToCentralfertilizerQualityControl"
                handleSelectFile={(upload) => handleDocumentUpload('intimationLetterToCentralfertilizerQualityControl', upload)}
                handleRemoveFile={(name) => handleRemove('intimationLetterToCentralfertilizerQualityControl', name)}
                errorMessage={errors.intimationLetterToCentralfertilizerQualityControl?.message}
              />
              <OLMSFertilizerUpload
                control={control}
                name="AdvertisementInTwoLocal"
                text="Advertisement in two local newspapers"
                label="AdvertisementInTwoLocal"
                handleSelectFile={(upload) => handleDocumentUpload('AdvertisementInTwoLocal', upload)}
                handleRemoveFile={(name) => handleRemove('AdvertisementInTwoLocal', name)}
                errorMessage={errors.AdvertisementInTwoLocal?.message}
              />
            </>
          )}
          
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
        <OLMSFButton
          title="Next"
          onPress={handleSubmit(handleStepSix, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
          isValid={isValid}
        />
      </View>
    </View>
  );
};

export default StepSix;
