import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSeeds } from '../../../../composable/seeds';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import { Upload, Document } from '../../../../../shared/interfaces/document/document.interface';
import { formStyles } from '../../../../seeds/steps/formstyles';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import {
  RequiredDocsForA2License,
} from '../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { theme } from '../../../../theme/core';
import OLMSFertilizerUpload from '../../../../shared/components/OLMSFertizerUpload';

interface Step {
  fertilizersData: FertilizerManufacturingA2LicenseApplication;
  nextStep: (data: RequiredDocsForA2License) => void;
  prevStep: () => void;
}

const StepSeven: React.FC<Step> = ({ fertilizersData, nextStep, prevStep }) => {
  const requiredDocsData =
    fertilizersData?.formData?.requiredDocsForA2License ?? ({} as RequiredDocsForA2License);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const responsiblepersonlength = fertilizersData?.formData?.responsiblePerson
    ? Object.keys(fertilizersData?.formData?.responsiblePerson).length
    : 0;

  const chemistersonlength = fertilizersData?.formData?.chemistDetails
    ? Object.keys(fertilizersData?.formData?.chemistDetails).length
    : 0;
  const storageAddressCount = Array.isArray(fertilizersData?.formData?.storageAddress)
    ? fertilizersData.formData.storageAddress.length
    : 0;

  // console.log('step7', fertilizersData?.formData?.productDetails[0]?.nameOfProduct);
  // console.log(
  //   'step 3 imported products',
  //   fertilizersData?.formData?.importedProducts?.importCategory,
  // );
  const normalize = (val?: string) => (val || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();
  
  
  const shouldShowExtraDocs =
    (fertilizersData?.formData?.productDetails?.some(
      (product) => normalize(product.nameOfProduct) === '100watersolublemixturefertilizers',
    ) ?? false) ||
    (Array.isArray(fertilizersData?.formData?.importedProducts)
      ? fertilizersData.formData.importedProducts.some(
          (p) => normalize(p?.importCategory?.chooseFertilizerCategory) === '100watersolublemixturefertilizers',
        )
      : false);
  console.log('shouldShowExtraDocs', fertilizersData?.formData?.productDetails,shouldShowExtraDocs);
  const stepSevenSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    memorandumFormD: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    chemistDetailsDoc: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    proofOfLeaseDeed: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    copyOfSSICertificate: z
      .array(DocumentSchemaMobile)
      .min(1, 'At least one document is required'),

    listofLabEquipment: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    listOfProductsToBeManufactured: z
      .array(DocumentSchemaMobile)
      .min(1, 'At least one document is required'),
    listOfSourceOfRawMaterial: z
      .array(DocumentSchemaMobile)
      .min(1, 'At least one document is required'),
    chemistAppointment: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    additionalDocuments: z.array(DocumentSchemaMobile).optional(),
    ...(shouldShowExtraDocs && {
      intimationLetterToAllDAO: z
        .array(DocumentSchemaMobile)
        .min(1, 'intimationLetterToAllDAO is Required'),
      intimationLetterToSecretary: z
        .array(DocumentSchemaMobile)
        .min(1, 'intimationLetterToSecretary Required'),
      intimationLetterToDirector: z
        .array(DocumentSchemaMobile)
        .min(1, 'intimationLetterToDirector Required'),
      intimationLetterToSecretaryIntegratedNutrient: z
        .array(DocumentSchemaMobile)
        .min(1, 'intimationLetterToSecretaryIntegratedNutrient Required'),
      intimationLetterToDepartmentOfFertilizers: z
        .array(DocumentSchemaMobile)
        .min(1, 'intimationLetterToDepartmentOfFertilizers Required'),
      intimationLetterToCentralfertilizerQualityControl: z
        .array(DocumentSchemaMobile)
        .min(1, 'intimationLetterToCentralfertilizerQualityControl Required'),
      advertisementInTwoLocal: z
        .array(DocumentSchemaMobile)
        .min(1, 'AdvertisementInTwoLocal Required'),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(stepSevenSchema),
    mode: 'all',
    defaultValues: {
      requestLetter: requiredDocsData.requestLetter ?? ([] as Document[]),
      memorandumFormD: requiredDocsData.memorandumFormD ?? ([] as Document[]),
      responsiblePerson: requiredDocsData.responsiblePerson ?? ([] as Document[]),
      chemistDetailsDoc: requiredDocsData.chemistDetailsDoc ?? ([] as Document[]),
      proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? ([] as Document[]),
      copyOfSSICertificate: requiredDocsData.copyOfSSICertificate ?? ([] as Document[]),
      listofLabEquipment: requiredDocsData.listofLabEquipment ?? ([] as Document[]),
      listOfProductsToBeManufactured:
        requiredDocsData.listOfProductsToBeManufactured ?? ([] as Document[]),
      listOfSourceOfRawMaterial: requiredDocsData.listOfSourceOfRawMaterial ?? ([] as Document[]),
      chemistAppointment: requiredDocsData.chemistAppointment ?? ([] as Document[]),
      additionalDocuments: requiredDocsData.additionalDocuments ?? ([] as Document[]),
      intimationLetterToAllDAO: requiredDocsData.intimationLetterToAllDAO ?? ([] as Document[]),
      intimationLetterToSecretary:
        requiredDocsData.intimationLetterToSecretary ?? ([] as Document[]),
      intimationLetterToDirector:
        requiredDocsData.intimationLetterToDirector ?? ([] as Document[]),
      intimationLetterToSecretaryIntegratedNutrient:
        requiredDocsData.intimationLetterToSecretaryIntegratedNutrient ?? ([] as Document[]),
      intimationLetterToDepartmentOfFertilizers:
        requiredDocsData.intimationLetterToDepartmentOfFertilizers ?? ([] as Document[]),
      intimationLetterToCentralfertilizerQualityControl:
        requiredDocsData.intimationLetterToCentralfertilizerQualityControl ?? ([] as Document[]),
      advertisementInTwoLocal: requiredDocsData.advertisementInTwoLocal ?? ([] as Document[]),
    },
  });

  useEffect(() => {
    const defaultValues = {
      requestLetter: requiredDocsData.requestLetter ?? ([] as Document[]),
      memorandumFormD: requiredDocsData.memorandumFormD ?? ([] as Document[]),
      responsiblePerson: requiredDocsData.responsiblePerson ?? ([] as Document[]),
      chemistDetailsDoc: requiredDocsData.chemistDetailsDoc ?? ([] as Document[]),
      proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? ([] as Document[]),
      copyOfSSICertificate: requiredDocsData.copyOfSSICertificate ?? ([] as Document[]),
      listofLabEquipment: requiredDocsData.listofLabEquipment ?? ([] as Document[]),
      listOfProductsToBeManufactured:
        requiredDocsData.listOfProductsToBeManufactured ?? ([] as Document[]),
      listOfSourceOfRawMaterial: requiredDocsData.listOfSourceOfRawMaterial ?? ([] as Document[]),
      chemistAppointment: requiredDocsData.chemistAppointment ?? ([] as Document[]),
      additionalDocuments: requiredDocsData.additionalDocuments ?? ([] as Document[]),
      intimationLetterToAllDAO: requiredDocsData.intimationLetterToAllDAO ?? ([] as Document[]),
      intimationLetterToSecretary:
        requiredDocsData.intimationLetterToSecretary ?? ([] as Document[]),
      intimationLetterToDirector:
        requiredDocsData.intimationLetterToDirector ?? ([] as Document[]),
      intimationLetterToSecretaryIntegratedNutrient:
        requiredDocsData.intimationLetterToSecretaryIntegratedNutrient ?? ([] as Document[]),
      intimationLetterToDepartmentOfFertilizers:
        requiredDocsData.intimationLetterToDepartmentOfFertilizers ?? ([] as Document[]),
      intimationLetterToCentralfertilizerQualityControl:
        requiredDocsData.intimationLetterToCentralfertilizerQualityControl ?? ([] as Document[]),
      advertisementInTwoLocal: requiredDocsData.advertisementInTwoLocal ?? ([] as Document[]),
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [fertilizersData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof RequiredDocsForA2License, file: Upload) => {
    if (!file || !fertilizersData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(fertilizersData.id, file);
  
      if (res && res[field]) {
        const newDocs = res[field].map(({ name, id, url, label }: Document) => ({ name, id, url, label }));
        const existingDocs = (watch(field as keyof typeof stepSevenSchema.shape) as Document[]) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) => index === self.findIndex((d) => d.id === doc.id),
        );

        setValue(field as keyof typeof stepSevenSchema.shape, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForA2License, fileName: string) => {
    try {
      showLoading();
      const docs = (watch(field as keyof typeof stepSevenSchema.shape) as Document[]) || []; const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedFormData: FertilizerManufacturingA2LicenseApplication = {
        ...fertilizersData,
        formData: {
          ...fertilizersData.formData,
          requiredDocsForA2License: {
            ...fertilizersData.formData.requiredDocsForA2License,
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
        `${field}` as keyof typeof stepSevenSchema.shape,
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

  const handleStepSeven = async (data: RequiredDocsForA2License) => {
    nextStep(data);
  };

  const handleStepSevenError = (errors: unknown) => {
    console.log('handleStepSevenError', JSON.stringify(errors));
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
            name="requestLetter"
            text="Request Letter by the Applicant"
            label="requestLetter"
            handleSelectFile={(upload) => handleDocumentUpload('requestLetter', upload)}
            handleRemoveFile={(name) => handleRemove('requestLetter', name)}
            errorMessage={errors.requestLetter?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="memorandumFormD"
            text="Memorandum of intimation in Form D duly signed by the Applicant (The Applicant name should be one whose name is in GST)"
            label="memorandumFormD"
            handleSelectFile={(upload) => handleDocumentUpload('memorandumFormD', upload)}
            handleRemoveFile={(name) => handleRemove('memorandumFormD', name)}
            errorMessage={errors.memorandumFormD?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="responsiblePerson"
            text="Person responsible for legal compliance (FCO 1985)"
            label="responsiblePerson"
            handleSelectFile={(upload) => handleDocumentUpload('responsiblePerson', upload)}
            handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
            errorMessage={errors.responsiblePerson?.message}
            requiredDocs={responsiblepersonlength}
          />

          <OLMSFertilizerUpload
            control={control}
            name="chemistDetailsDoc"
            text="Chemist Qualification Certificates"
            label="chemistDetailsDoc"
            handleSelectFile={(upload) => handleDocumentUpload('chemistDetailsDoc', upload)}
            handleRemoveFile={(name) => handleRemove('chemistDetailsDoc', name)}
            errorMessage={errors.chemistDetailsDoc?.message}
            requiredDocs={chemistersonlength}
          />

          <OLMSFertilizerUpload
            control={control}
            name="proofOfLeaseDeed"
            text="Proof of lease/rental deed for each storage location"
            label="proofOfLeaseDeed"
            handleSelectFile={(upload) => handleDocumentUpload('proofOfLeaseDeed', upload)}
            handleRemoveFile={(name) => handleRemove('proofOfLeaseDeed', name)}
            errorMessage={errors.proofOfLeaseDeed?.message}
            requiredDocs={storageAddressCount}
          />

          <OLMSFertilizerUpload
            control={control}
            name="copyOfSSICertificate"
            text="Copy of SSI Certificate"
            label="copyOfSSICertificate"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfSSICertificate', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfSSICertificate', name)}
            errorMessage={errors.copyOfSSICertificate?.message}
          />

          <OLMSFertilizerUpload
            control={control}
            name="listofLabEquipment"
            text="List of Lab Equipment"
            label="listofLabEquipment"
            handleSelectFile={(upload) => handleDocumentUpload('listofLabEquipment', upload)}
            handleRemoveFile={(name) => handleRemove('listofLabEquipment', name)}
            errorMessage={errors.listofLabEquipment?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="listOfProductsToBeManufactured"
            text="List of products to be manufactured"
            label="listOfProductsToBeManufactured"
            handleSelectFile={(upload) =>
              handleDocumentUpload('listOfProductsToBeManufactured', upload)
            }
            handleRemoveFile={(name) => handleRemove('listOfProductsToBeManufactured', name)}
            errorMessage={errors.listOfProductsToBeManufactured?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="listOfSourceOfRawMaterial"
            text="List of sources of raw materials"
            label="listOfSourceOfRawMaterial"
            handleSelectFile={(upload) => handleDocumentUpload('listOfSourceOfRawMaterial', upload)}
            handleRemoveFile={(name) => handleRemove('listOfSourceOfRawMaterial', name)}
            errorMessage={errors.listOfSourceOfRawMaterial?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="chemistAppointment"
            text="Chemist appointment letter"
            label="chemistAppointment"
            handleSelectFile={(upload) => handleDocumentUpload('chemistAppointment', upload)}
            handleRemoveFile={(name) => handleRemove('chemistAppointment', name)}
            errorMessage={errors.chemistAppointment?.message}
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

          {shouldShowExtraDocs && (
            <>
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToAllDAO"
                text="Intimation letters to All DAOs, District collectors"
                label="intimationLetterToAllDAO"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToAllDAO', upload)
                }
                handleRemoveFile={(name) => handleRemove('intimationLetterToAllDAO', name)}
                errorMessage={errors.intimationLetterToAllDAO?.message}
              />
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToSecretary"
                text="Intimation letter to Secretary Agriculture or Horticulture of the concerned State"
                label="intimationLetterToSecretary"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToSecretary', upload)
                }
                handleRemoveFile={(name) => handleRemove('intimationLetterToSecretary', name)}
                errorMessage={errors.intimationLetterToSecretary?.message}
              />
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToDirector"
                text="Intimation letter to Director of Agriculture or Horticulture of the Concerned State"
                label="intimationLetterToDirector"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToDirector', upload)
                }
                handleRemoveFile={(name) => handleRemove('intimationLetterToDirector', name)}
                errorMessage={errors.intimationLetterToDirector?.message}
              />

              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToSecretaryIntegratedNutrient"
                text="Intimation letter to Joint Secretary Integrated Nutrient Management, Department of Agriculture, Cooperation and Farmers Welfare, Ministry of Agriculture and Farmers welfare, Krishi Bhavan, New Delhi"
                label="intimationLetterToSecretaryIntegratedNutrient"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToSecretaryIntegratedNutrient', upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove('intimationLetterToSecretaryIntegratedNutrient', name)
                }
                errorMessage={
                  errors.intimationLetterToSecretaryIntegratedNutrient
                    ?.message
                }
              />

              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToDepartmentOfFertilizers"
                text="Intimation letter to Joint Secretary, Department of Fertilizers, Ministry of Chemicals and Fertilizers, Krishi Bhavan, New Delhi"
                label="intimationLetterToDepartmentOfFertilizers"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToDepartmentOfFertilizers', upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove('intimationLetterToDepartmentOfFertilizers', name)
                }
                errorMessage={
                  errors.intimationLetterToDepartmentOfFertilizers
                    ?.message
                }
              />

              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToCentralfertilizerQualityControl"
                text="Intimation letter to Director, Central fertilizer Quality Control and Training Institute, Faridabad"
                label="intimationLetterToCentralfertilizerQualityControl"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToCentralfertilizerQualityControl', upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove('intimationLetterToCentralfertilizerQualityControl', name)
                }
                errorMessage={
                  errors.intimationLetterToCentralfertilizerQualityControl
                    ?.message
                }
              />

              <OLMSFertilizerUpload
                control={control}
                name="advertisementInTwoLocal"
                text="Advertisement in two local newspapers"
                label="advertisementInTwoLocal"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('advertisementInTwoLocal', upload)
                }
                handleRemoveFile={(name) => handleRemove('advertisementInTwoLocal', name)}
                errorMessage={errors.advertisementInTwoLocal?.message}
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
          title="Preview"
          // onPress={handleSubmit(
          //   (data) => handleStepSeven(data),
          //   handleStepSevenError,
          // )}
          onPress={handleSubmit(
            handleStepSeven
            , handleStepSevenError)}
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

export default StepSeven;
