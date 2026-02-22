import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Path, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload } from '../../../../../../shared/interfaces/document/document.interface';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { RequiredDocsForA2License } from '../../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { Messages } from '../../../../../../shared/utilities/messages';
import { useSeeds } from '../../../../../composable/seeds';
import { formStyles } from '../../../../../seeds/steps/formstyles';
import OLMSButton from '../../../../../shared/components/OLMSButton';
import { useLoadingSpinner } from '../../../../../shared/components/OLMSLoading';
import { theme } from '../../../../../theme/core';
import OLMSFertilizerUpload from '../../../../../shared/components/OLMSFertizerUpload';
import { Document } from '../../../../../../shared/interfaces/document/document.interface';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../../../shared/validation/schemas';
import OLMSFButton from '../../../../../shared/components/OLMSFButton';

interface Step {
  fertilizersData: FertilizerManufacturingA2LicenseApplication;
  nextStep: (data: RequiredDocsForA2License) => void;
  prevStep: () => void;
}

const StepSeven: React.FC<Step> = ({ fertilizersData, nextStep, prevStep }) => {
  const requiredDocsData =
    fertilizersData?.renewalData?.renewalFormData?.a2RenewalRequiredDocs ?? ({} as RequiredDocsForA2License);

  const responsiblepersonlength = fertilizersData?.renewalData?.renewalFormData?.praposedData?.responsiblePerson
    ? Object.keys(fertilizersData?.renewalData?.renewalFormData?.praposedData?.responsiblePerson).length
    : 0;

  const chemistPersonLength = fertilizersData?.renewalData?.renewalFormData?.praposedData?.chemistDetails
    ? Object.keys(fertilizersData?.renewalData?.renewalFormData?.praposedData?.chemistDetails).length
    : 0;
  const normalize = (val?: string) => (val || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();
  // console.log('check',fertilizersData?.renewalData?.renewalFormData?.praposedData?.productA2Details);
  const shouldShowExtraDocs =
    (fertilizersData?.renewalData?.renewalFormData?.praposedData?.productA2Details?.some(
      (product) =>
        normalize(product.nameOfProduct) === '100watersolublemixturefertilizers',
    ) ?? false) ||
    (Array.isArray(fertilizersData?.renewalData?.renewalFormData?.praposedData?.importedProducts)
      ? fertilizersData?.renewalData?.renewalFormData?.praposedData?.importedProducts.some(
        (p) => normalize(p?.importCategory?.chooseFertilizerCategory) === '100watersolublemixturefertilizers',
      )
      : false);
  // console.log('responsiblepersonlength', shouldShowExtraDocs);

  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();


  const A2RequiredDocs = z.object({
    requestLetter: z
      .array(DocumentSchemaMobile)
      .nonempty('Request Letter by the Applicant is required'),

    memorandumFormD: z
      .array(DocumentSchemaMobile)
      .nonempty('Memorandum of intimation in Form D duly signed by the Applicant is required'),

    copyofFormA2: z
      .array(DocumentSchemaMobile)
      .nonempty('Copy of existing Form A2 is required'),

    responsiblePerson: z
      .array(DocumentSchemaMobile)
      .nonempty('Person responsible for legal compliance document is required'),

    proofOfLeaseDeed: z
      .array(DocumentSchemaMobile)
      .nonempty('Proof of lease deed is required'),

    copyOfSSICertificate: z
      .array(DocumentSchemaMobile)
      .nonempty('Copy of SSI Certificate is required'),

    listofLabEquipment: z
      .array(DocumentSchemaMobile)
      .nonempty('List of Lab Equipment is required'),

    listOfProductsToBeManufactured: z
      .array(DocumentSchemaMobile)
      .nonempty('List of products to be manufactured is required'),

    listOfSourceOfRawMaterial: z
      .array(DocumentSchemaMobile)
      .nonempty('List of sources of raw materials is required'),

    chemistAppointment: z
      .array(DocumentSchemaMobile)
      .nonempty('Chemist Appointment documents are required'),

    detailsofSamplesParticulars: z
      .array(DocumentSchemaMobile)
      .nonempty('Details of samples particulars for the last 5 years are required'),

    nonConvictionCertificate: z
      .array(DocumentSchemaMobile)
      .nonempty('Non Conviction Certificate is required'),

    ProductWiseSale5Years: z
      .array(DocumentSchemaMobile)
      .nonempty('Product‑wise sale particulars for the last 5 years are required'),

    additionalDocuments: z
      .array(DocumentSchemaMobile)
      .optional(),
    ...(shouldShowExtraDocs && {
      intimationLetterToAllDAO: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to all DAO is required'),
      intimationLetterToSecretary: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Secretary is required'),
      intimationLetterToDirector: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Director is required'),
      intimationLetterToSecretaryIntegratedNutrient: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Secretary Integrated Nutrient is required'),
      intimationLetterToDepartmentOfFertilizers: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Department of Fertilizers is required'),
      intimationLetterToCentralfertilizerQualityControl: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Centralfertilizer Quality Control is required'),
      advertisementInTwoLocal: z
        .array(DocumentSchemaMobile)
        .nonempty('Advertisement in two local newspapers is required'),
      chemistDetailsDoc: z
        .array(DocumentSchemaMobile)
        .nonempty('Chemist Details document is required'),
    }),
  });
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    watch,
  } = useForm<RequiredDocsForA2License>({
    resolver: zodResolver(A2RequiredDocs),
    mode: 'all',
    defaultValues: {
      requestLetter: requiredDocsData.requestLetter ?? ([] as Document[]),
      memorandumFormD: requiredDocsData.memorandumFormD ?? ([] as Document[]),
      copyofFormA2: requiredDocsData.copyofFormA2 ?? ([] as Document[]),
      chemistDetailsDoc: requiredDocsData.chemistDetailsDoc ?? ([] as Document[]),
      responsiblePerson: requiredDocsData.responsiblePerson ?? ([] as Document[]),
      proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? ([] as Document[]),
      copyOfSSICertificate: requiredDocsData.copyOfSSICertificate ?? ([] as Document[]),
      listofLabEquipment: requiredDocsData.listofLabEquipment ?? ([] as Document[]),
      listOfProductsToBeManufactured:
        requiredDocsData.listOfProductsToBeManufactured ?? ([] as Document[]),
      listOfSourceOfRawMaterial: requiredDocsData.listOfSourceOfRawMaterial ?? ([] as Document[]),
      chemistAppointment: requiredDocsData.chemistAppointment ?? ([] as Document[]),
      detailsofSamplesParticulars: requiredDocsData.detailsofSamplesParticulars ?? ([] as Document[]),
      nonConvictionCertificate: requiredDocsData.nonConvictionCertificate ?? ([] as Document[]),
      ProductWiseSale5Years: requiredDocsData.ProductWiseSale5Years ?? ([] as Document[]),
      additionalDocuments: requiredDocsData.additionalDocuments ?? ([] as Document[]),
      intimationLetterToAllDAO: requiredDocsData.intimationLetterToAllDAO ?? ([] as Document[]),
      intimationLetterToSecretary: requiredDocsData.intimationLetterToSecretary ?? ([] as Document[]),
      intimationLetterToDirector: requiredDocsData.intimationLetterToDirector ?? ([] as Document[]),
      intimationLetterToSecretaryIntegratedNutrient: requiredDocsData.intimationLetterToSecretaryIntegratedNutrient ?? ([] as Document[]),
      intimationLetterToDepartmentOfFertilizers: requiredDocsData.intimationLetterToDepartmentOfFertilizers ?? ([] as Document[]),
      intimationLetterToCentralfertilizerQualityControl: requiredDocsData.intimationLetterToCentralfertilizerQualityControl ?? ([] as Document[]),
      advertisementInTwoLocal: requiredDocsData.advertisementInTwoLocal ?? ([] as Document[]),
    },
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset(requiredDocsData);
    }
  }, [fertilizersData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (
    field: Path<RequiredDocsForA2License>,
    file: Upload
  ) => {
    if (!file || !fertilizersData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(fertilizersData.id, file);

      const maybeArray = res[field];

      if (!Array.isArray(maybeArray)) {
        return;
      }

      const newDocs = (maybeArray as Array<{ name: string; id: string; url: string; label: string }>).map(
        ({ name, id, url, label }) => ({ name, id, url, label })
      );

      const existingDocs = (watch(field) as Document[]) || [];
      const updatedDocs = [...existingDocs, ...newDocs].filter(
        (doc, index, self) =>
          index === self.findIndex((d) => d.id === doc.id || d.name === doc.name)
      );

      setValue(field, updatedDocs, { shouldValidate: true });
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: Path<RequiredDocsForA2License>,
    fileName: string
  ) => {
    if (!fertilizersData?.id) return;
    showLoading();
    try {
      const docs = (watch(field) as Document[]) || [];
      const updatedDocs = docs.filter(d => d.name !== fileName);

      const updatedApplication: FertilizerManufacturingA2LicenseApplication = {
        ...fertilizersData,
        renewalData: {
          ...fertilizersData.renewalData!,
          renewalFormData: {
            ...fertilizersData.renewalData!.renewalFormData,
            a2RenewalRequiredDocs: {
              ...fertilizersData.renewalData!.renewalFormData.a2RenewalRequiredDocs,
              [field]: updatedDocs,
            }
          }
        }
      };
      const docToRemove = docs.find((d) => d.name === fileName);
      if (docToRemove && fertilizersData.id) {
        await deleteUploadFile(docToRemove.url, fertilizersData.id, updatedApplication);
      }

      setValue(field, docs.filter(d => d.name !== fileName));
    } catch (err) {
      console.error('Remove error:', err);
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
    console.log('Validation Errors:', JSON.stringify(errors));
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
          name="chemistDetailsDoc"
          text="Chemist details as per FCO, 1985"
          label="chemistDetailsDoc"
          handleSelectFile={(upload) => handleDocumentUpload('chemistDetailsDoc', upload)}
          handleRemoveFile={(name) => handleRemove('chemistDetailsDoc', name)}
          errorMessage={errors.chemistDetailsDoc?.message}
          requiredDocs={chemistPersonLength}
        />

        <OLMSFertilizerUpload
          control={control}
          name="responsiblePerson"
          text="Person responsible for dealing with legal tangles and compliance with the order of FCO 1985 (To be signed by both the Authorized person and Person responsible )"
          label="responsiblePerson"
          handleSelectFile={(upload) => handleDocumentUpload('responsiblePerson', upload)}
          handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
          errorMessage={errors.responsiblePerson?.message}
          requiredDocs={responsiblepersonlength}
        />

        <OLMSFertilizerUpload
          control={control}
          name="proofOfLeaseDeed"
          text="Proof of lease deed or rental deed (Should submit the proof of owner ship like house tax receipt of the Owner) The lease deed should be included in the GST. The lease deed should be between the Owner and the Authorized person whose name is in GST"
          label="proofOfLeaseDeed"
          handleSelectFile={(upload) => handleDocumentUpload('proofOfLeaseDeed', upload)}
          handleRemoveFile={(name) => handleRemove('proofOfLeaseDeed', name)}
          errorMessage={errors.proofOfLeaseDeed?.message}
        />

        <OLMSFertilizerUpload
          control={control}
          name="copyofFormA2"
          text="Copy of existing Form A2 "
          label="copyofFormA2"
          handleSelectFile={(upload) => handleDocumentUpload('copyofFormA2', upload)}
          handleRemoveFile={(name) => handleRemove('copyofFormA2', name)}
          errorMessage={errors.copyofFormA2?.message}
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
          text="List of Products to Be Manufactured"
          label="listOfProductsToBeManufactured"
          handleSelectFile={(upload) => handleDocumentUpload('listOfProductsToBeManufactured', upload)}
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
          text="Chemist Appointment, Willingness, Bio Data and Degree certificate Chemist Appointment, Willingness, Bio Data and Degree certificate (Chemist To be appointed by the Authorized Person)"
          label="chemistAppointment"
          handleSelectFile={(upload) => handleDocumentUpload('chemistAppointment', upload)}
          handleRemoveFile={(name) => handleRemove('chemistAppointment', name)}
          errorMessage={errors.chemistAppointment?.message}
        />

        <OLMSFertilizerUpload
          control={control}
          name="additionalDocuments"
          text="Additional documents like Aadhar of the Applicant (optional)"
          label="additionalDocuments"
          handleSelectFile={(upload) => handleDocumentUpload('additionalDocuments', upload)}
          handleRemoveFile={(name) => handleRemove('additionalDocuments', name)}
          errorMessage={errors.additionalDocuments?.message}
        />

        <OLMSFertilizerUpload
          control={control}
          name="detailsofSamplesParticulars"
          text="Details of Samples drawn particulars in the last 5 years along with the results duly signed by MAO or ADA"
          label="detailsofSamplesParticulars"
          handleSelectFile={(upload) => handleDocumentUpload('detailsofSamplesParticulars', upload)}
          handleRemoveFile={(name) => handleRemove('detailsofSamplesParticulars', name)}
          errorMessage={errors.detailsofSamplesParticulars?.message}
        />

        <OLMSFertilizerUpload
          control={control}
          name="ProductWiseSale5Years"
          text="Product wise sale particulars for the last 5 years"
          label="ProductWiseSale5Years"
          handleSelectFile={(upload) => handleDocumentUpload('ProductWiseSale5Years', upload)}
          handleRemoveFile={(name) => handleRemove('ProductWiseSale5Years', name)}
          errorMessage={errors.ProductWiseSale5Years?.message}
        />

        <OLMSFertilizerUpload
          control={control}
          name="nonConvictionCertificate"
          text="Non Conviction Certificate duly signed by the MAO or ADA "
          label="nonConvictionCertificate"
          handleSelectFile={(upload) => handleDocumentUpload('nonConvictionCertificate', upload)}
          handleRemoveFile={(name) => handleRemove('nonConvictionCertificate', name)}
          errorMessage={errors.nonConvictionCertificate?.message}
        />

        {shouldShowExtraDocs && (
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
              text="Intimation letter to Joint Secretary Integrated Nutrient Management, Department of Agriculture, Cooperation 
and Farmers Welfare, Ministry of Agriculture and Farmers welfare, KrishiBhavan, New Delhi"
              label="intimationLetterToSecretaryIntegratedNutrient"
              handleSelectFile={(upload) => handleDocumentUpload('intimationLetterToSecretaryIntegratedNutrient', upload)}
              handleRemoveFile={(name) => handleRemove('intimationLetterToSecretaryIntegratedNutrient', name)}
              errorMessage={errors.intimationLetterToSecretaryIntegratedNutrient?.message}
            />

            <OLMSFertilizerUpload
              control={control}
              name="intimationLetterToDepartmentOfFertilizers"
              text="Intimation letter to Joint Secretary, Department of Fertilizers, Ministry of Chemicals and Fertilizers, 
KrishiBhavan, New Delhi"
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
              name="advertisementInTwoLocal"
              text="Advertisement in Two local widely circulated news papers."
              label="advertisementInTwoLocal"
              handleSelectFile={(upload) => handleDocumentUpload('advertisementInTwoLocal', upload)}
              handleRemoveFile={(name) => handleRemove('advertisementInTwoLocal', name)}
              errorMessage={errors.advertisementInTwoLocal?.message}
            />
          </>
        )}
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
          title={'Next'}
          onPress={handleSubmit(
            (data) => handleStepSeven(data as unknown as RequiredDocsForA2License),
            handleStepSevenError,
          )}
          disabled={false}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
          isValid={isValid}
        />
      </View>
    </View>
  );
};

export default StepSeven;
