import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Messages } from '../../../shared/utilities/messages';
import { formStyles } from './formstyles';
import OLMSButton from '../../shared/components/OLMSButton';
import { useSeeds } from '../../composable/seeds';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { Upload } from '../../../shared/interfaces/document/document.interface';
import { SeedsStateBothApplication } from '../../../shared/interfaces/seeds/state/both/seedsStateBothApplication.interface';
import { RequiredDocumentsForBoth } from '../../../shared/interfaces/document/requiredDocuments.interface';
import { StateNewLicenseBoth } from '../../../shared/interfaces/checkList/seeds/state/stateNewLicense';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Document } from '../../../shared/interfaces/document/document.interface';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { BaseStepSixSchema, BothStepSixSchema, NonNotifiedExtraSchema, NotifiedAndNonNotifiedCommonSchema } from '../../../shared/validation/schemas';
import z from 'zod';
import { ResponsiblePersonType } from '../../../shared/utilities/enum/responsiblePersonType';

interface Step {
  seedsApplication: SeedsStateBothApplication;
  nextStep: (data: RequiredDocumentsForBoth) => void;
  prevStep: () => void;
}

const StateBothStepSix: React.FC<Step> = ({ seedsApplication, nextStep, prevStep }) => {
  const requiredDocsData =
    seedsApplication?.formData?.requiredDocumenetsForBoth ?? ({} as RequiredDocumentsForBoth);
  const isResponsibleFor = seedsApplication?.formData?.responsiblePersons[0]?.responsibleFor;
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const CreateDynamicSchema = (responsibleFor: string) => {
    return BothStepSixSchema.superRefine((data, ctx) => {
      // Validate LEGAL_MATTERS and DAY_TO_DAY_ACTIVITIES specifically
      if (responsibleFor === ResponsiblePersonType.LEGAL_MATTERS || responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES) {
        if (!data.legalCorrespondenceBioData?.length) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'At least one document is required',
            path: ['legalCorrespondenceBioData']
          });
        }
        if (!data.dayToDayAdminBio?.length) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'At least one document is required',
            path: ['dayToDayAdminBio']
          });
        }
      }

      // For BOTH case, only validate the combined field
      if (responsibleFor === ResponsiblePersonType.BOTH) {
        if (!data.bothBioData?.length) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'At least one document is required',
            path: ['bothBioData']
          });
        }
      }
    });
  }

  const dynamicSchema = CreateDynamicSchema(isResponsibleFor || '');

  // Determine which fields to show based on responsible person type (matching web logic)
  const isBoth = isResponsibleFor === ResponsiblePersonType.BOTH;
  
  const documentFields = isBoth
    ? [
        'uploadSignedFormA',
        'requestLetter', 
        'proofOfOwnership',
        'bothBioData',
        'selfDeclaration',
        'copyOfPlantRegistration',
        'processingFacility',
        'detailsOfFarmer',
        'detailsOfMarketPlan',
        'latestNotifiedBreeder',
        'otherDocs',
      ]
    : [
        'uploadSignedFormA',
        'requestLetter',
        'proofOfOwnership', 
        'legalCorrespondenceBioData',
        'dayToDayAdminBio',
        'selfDeclaration',
        'copyOfPlantRegistration',
        'processingFacility',
        'detailsOfFarmer',
        'detailsOfMarketPlan',
        'latestNotifiedBreeder',
        'otherDocs',
      ];

  // Field mapping for text descriptions (matching web implementation)
  const fieldToTextMap: Record<string, string> = {
    uploadSignedFormA: 'Upload Form A with signature',
    requestLetter: StateNewLicenseBoth[0].bothItems[0].text,
    proofOfOwnership: StateNewLicenseBoth[0].bothItems[6].text,
    legalCorrespondenceBioData: StateNewLicenseBoth[0].bothItems[3].text,
    dayToDayAdminBio: StateNewLicenseBoth[0].bothItems[4].text,
    bothBioData: StateNewLicenseBoth[0].bothItems[19].text,
    selfDeclaration: StateNewLicenseBoth[0].bothItems[5].text,
    copyOfPlantRegistration: StateNewLicenseBoth[0].bothItems[7].text,
    processingFacility: StateNewLicenseBoth[0].bothItems[8].text,
    detailsOfFarmer: StateNewLicenseBoth[0].bothItems[9].text,
    detailsOfMarketPlan: StateNewLicenseBoth[0].bothItems[10].text,
    latestNotifiedBreeder: StateNewLicenseBoth[0].bothItems[11].text,
    otherDocs: StateNewLicenseBoth[0].bothItems[18].text,
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(dynamicSchema),
    mode: 'all',
    defaultValues: {
      uploadSignedFormA: requiredDocsData.uploadSignedFormA ?? ([] as Document[]),
      requestLetter: requiredDocsData.requestLetter ?? ([] as Document[]),
      proofOfOwnership: requiredDocsData.proofOfOwnership ?? ([] as Document[]),
      legalCorrespondenceBioData: requiredDocsData.legalCorrespondenceBioData ?? ([] as Document[]),
      dayToDayAdminBio: requiredDocsData.dayToDayAdminBio ?? ([] as Document[]),
      selfDeclaration: requiredDocsData.selfDeclaration ?? ([] as Document[]),
      copyOfPlantRegistration: requiredDocsData.copyOfPlantRegistration ?? ([] as Document[]),
      processingFacility: requiredDocsData.processingFacility ?? ([] as Document[]),
      detailsOfFarmer: requiredDocsData.detailsOfFarmer ?? ([] as Document[]),
      detailsOfMarketPlan: requiredDocsData.detailsOfMarketPlan ?? ([] as Document[]),
      latestNotifiedBreeder: requiredDocsData.latestNotifiedBreeder ?? ([] as Document[]),
      inspectionReport: requiredDocsData.inspectionReport ?? ([] as Document[]),
      otherDocs: requiredDocsData.otherDocs ?? ([] as Document[]),
      morphologicalCharacters: requiredDocsData.morphologicalCharacters ?? ([] as Document[]),
      dateOnYeildEvaluation: requiredDocsData.dateOnYeildEvaluation ?? ([] as Document[]),
      evaluationReports: requiredDocsData.evaluationReports ?? ([] as Document[]),
      germplasmInformation: requiredDocsData.germplasmInformation ?? ([] as Document[]),
      bothBioData: requiredDocsData.bothBioData
    },
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset(requiredDocsData);
    }
  }, [seedsApplication, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof RequiredDocumentsForBoth, file: Upload) => {
    if (!file || !seedsApplication?.id) return;

    showLoading();
    try {
      const res = await fileUpload(seedsApplication.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        if (field === 'uploadSignedFormA') {
          setValue(`${field}`, newDocs, { shouldValidate: true });
        } else {
          const existingDocs = watch(`${field}`) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, index, self) =>
              index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );

          setValue(`${field}`, updatedDocs, { shouldValidate: true });
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocumentsForBoth, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedFormData: SeedsStateBothApplication = {
        ...seedsApplication,
        formData: {
          ...seedsApplication.formData,
          requiredDocumenetsForBoth: {
            ...seedsApplication.formData.requiredDocumenetsForBoth,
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

      if (docToRemove && seedsApplication.id)
        await deleteUploadFile(docToRemove.url, seedsApplication.id, updatedFormData);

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

  const handleStepSix = async (data: RequiredDocumentsForBoth) => {
    nextStep(data);
  };

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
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
          {documentFields.map((field) => (
            <OLMSFileUploadItem
              key={field}
              control={control}
              name={field as keyof RequiredDocumentsForBoth}
              text={fieldToTextMap[field]}
              label={field}
              handleSelectFile={(upload) => handleDocumentUpload(field as keyof RequiredDocumentsForBoth, upload)}
              handleRemoveFile={(name) => handleRemove(field as keyof RequiredDocumentsForBoth, name)}
              errorMessage={errors[field as keyof RequiredDocumentsForBoth]?.message}
            />
          ))}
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
        <OLMSButton
          title="Next"
          onPress={handleSubmit(handleStepSix, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default StateBothStepSix;
