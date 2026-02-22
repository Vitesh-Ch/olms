import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Messages } from '../../../shared/utilities/messages';
import { formStyles } from './formstyles';
import OLMSButton from '../../shared/components/OLMSButton';
import { StateNewLicenseNonNotified } from '../../../shared/interfaces/checkList/seeds/state/stateNewLicense';
import { useSeeds } from '../../composable/seeds';
import { RequiredDocumentsForNonNotified } from '../../../shared/interfaces/document/requiredDocuments.interface';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { SeedsStateNonNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication';
import { Upload } from '../../../shared/interfaces/document/document.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { BaseStepSixSchema, NonNotifiedExtraSchema, NonNotifiedStepSixSchema, NotifiedAndNonNotifiedCommonSchema } from '../../../shared/validation/schemas';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { ResponsiblePersonType } from '../../../shared/utilities/enum/responsiblePersonType';
import z from 'zod';

interface Step {
  seedsStateNonNotifiedApplication: SeedsStateNonNotifiedApplication;
  nextStep: (data: RequiredDocumentsForNonNotified) => void;
  prevStep?: () => void;
}

const NonNotifiedStepSix: React.FC<Step> = ({
  prevStep,
  nextStep,
  seedsStateNonNotifiedApplication,
}) => {
  const requiredDocsData =
    seedsStateNonNotifiedApplication?.formData?.nonNotifiedRequiredDocuments ??
    ({} as RequiredDocumentsForNonNotified);
  const isResponsibleFor = seedsStateNonNotifiedApplication?.formData?.responsiblePersons[0]?.responsibleFor;

  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const CreateDynamicSchema = (responsibleFor: string) => {
    const baseSchema = BaseStepSixSchema.merge(NotifiedAndNonNotifiedCommonSchema)
      .merge(NonNotifiedExtraSchema);

    return baseSchema.superRefine((data, ctx) => {
    // Validate LEGAL_MATTERS specifically
     if (responsibleFor === ResponsiblePersonType.LEGAL_MATTERS) {
      if (!data.legalCorrespondenceBioData?.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'At least one document is required',
          path: ['legalCorrespondenceBioData']
        });
        
      }
       if ( !data.dayToDayAdminBio?.length ) {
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

  const dynamicSchema = CreateDynamicSchema(isResponsibleFor|| '');


  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<RequiredDocumentsForNonNotified>({
    resolver: zodResolver(dynamicSchema),
    mode: 'all',
    defaultValues: {
      uploadSignedFormA: requiredDocsData.uploadSignedFormA ?? ([] as Document[]),
      requestLetter: requiredDocsData.requestLetter ?? ([] as Document[]),
      proofOfOwnership: requiredDocsData.proofOfOwnership ?? ([] as Document[]),
      legalCorrespondenceBioData: requiredDocsData.legalCorrespondenceBioData,
      dayToDayAdminBio: requiredDocsData.dayToDayAdminBio ,
      selfDeclaration: requiredDocsData.selfDeclaration ?? ([] as Document[]),
      copyOfPlantRegistration: requiredDocsData.copyOfPlantRegistration ?? ([] as Document[]),
      processingFacility: requiredDocsData.processingFacility ?? ([] as Document[]),
      detailsOfFarmer: requiredDocsData.detailsOfFarmer ?? ([] as Document[]),
      detailsOfMarketPlan: requiredDocsData.detailsOfMarketPlan ?? ([] as Document[]),
      inspectionReport: requiredDocsData.inspectionReport ?? ([] as Document[]),
      otherDocs: requiredDocsData.otherDocs ?? ([] as Document[]),
      morphologicalCharacters: requiredDocsData.morphologicalCharacters ?? ([] as Document[]),
      dateOnYeildEvaluation: requiredDocsData.dateOnYeildEvaluation ?? ([] as Document[]),
      evaluationReports: requiredDocsData.evaluationReports ?? ([] as Document[]),
      // geacApproval: requiredDocsData. ?? ([] as Document[]),
      germplasmInformation: requiredDocsData.germplasmInformation ?? ([] as Document[]),
      bothBioData: requiredDocsData.bothBioData ,
      latestNotifiedBreeder: requiredDocsData.latestNotifiedBreeder ?? ([] as Document[]),
    } ,
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset(requiredDocsData);
    }
  }, [seedsStateNonNotifiedApplication, requiredDocsData, control, reset]);

  type FileType =
    'uploadSignedFormA' |
    'requestLetter' |
    'proofOfOwnership' |
    'legalCorrespondenceBioData' |
    'dayToDayAdminBio' |
    'selfDeclaration' |
    'copyOfPlantRegistration' |
    'processingFacility' |
    'detailsOfFarmer' |
    'detailsOfMarketPlan' |
    'inspectionReport' |
    'otherDocs' |
    'morphologicalCharacters' |
    'dateOnYeildEvaluation' |
    'evaluationReports' | 'germplasmInformation' | 'bothBioData';

  // Document label mapping aligned with web StepSevenStateNonNotified
  const fieldToText: Partial<Record<FileType, string>> = {
    uploadSignedFormA: 'Upload Signed Form-A',
    requestLetter: 'Request Letter of the Firm',
    proofOfOwnership:
      'Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage/ Processing & Packing Units is to be furnished.',
    legalCorrespondenceBioData:
      'Bio-data of person responsible for legal correspondence (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc.',
    dayToDayAdminBio:
      'Nomination of authorized signatory of person responsible for day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license, (ii) with age, residential address, AADHAAR No., phone No. etc. ',
    bothBioData:
      'Bio-data of person responsible for legal correspondence and day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc. ',
    selfDeclaration:
      'In case of (i) Proprietorship firm- Self declaration (ii) Partnership firm- Partnership deed (iii) Private/Private Ltd -Memorandum of articles of association registered under companies Act (iv) Registered societies/Cooperatives/Federations Bye laws are to be furnished.',
    copyOfPlantRegistration:
      'In case of rental premises of Sale/ Storage/ Processing & Packing Units - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures. ',
    processingFacility:
      'Details of processing facilities- (i) Details of machinery available, (ii) Crops that can be processed, (iii) Capacity of unit (iv) Certificate of APSSCA/SSCA (v) Electricity service connection particulars (vi)Lease agreement and the list of firms to whom the custom processing extended by the Lessor (in case of custom processing) etc.',
    detailsOfFarmer: 'Details of Farmer wise, variety wise seed production plan.',
    detailsOfMarketPlan: 'District wise Market plan.',
    otherDocs: 'Other documents if any relevant to Clause 5 of SCO,1983',
  };

  const handleDocumentUpload = async (
    field: FileType,
    file: Upload,
  ) => {
    if (!file || !seedsStateNonNotifiedApplication?.id) return;

    showLoading();
    try {
      const res = await fileUpload(seedsStateNonNotifiedApplication.id, file);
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

  const handleRemove = async (field: FileType, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedFormData: SeedsStateNonNotifiedApplication = {
        ...seedsStateNonNotifiedApplication,
        formData: {
          ...seedsStateNonNotifiedApplication.formData,
          nonNotifiedRequiredDocuments: {
            ...seedsStateNonNotifiedApplication.formData.nonNotifiedRequiredDocuments,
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
      if (docToRemove && seedsStateNonNotifiedApplication.id)
        await deleteUploadFile(
          docToRemove.url,
          seedsStateNonNotifiedApplication.id,
          updatedFormData,
        );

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
    prevStep?.();
  };

  const handleStepSix = async (data: RequiredDocumentsForNonNotified) => {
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
        <OLMSFileUploadItem
          control={control}
          name="uploadSignedFormA"
          text={fieldToText.uploadSignedFormA ?? 'Upload Form A with signature'}
          label="uploadSignedFormA"
          handleSelectFile={(upload) => handleDocumentUpload('uploadSignedFormA', upload)}
          handleRemoveFile={(name) => handleRemove('uploadSignedFormA', name)}
          errorMessage={errors.uploadSignedFormA?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="requestLetter"
          text={fieldToText.requestLetter ?? StateNewLicenseNonNotified[0].nonNotifiedItems[0].text}
          label="requestLetter"
          handleSelectFile={(upload) => handleDocumentUpload('requestLetter', upload)}
          handleRemoveFile={(name) => handleRemove('requestLetter', name)}
          errorMessage={errors.requestLetter?.message}
        />
        {(isResponsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES || isResponsibleFor === ResponsiblePersonType.LEGAL_MATTERS

        ) && <>
            <OLMSFileUploadItem
              control={control}
              name="legalCorrespondenceBioData"
              text={fieldToText.legalCorrespondenceBioData ?? StateNewLicenseNonNotified[0].nonNotifiedItems[3].text}
              label="legalCorrespondenceBioData"
              handleSelectFile={(upload) => handleDocumentUpload('legalCorrespondenceBioData', upload)}
              handleRemoveFile={(name) => handleRemove('legalCorrespondenceBioData', name)}
              errorMessage={errors.legalCorrespondenceBioData?.message}
            />
            <OLMSFileUploadItem
              control={control}
              name="dayToDayAdminBio"
              text={fieldToText.dayToDayAdminBio ?? StateNewLicenseNonNotified[0].nonNotifiedItems[4].text}
              label="dayToDayAdminBio"
              handleSelectFile={(upload) => handleDocumentUpload('dayToDayAdminBio', upload)}
              handleRemoveFile={(name) => handleRemove('dayToDayAdminBio', name)}
              errorMessage={errors.dayToDayAdminBio?.message}
            />
          </>
        }
        {isResponsibleFor === ResponsiblePersonType.BOTH && (
          <>
            <OLMSFileUploadItem
              control={control}
              name="bothBioData"
              text={fieldToText.bothBioData ?? StateNewLicenseNonNotified[0].nonNotifiedItems[18].text}
              label="bothBioData"
              handleSelectFile={(upload) => handleDocumentUpload('bothBioData', upload)}
              handleRemoveFile={(name) => handleRemove('bothBioData', name)}
              errorMessage={errors.bothBioData?.message}
            />
          </>
        )}

        <OLMSFileUploadItem
          control={control}
          name="selfDeclaration"
          text={fieldToText.selfDeclaration ?? StateNewLicenseNonNotified[0].nonNotifiedItems[5].text}
          label="selfDeclaration"
          handleSelectFile={(upload) => handleDocumentUpload('selfDeclaration', upload)}
          handleRemoveFile={(name) => handleRemove('selfDeclaration', name)}
          errorMessage={errors.selfDeclaration?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="proofOfOwnership"
          text={fieldToText.proofOfOwnership ?? StateNewLicenseNonNotified[0].nonNotifiedItems[6].text}
          label="proofOfOwnership"
          handleSelectFile={(upload) => handleDocumentUpload('proofOfOwnership', upload)}
          handleRemoveFile={(name) => handleRemove('proofOfOwnership', name)}
          errorMessage={errors.proofOfOwnership?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="copyOfPlantRegistration"
          text={fieldToText.copyOfPlantRegistration ?? StateNewLicenseNonNotified[0].nonNotifiedItems[7].text}
          label="copyOfPlantRegistration"
          handleSelectFile={(upload) => handleDocumentUpload('copyOfPlantRegistration', upload)}
          handleRemoveFile={(name) => handleRemove('copyOfPlantRegistration', name)}
          errorMessage={errors.copyOfPlantRegistration?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="processingFacility"
          text={fieldToText.processingFacility ?? StateNewLicenseNonNotified[0].nonNotifiedItems[8].text}
          label="processingFacility"
          handleSelectFile={(upload) => handleDocumentUpload('processingFacility', upload)}
          handleRemoveFile={(name) => handleRemove('processingFacility', name)}
          errorMessage={errors.processingFacility?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="detailsOfFarmer"
          text={fieldToText.detailsOfFarmer ?? StateNewLicenseNonNotified[0].nonNotifiedItems[9].text}
          label="detailsOfFarmer"
          handleSelectFile={(upload) => handleDocumentUpload('detailsOfFarmer', upload)}
          handleRemoveFile={(name) => handleRemove('detailsOfFarmer', name)}
          errorMessage={errors.detailsOfFarmer?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="detailsOfMarketPlan"
          text={fieldToText.detailsOfMarketPlan ?? StateNewLicenseNonNotified[0].nonNotifiedItems[10].text}
          label="detailsOfMarketPlan"
          handleSelectFile={(upload) => handleDocumentUpload('detailsOfMarketPlan', upload)}
          handleRemoveFile={(name) => handleRemove('detailsOfMarketPlan', name)}
          errorMessage={errors.detailsOfMarketPlan?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="morphologicalCharacters"
          text={StateNewLicenseNonNotified[0].nonNotifiedItems[11].text}
          label="morphologicalCharacters"
          handleSelectFile={(upload) => handleDocumentUpload('morphologicalCharacters', upload)}
          handleRemoveFile={(name) => handleRemove('morphologicalCharacters', name)}
          errorMessage={errors.morphologicalCharacters?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="evaluationReports"
          text={StateNewLicenseNonNotified[0].nonNotifiedItems[12].text}
          label="evaluationReports"
          handleSelectFile={(upload) => handleDocumentUpload('evaluationReports', upload)}
          handleRemoveFile={(name) => handleRemove('evaluationReports', name)}
          errorMessage={errors.evaluationReports?.message}
        />

        <OLMSFileUploadItem
          control={control}
          name="germplasmInformation"
          text={StateNewLicenseNonNotified[0].nonNotifiedItems[13].text}
          label="germplasmInformation"
          handleSelectFile={(upload) => handleDocumentUpload('germplasmInformation', upload)}
          handleRemoveFile={(name) => handleRemove('germplasmInformation', name)}
          errorMessage={errors.germplasmInformation?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="inspectionReport"
          text={StateNewLicenseNonNotified[0].nonNotifiedItems[14].text}
          label="inspectionReport"
          handleSelectFile={(upload) => handleDocumentUpload('inspectionReport', upload)}
          handleRemoveFile={(name) => handleRemove('inspectionReport', name)}
          errorMessage={errors.inspectionReport?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="otherDocs"
          text={fieldToText.otherDocs ?? StateNewLicenseNonNotified[0].nonNotifiedItems[15].text}
          label="otherDocs"
          handleSelectFile={(upload) => handleDocumentUpload('otherDocs', upload)}
          handleRemoveFile={(name) => handleRemove('otherDocs', name)}
          errorMessage={errors.otherDocs?.message}
        />

        <OLMSFileUploadItem
          control={control}
          name="dateOnYeildEvaluation"
          text={StateNewLicenseNonNotified[0].nonNotifiedItems[16].text}
          label="dateOnYeildEvaluation"
          handleSelectFile={(upload) => handleDocumentUpload('dateOnYeildEvaluation', upload)}
          handleRemoveFile={(name) => handleRemove('dateOnYeildEvaluation', name)}
          errorMessage={errors.dateOnYeildEvaluation?.message}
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

export default NonNotifiedStepSix;
