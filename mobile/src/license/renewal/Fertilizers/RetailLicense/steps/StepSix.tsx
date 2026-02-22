import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  FertilizersRetailRenewalRequiredDocs,
} from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import { useSeeds } from '../../../../../composable/seeds';
import { useLoadingSpinner } from '../../../../../shared/components/OLMSLoading';
import {
  stepSixFertilizerRetailRenewal,
} from '../../../../../../shared/utilities/document-preview/fertilizers';
import { DocumentSchemaMobile } from '../../../../../../shared/validation/schemas';
import { formStyles } from '../../../../../seeds/steps/formstyles';
import { Messages } from '../../../../../../shared/utilities/messages';
import OLMSFertilizerUpload from '../../../../../shared/components/OLMSFertizerUpload';
import OLMSButton from '../../../../../shared/components/OLMSButton';
import OLMSFButton from '../../../../../shared/components/OLMSFButton';
import { theme } from '../../../../../theme/core';
import { FertilizerRetailApplication } from '../../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { Upload } from '../../../../../../shared/interfaces/document/document.interface';
import { Document } from '../../../../../../shared/interfaces/document/document.interface';
import OLMSFileUploadItem from '../../../../../shared/components/OLMSFileUploadItem';
interface Step {
  fertilizersData: FertilizerRetailApplication;
  nextStep: (data: FertilizersRetailRenewalRequiredDocs) => void;
  prevStep: () => void;
}

