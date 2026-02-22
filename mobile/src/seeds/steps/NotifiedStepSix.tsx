import React, { useEffect, useMemo } from 'react';
import { Text, View } from 'react-native';
import { Messages } from '../../../shared/utilities/messages';
import { formStyles } from './formstyles';
import OLMSButton from '../../shared/components/OLMSButton';
import { SeedsStateNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { useSeeds } from '../../composable/seeds';
import { RequiredDocumentsForNotified } from '../../../shared/interfaces/document/requiredDocuments.interface';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { Upload, Document } from '../../../shared/interfaces/document/document.interface';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BaseStepSixSchema, NotifiedAndNonNotifiedCommonSchema1, NotifiedExtraSchema } from '../../../shared/validation/schemas';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import z from 'zod';
import { ResponsiblePersonType } from '../../../shared/utilities/enum/responsiblePersonType';

interface Step {
  seedsStateNotifiedApplication: SeedsStateNotifiedApplication;
  nextStep: (data: RequiredDocumentsForNotified) => void;
  prevStep?: () => void;
}

const NotifiedStepSix: React.FC<Step> = ({ prevStep, seedsStateNotifiedApplication, nextStep }) => {
  const requiredDocsData =
    seedsStateNotifiedApplication?.formData?.notifiedRequiredDocuments ??
    ({} as RequiredDocumentsForNotified);
  
  const isBoth = seedsStateNotifiedApplication?.formData?.responsiblePersons?.some(
    (person) => person.responsibleFor === ResponsiblePersonType.BOTH
  );

  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  // Field mapping for document descriptions - matching web implementation
  type RequiredDocsFieldPaths = Exclude<keyof RequiredDocumentsForNotified, 'inspectionReport'>;

  const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    uploadSignedFormA: 'Upload Signed Form-A',
    requestLetter: 'Request Letter of the Firm',
    proofOfOwnership: 'Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage/ Processing & Packing Units is to be furnished.',
    legalCorrespondenceBioData: 'Bio-data of person responsible for legal correspondence (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc.',
    dayToDayAdminBio:
      'Nomination of authorized signatory of person responsible for day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) with age, residential address, AADHAAR No., phone No. etc. ',
    bothBioData:
      'Bio-data of person responsible for legal correspondence and day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc.',
    selfDeclaration:
      'In case of (i) Proprietorship firm- Self declaration (ii) Partnership firm- Partnership deed (iii) Private/Private Ltd -Memorandum of articles of association registered under companies Act (iv) Registered societies/Cooperatives/Federations Bye laws are to be furnished.',
    copyOfPlantRegistration: 'In case of rental premises of Sale/ Storage/ Processing & Packing Units - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures.',
    processingFacility: 'Details of processing facilities- (i) Details of machinery available, (ii) Crops that can be processed, (iii) Capacity of unit (iv) Certificate of APSSCA/SSCA (v) Electricity service connection particulars (vi)Lease agreement and the list of firms to whom the custom processing extended by the Lessor (in case of custom processing) etc.',
    detailsOfFarmer: 'Details of Farmer wise, variety wise seed production plan.',
    detailsOfMarketPlan: 'District wise Market plan.',
    latestNotifiedBreeder:
     'Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/Foundation seed/Parental lines duly mentioning the (i) Class of seed (ii) Label No.s/Tag No.s/Lot No.s (iii) date, Signature & stamp of SAU/ARS/ICAR/Govt Seed Supplying Agencies like AP Seeds, APOILFED, NSC etc.',
    otherDocs: 'Other documents if any relevant to Clause 5 of SCO,1983',
  };

  // Dynamic document fields based on isBoth condition - matching web implementation
  const documentFields: RequiredDocsFieldPaths[] = useMemo(() => {
    return isBoth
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
  }, [isBoth]);

  const CreateDynamicSchema = (isBoth: boolean) => {
    const baseSchema = BaseStepSixSchema.merge(
      NotifiedAndNonNotifiedCommonSchema1,
    ).merge(NotifiedExtraSchema);

    return baseSchema.superRefine((data, ctx) => {
      // For BOTH case, only validate the combined field
      if (isBoth) {
        if (!data.bothBioData?.length) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'At least one document is required',
            path: ['bothBioData']
          });
        }
      } else {
        // For separate fields case, validate both bio data fields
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
    });
  }

  const dynamicSchema = CreateDynamicSchema(isBoth || false);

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
      legalCorrespondenceBioData: requiredDocsData.legalCorrespondenceBioData,
      dayToDayAdminBio: requiredDocsData.dayToDayAdminBio,
      selfDeclaration: requiredDocsData.selfDeclaration ?? ([] as Document[]),
      otherDocs: requiredDocsData.otherDocs ?? ([] as Document[]),
      copyOfPlantRegistration: requiredDocsData.copyOfPlantRegistration ?? ([] as Document[]),
      processingFacility: requiredDocsData.processingFacility ?? ([] as Document[]),
      detailsOfFarmer: requiredDocsData.detailsOfFarmer ?? ([] as Document[]),
      detailsOfMarketPlan: requiredDocsData.detailsOfMarketPlan ?? ([] as Document[]),
      latestNotifiedBreeder: requiredDocsData.latestNotifiedBreeder ?? ([] as Document[]),
      inspectionReport: requiredDocsData.inspectionReport ?? ([] as Document[]),
      bothBioData: requiredDocsData.bothBioData
    },
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset(requiredDocsData);
    }
  }, [seedsStateNotifiedApplication, requiredDocsData, control, reset]);


  const handleDocumentUpload = async (field: keyof RequiredDocumentsForNotified, file: Upload) => {
    if (!file || !seedsStateNotifiedApplication?.id) return;

    showLoading();
    try {
      const res = await fileUpload(seedsStateNotifiedApplication.id, file);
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

  const handleRemove = async (field: keyof RequiredDocumentsForNotified, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedFormData: SeedsStateNotifiedApplication = {
        ...seedsStateNotifiedApplication,
        formData: {
          ...seedsStateNotifiedApplication.formData,
          notifiedRequiredDocuments: {
            ...seedsStateNotifiedApplication.formData.notifiedRequiredDocuments,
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
      if (docToRemove && seedsStateNotifiedApplication.id)
        await deleteUploadFile(docToRemove.url, seedsStateNotifiedApplication.id, updatedFormData);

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

  const handleStepSix = async (data: RequiredDocumentsForNotified) => {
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
              name={field}
              text={fieldToEnumMap[field]}
              label={field}
              handleSelectFile={(upload) => handleDocumentUpload(field, upload)}
              handleRemoveFile={(name) => handleRemove(field, name)}
              errorMessage={errors[field]?.message}
            />
          ))}
          <OLMSFileUploadItem
            control={control}
            name="inspectionReport"
            text="Inspection Report from designated authority"
            label="inspectionReport"
            handleSelectFile={(upload) => handleDocumentUpload('inspectionReport', upload)}
            handleRemoveFile={(name) => handleRemove('inspectionReport', name)}
            errorMessage={errors.inspectionReport?.message}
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

export default NotifiedStepSix;
