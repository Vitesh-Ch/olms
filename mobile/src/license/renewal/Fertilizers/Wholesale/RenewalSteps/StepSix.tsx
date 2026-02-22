import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { ManufacturingFLicence } from '../../../../../../shared/interfaces/checkList/fertilizers/manufacturingFLicence';
import { Upload, Document } from '../../../../../../shared/interfaces/document/document.interface';
import { FertilizersWholesaleRenewalRequiredDocs } from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizersWholesaleApplication } from '../../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersWholesaleRequiredDocs } from '../../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleRequiredDocs.interface';
import { Messages } from '../../../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../../../shared/validation/schemas';
import { useSeeds } from '../../../../../composable/seeds';
import { formStyles } from '../../../../../seeds/steps/formstyles';
import OLMSButton from '../../../../../shared/components/OLMSButton';
import OLMSFertilizerUpload from '../../../../../shared/components/OLMSFertizerUpload';
import { useLoadingSpinner } from '../../../../../shared/components/OLMSLoading';
import { WholesaleRenewalLicence } from '../../../../../../shared/interfaces/checkList/fertilizers/fertilizerswholesalerenewal';
import { ManufacturingA2License } from '../../../../../../shared/utilities/enum/fertilizers';
import OLMSFButton from '../../../../../shared/components/OLMSFButton';

interface Step {
  fertilizersApplication: FertilizersWholesaleApplication;
  nextStep: (data: FertilizersWholesaleRenewalRequiredDocs) => void;
  prevStep: () => void;
}