const StepSix: React.FC<Step> = ({ fertilizersData, nextStep, prevStep }) => {
  const requiredDocsData =
    fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal ??
    ({} as FertilizersRetailRenewalRequiredDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const stepSixSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    memorandumOfIntimation: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    challan: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    educationQualification: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    proofOfLeaseDeed: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    formA2AndO: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    additionalDocuments: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    intimationLetterToAllDAO: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    intimationLetterToSecretary: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    intimationLetterToDirector: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    intimationLetterToSecretaryIntegratedNutrient: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    intimationLetterToDepartmentOfFertilizers: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    intimationLetterToCentralfertilizerQualityControl: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    advertisementInTwoLocal: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    detailsOfSamples: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    productWise: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    nonConviction: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    copyOfExistingFormA2: z.array(DocumentSchemaMobile).min(1, 'At least one document is required')
  });
  const responsiblepersonlength = fertilizersData?.renewalData?.renewalFormData?.praposedData?.responsiblePerson
    ? Object.keys(fertilizersData?.renewalData?.renewalFormData?.praposedData?.responsiblePerson).length
    : 0;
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
    defaultValues: {
      requestLetter: requiredDocsData.requestLetter ?? [],
      memorandumOfIntimation: requiredDocsData.memorandumOfIntimation ?? [],
      copyOfExistingFormA2: requiredDocsData.copyOfExistingFormA2 ?? [],
      responsiblePerson: requiredDocsData.responsiblePerson ?? [],
      educationQualification: requiredDocsData.educationQualification ?? [],
      proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? [],
      challan: requiredDocsData.challan ?? [],
      formA2AndO: requiredDocsData.formA2AndO ?? [],
      additionalDocuments: requiredDocsData.additionalDocuments ?? [],
      detailsOfSamples: requiredDocsData?.detailsOfSamples ?? [],
      productWise: requiredDocsData?.productWise ?? [],
      nonConviction: requiredDocsData?.nonConviction ?? [],
      intimationLetterToAllDAO: requiredDocsData.intimationLetterToAllDAO ?? [],
      intimationLetterToSecretary: requiredDocsData.intimationLetterToSecretary ?? [],
      intimationLetterToDirector: requiredDocsData.intimationLetterToDirector ?? [],
      intimationLetterToSecretaryIntegratedNutrient: requiredDocsData.intimationLetterToSecretaryIntegratedNutrient ?? [],
      intimationLetterToDepartmentOfFertilizers: requiredDocsData.intimationLetterToDepartmentOfFertilizers ?? [],
      intimationLetterToCentralfertilizerQualityControl: requiredDocsData.intimationLetterToCentralfertilizerQualityControl ?? [],
      advertisementInTwoLocal: requiredDocsData.advertisementInTwoLocal ?? [],
    },
  });

  useEffect(() => {
    const defaultValues = {
      requestLetter: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.requestLetter ?? [],
      memorandumOfIntimation: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.memorandumOfIntimation ?? [],
      copyOfExistingFormA2: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.copyOfExistingFormA2 ?? [],
      responsiblePerson: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.responsiblePerson ?? [],
      educationQualification: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.educationQualification ?? [],
      proofOfLeaseDeed: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.proofOfLeaseDeed ?? [],
      challan: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.challan ?? [],
      formA2AndO: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.formA2AndO ?? [],
      additionalDocuments: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.additionalDocuments ?? [],
      detailsOfSamples: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.detailsOfSamples ?? [],
      productWise: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.productWise ?? [],
      nonConviction: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.nonConviction ?? [],
      intimationLetterToAllDAO: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.intimationLetterToAllDAO ?? [],
      intimationLetterToSecretary: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.intimationLetterToSecretary ?? [],
      intimationLetterToDirector: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.intimationLetterToDirector ?? [],
      intimationLetterToSecretaryIntegratedNutrient: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.intimationLetterToSecretaryIntegratedNutrient ?? [],
      intimationLetterToDepartmentOfFertilizers: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.intimationLetterToDepartmentOfFertilizers ?? [],
      intimationLetterToCentralfertilizerQualityControl: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.intimationLetterToCentralfertilizerQualityControl ?? [],
      advertisementInTwoLocal: fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal?.advertisementInTwoLocal ?? [],
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [fertilizersData?.renewalData?.renewalFormData?.requiredDocsForRetailRenewal, reset]);

  const handleDocumentUpload = async (
    field: keyof FertilizersRetailRenewalRequiredDocs,
    file: Upload,
  ) => {
    if (!file || !fertilizersData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(fertilizersData?.id, file);
      if (res && res[field]) {
        const newDocs = res[field].map(({ name, id, url }: Document) => ({ name, id, url }));
        const existingDocs = watch(field) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(field, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof FertilizersRetailRenewalRequiredDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(field) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedFormData: FertilizerRetailApplication = {
        ...fertilizersData,
        formData: {
          ...fertilizersData.formData,
          fertilizersRetailRequiredDocs: {
            ...fertilizersData.formData.fertilizersRetailRequiredDocs,
            [field]: docs.reduce((acc: Document[], doc) => {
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

  const handleStepSix = async (data: FertilizersRetailRenewalRequiredDocs) => {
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
          <OLMSFertilizerUpload
            control={control}
            text="Memorandum of intimation in Form D duly signed by the Applicant (The Applicant name should be one whose name is in GST)"
            name="memorandumOfIntimation"
            label="memorandumOfIntimation"
            handleSelectFile={(upload) =>
              handleDocumentUpload("memorandumOfIntimation", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("memorandumOfIntimation", name)
            }
            errorMessage={
              errors.memorandumOfIntimation?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Person responsible for dealing with legal tangles and compliance with the order of FCO 1985"
            name="responsiblePerson"
            label="responsiblePerson"
            handleSelectFile={(upload) =>
              handleDocumentUpload("responsiblePerson", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("responsiblePerson", name)
            }
            errorMessage={
              errors.responsiblePerson?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Educational Qualification certificate of the Applicant/ Person Responsible"
            name="educationQualification"
            label="educationQualification"
            handleSelectFile={(upload) =>
              handleDocumentUpload("educationQualification", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("educationQualification", name)
            }
            errorMessage={
              errors.educationQualification?.message
            }
            requiredDocs={responsiblepersonlength}
          />
          <OLMSFertilizerUpload
            control={control}
            text="Proof of lease deed or rental deed of Sale point and Godowns"
            name="proofOfLeaseDeed"
            label="proofOfLeaseDeed"
            handleSelectFile={(upload) =>
              handleDocumentUpload("proofOfLeaseDeed", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("proofOfLeaseDeed", name)
            }
            errorMessage={
              errors.proofOfLeaseDeed?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Challan for Rs. 5,000/-"
            name="challan"
            label="challan"
            handleSelectFile={(upload) =>
              handleDocumentUpload("challan", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("challan", name)
            }
            errorMessage={
              errors.challan?.message
            }
          />

          <OLMSFertilizerUpload
            control={control}
            text="Form A2 and O (If the Source of supply is from other then the AP State the form F/A2 and O should be duly Notarized)"
            name="formA2AndO"
            label="formA2AndO"
            handleSelectFile={(upload) =>
              handleDocumentUpload("formA2AndO", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("formA2AndO", name)
            }
            errorMessage={
              errors.formA2AndO?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Additional documents like GST of the Firm, Aadhar of the Applicant"
            name="additionalDocuments"
            label="additionalDocuments"
            handleSelectFile={(upload) =>
              handleDocumentUpload("additionalDocuments", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("additionalDocuments", name)
            }
            errorMessage={
              errors.additionalDocuments?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Intimation Letter To All DAO"
            name="intimationLetterToAllDAO"
            label="intimationLetterToAllDAO"
            handleSelectFile={(upload) =>
              handleDocumentUpload("intimationLetterToAllDAO", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("intimationLetterToAllDAO", name)
            }
            errorMessage={
              errors.intimationLetterToAllDAO?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Intimation Letter to Secretary"
            name="intimationLetterToSecretary"
            label="intimationLetterToSecretary"
            handleSelectFile={(upload) =>
              handleDocumentUpload("intimationLetterToSecretary", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("intimationLetterToSecretary", name)
            }
            errorMessage={
              errors.intimationLetterToSecretary?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Intimation Letter to Director"
            name="intimationLetterToDirector"
            label="intimationLetterToDirector"
            handleSelectFile={(upload) =>
              handleDocumentUpload("intimationLetterToDirector", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("intimationLetterToDirector", name)
            }
            errorMessage={
              errors.intimationLetterToDirector?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Intimation Letter to Secretary Integrated Nutrient"
            name="intimationLetterToSecretaryIntegratedNutrient"
            label="intimationLetterToSecretaryIntegratedNutrient"
            handleSelectFile={(upload) =>
              handleDocumentUpload("intimationLetterToSecretaryIntegratedNutrient", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("intimationLetterToSecretaryIntegratedNutrient", name)
            }
            errorMessage={
              errors.intimationLetterToSecretaryIntegratedNutrient?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Intimation Letter to Department of Fertilizers"
            name="intimationLetterToDepartmentOfFertilizers"
            label="intimationLetterToDepartmentOfFertilizers"
            handleSelectFile={(upload) =>
              handleDocumentUpload("intimationLetterToDepartmentOfFertilizers", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("intimationLetterToDepartmentOfFertilizers", name)
            }
            errorMessage={
              errors.intimationLetterToDepartmentOfFertilizers?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Intimation Letter to Central Fertilizer Quality Control"
            name="intimationLetterToCentralfertilizerQualityControl"
            label="intimationLetterToCentralfertilizerQualityControl"
            handleSelectFile={(upload) =>
              handleDocumentUpload("intimationLetterToCentralfertilizerQualityControl", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("intimationLetterToCentralfertilizerQualityControl", name)
            }
            errorMessage={
              errors.intimationLetterToCentralfertilizerQualityControl?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Advertisement in Two Local Newspaper"
            name="advertisementInTwoLocal"
            label="advertisementInTwoLocal"
            handleSelectFile={(upload) =>
              handleDocumentUpload("advertisementInTwoLocal", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("advertisementInTwoLocal", name)
            }
            errorMessage={
              errors.advertisementInTwoLocal?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Request Letter"
            name="requestLetter"
            label="requestLetter"
            handleSelectFile={(upload) =>
              handleDocumentUpload("requestLetter", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("requestLetter", name)
            }
            errorMessage={
              errors.requestLetter?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Details Of Samples"
            name="detailsOfSamples"
            label="detailsOfSamples"
            handleSelectFile={(upload) =>
              handleDocumentUpload("detailsOfSamples", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("detailsOfSamples", name)
            }
            errorMessage={
              errors.detailsOfSamples?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Product Wise"
            name="productWise"
            label="productWise"
            handleSelectFile={(upload) =>
              handleDocumentUpload("productWise", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("productWise", name)
            }
            errorMessage={
              errors.productWise?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Non Conviction"
            name="nonConviction"
            label="nonConviction"
            handleSelectFile={(upload) =>
              handleDocumentUpload("nonConviction", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("nonConviction", name)
            }
            errorMessage={
              errors.nonConviction?.message
            }
          />
          <OLMSFertilizerUpload
            control={control}
            text="Copy Of Existing FormA2"
            name="copyOfExistingFormA2"
            label="copyOfExistingFormA2"
            handleSelectFile={(upload) =>
              handleDocumentUpload("copyOfExistingFormA2", upload)
            }
            handleRemoveFile={(name) =>
              handleRemove("copyOfExistingFormA2", name)
            }
            errorMessage={
              errors.copyOfExistingFormA2?.message
            }
          />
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
          onPress={handleSubmit(
            (data) => handleStepSix(data as unknown as FertilizersRetailRenewalRequiredDocs),
            handleStepSixError,
          )}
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
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
  },
});

export default StepSix;