const StepSix: React.FC<Step> = ({ fertilizersApplication, nextStep, prevStep }) => {
  const requiredDocsData =
    fertilizersApplication?.renewalData?.renewalFormData?.requiredDocsForWholesale ??
    ({} as FertilizersWholesaleRenewalRequiredDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const responsiblepersonlength = fertilizersApplication?.renewalData?.renewalFormData?.praposedData?.responsiblePerson
    ? Object.keys(fertilizersApplication.renewalData.renewalFormData?.praposedData?.responsiblePerson).length
    : 0;
const showAdditionalDocs =
    fertilizersApplication?.renewalData?.renewalFormData?.praposedData?.importedProducts?.importCategory?.chooseFertilizerCategory ===
      ManufacturingA2License['100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS'] ||
    fertilizersApplication?.renewalData?.renewalFormData?.praposedData?.importedProducts?.importCategory?.chooseFertilizerCategory ===
      ManufacturingA2License['100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS'];
    console.log('responsiblepersonlength',fertilizersApplication?.renewalData?.renewalFormData?.praposedData?.responsiblePerson)
  //console.log('importedproducts water solibilitycheck', showAdditionalDocs);
  
  const stepSixSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    memorandumOfIntimation: z
      .array(DocumentSchemaMobile)
      .min(1, 'At least one document is required'),
      responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      proofOfLeaseDeed: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      formA2AndO: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    gst: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    detailsOfSamples: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    productWise: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    nonConviction: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    ...(showAdditionalDocs && {
      intimationLetterToAllDAO: z.array(DocumentSchemaMobile).min(1, 'intimationLetterToAllDAO is Required'),
      intimationLetterToSecretary: z.array(DocumentSchemaMobile).min(1, 'intimationLetterToSecretary Required'),
      intimationLetterToDirector: z.array(DocumentSchemaMobile).min(1, 'intimationLetterToDirector Required'),
      intimationLetterToSecretaryIntegratedNutrient: z
        .array(DocumentSchemaMobile)
        .min(1, 'intimationLetterToSecretaryIntegratedNutrient Required'),
      intimationLetterToDepartmentOfFertilizers: z.array(DocumentSchemaMobile).min(1, 'intimationLetterToDepartmentOfFertilizers Required'),
      intimationLetterToCentralfertilizerQualityControl: z
        .array(DocumentSchemaMobile)
        .min(1, 'intimationLetterToCentralfertilizerQualityControl Required'),
        advertisementInTwoLocal: z.array(DocumentSchemaMobile).min(1, 'advertisementInTwoLocal Required'),
    })
  });

  const _defaultValues  = {
    requestLetter: requiredDocsData.requestLetter ?? ([] as Document[]),    
    memorandumOfIntimation: requiredDocsData.memorandumOfIntimation ?? [],
    proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? [],
    formA2AndO: requiredDocsData.formA2AndO ?? [],
    responsiblePerson: requiredDocsData.responsiblePerson ?? [],
    gst: requiredDocsData.gst ?? [],
    detailsOfSamples: requiredDocsData.detailsOfSamples ?? [],
    productWise: requiredDocsData.productWise ?? [],
    nonConviction: requiredDocsData.nonConviction ?? [],
    intimationLetterToAllDAO: requiredDocsData.intimationLetterToAllDAO ?? [],
    intimationLetterToSecretary: requiredDocsData.intimationLetterToSecretary ?? [],
    intimationLetterToDirector: requiredDocsData.intimationLetterToDirector ?? [],
    intimationLetterToSecretaryIntegratedNutrient:
      requiredDocsData.intimationLetterToSecretaryIntegratedNutrient ?? [],
    intimationLetterToDepartmentOfFertilizers:
      requiredDocsData.intimationLetterToDepartmentOfFertilizers ?? [],
    intimationLetterToCentralfertilizerQualityControl:
      requiredDocsData.intimationLetterToCentralfertilizerQualityControl ?? [],
      advertisementInTwoLocal: requiredDocsData.advertisementInTwoLocal ?? [],
  }


  const {
    control,
    handleSubmit,
    formState: { errors,isValid },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(stepSixSchema),
    mode: 'all',
   defaultValues: _defaultValues
  });

  useEffect(() => {
    const newValues = {
      requestLetter: requiredDocsData.requestLetter ?? [],
      memorandumOfIntimation: requiredDocsData.memorandumOfIntimation ?? [],
      proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? [],
      formA2AndO: requiredDocsData.formA2AndO ?? [],
      responsiblePerson: requiredDocsData.responsiblePerson ?? [],
      gst: requiredDocsData.gst ?? [],
      detailsOfSamples: requiredDocsData.detailsOfSamples ?? [],
      productWise: requiredDocsData.productWise ?? [],
      nonConviction: requiredDocsData.nonConviction ?? [],
      intimationLetterToAllDAO: requiredDocsData.intimationLetterToAllDAO ?? [],
      intimationLetterToSecretary: requiredDocsData.intimationLetterToSecretary ?? [],
      intimationLetterToDirector: requiredDocsData.intimationLetterToDirector ?? [],
      intimationLetterToSecretaryIntegratedNutrient:
        requiredDocsData.intimationLetterToSecretaryIntegratedNutrient ?? [],
      intimationLetterToDepartmentOfFertilizers:
        requiredDocsData.intimationLetterToDepartmentOfFertilizers ?? [],
      intimationLetterToCentralfertilizerQualityControl:
        requiredDocsData.intimationLetterToCentralfertilizerQualityControl ?? [],
        advertisementInTwoLocal: requiredDocsData.advertisementInTwoLocal ?? [],
      };
    reset(newValues);
  }, [fertilizersApplication?.renewalData?.renewalFormData?.requiredDocsForWholesale, reset]);


  const handleDocumentUpload = async (
    field: keyof FertilizersWholesaleRenewalRequiredDocs,
    file: Upload,
  ) => {
    if (!file || !fertilizersApplication?.id) {
      return;
    }

    showLoading();
    try {
      const res = await fileUpload(fertilizersApplication?.id, file);
      if (res && res[field]) {
        const newDocs = res[field].map(({ name, id, url }: Document) => ({ name, id, url }));
        const existingDocs = (watch(field as keyof FertilizersWholesaleRenewalRequiredDocs) as Document[]) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(field as keyof FertilizersWholesaleRenewalRequiredDocs, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    label: keyof FertilizersWholesaleRenewalRequiredDocs,
    fileName: string,
  ) => {
    try {
      showLoading();
      const docs = (watch(label as keyof typeof stepSixSchema.shape) as Document[]) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedApplication: any = {
        ...fertilizersApplication,
        formData: {
          ...fertilizersApplication.formData,
          requiredDocs: {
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

  const handleStepSix = (data: FertilizersWholesaleRenewalRequiredDocs) => {
    console.log('docs',data)
    nextStep(data);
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
            text={WholesaleRenewalLicence[0].newWholesaleLicence[0].text}
            label="requestLetter"
            handleSelectFile={(upload) => handleDocumentUpload('requestLetter', upload)}
            handleRemoveFile={(name) => handleRemove('requestLetter', name)}
            errorMessage={errors.requestLetter?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="memorandumOfIntimation"
            text={WholesaleRenewalLicence[0].newWholesaleLicence[2].text}
            label="memorandumOfIntimation"
            handleSelectFile={(upload) => handleDocumentUpload('memorandumOfIntimation', upload)}
            handleRemoveFile={(name) => handleRemove('memorandumOfIntimation', name)}
            errorMessage={errors.memorandumOfIntimation?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="responsiblePerson"
            text={WholesaleRenewalLicence[0].newWholesaleLicence[4].text}
            label="responsiblePerson"
            handleSelectFile={(upload) => handleDocumentUpload('responsiblePerson', upload)}
            handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
            errorMessage={errors.responsiblePerson?.message}
            requiredDocs={responsiblepersonlength}
          />
          <OLMSFertilizerUpload
            control={control}
            name="proofOfLeaseDeed"
            text={WholesaleRenewalLicence[0].newWholesaleLicence[5].text}
            label="proofOfLeaseDeed"
            handleSelectFile={(upload) => handleDocumentUpload('proofOfLeaseDeed', upload)}
            handleRemoveFile={(name) => handleRemove('proofOfLeaseDeed', name)}
            errorMessage={errors.proofOfLeaseDeed?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="formA2AndO"
            text={WholesaleRenewalLicence[0].newWholesaleLicence[6].text}
            label="formA2AndO"
            handleSelectFile={(upload) => handleDocumentUpload('formA2AndO', upload)}
            handleRemoveFile={(name) => handleRemove('formA2AndO', name)}
            errorMessage={errors.proofOfLeaseDeed?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="gst"
            text={WholesaleRenewalLicence[0].newWholesaleLicence[7].text}
            label="gst"
            handleSelectFile={(upload) => handleDocumentUpload('gst', upload)}
            handleRemoveFile={(name) => handleRemove('gst', name)}
            errorMessage={errors.gst?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="detailsOfSamples"
            text={WholesaleRenewalLicence[0].newWholesaleLicence[8].text}
            label="detailsOfSamples"
            handleSelectFile={(upload) => handleDocumentUpload('detailsOfSamples', upload)}
            handleRemoveFile={(name) => handleRemove('detailsOfSamples', name)}
            errorMessage={errors.proofOfLeaseDeed?.message}
          />{' '}
          <OLMSFertilizerUpload
            control={control}
            name="productWise"
            text={WholesaleRenewalLicence[0].newWholesaleLicence[9].text}
            label="productWise"
            handleSelectFile={(upload) => handleDocumentUpload('productWise', upload)}
            handleRemoveFile={(name) => handleRemove('productWise', name)}
            errorMessage={errors.proofOfLeaseDeed?.message}
          />
          <OLMSFertilizerUpload
            control={control}
            name="nonConviction"
            text={WholesaleRenewalLicence[0].newWholesaleLicence[10].text}
            label="nonConviction"
            handleSelectFile={(upload) => handleDocumentUpload('nonConviction', upload)}
            handleRemoveFile={(name) => handleRemove('nonConviction', name)}
            errorMessage={errors.gst?.message}
          />
           
           {showAdditionalDocs && (
            <>
              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToAllDAO"
                text="intimationLetterToAllDAO"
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
                text="intimationLetterToSecretary"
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
                text="intimationLetterToDirector"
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
                text="intimationLetterToSecretaryIntegratedNutrient"
                label="intimationLetterToSecretaryIntegratedNutrient"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToSecretaryIntegratedNutrient', upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove('intimationLetterToSecretaryIntegratedNutrient', name)
                }
                errorMessage={errors.intimationLetterToSecretaryIntegratedNutrient?.message}
              />

              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToDepartmentOfFertilizers"
                text="intimationLetterToDepartmentOfFertilizers"
                label="intimationLetterToDepartmentOfFertilizers"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToDepartmentOfFertilizers', upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove('intimationLetterToDepartmentOfFertilizers', name)
                }
                errorMessage={errors.intimationLetterToDepartmentOfFertilizers?.message}
              />

              <OLMSFertilizerUpload
                control={control}
                name="intimationLetterToCentralfertilizerQualityControl"
                text="intimationLetterToCentralfertilizerQualityControl"
                label="intimationLetterToCentralfertilizerQualityControl"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('intimationLetterToCentralfertilizerQualityControl', upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove('intimationLetterToCentralfertilizerQualityControl', name)
                }
                errorMessage={errors.intimationLetterToCentralfertilizerQualityControl?.message}
              />

              <OLMSFertilizerUpload
                control={control}
                name="advertisementInTwoLocal"
                text="advertisementInTwoLocal"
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
