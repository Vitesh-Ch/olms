import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Messages } from '../../../shared/utilities/messages';
import { formStyles } from './formstyles';
import OLMSButton from '../../shared/components/OLMSButton';
import { SeedsDistrictApplication } from '../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { useSeeds } from '../../composable/seeds';
import DistrictNewLicense from '../../../shared/interfaces/checkList/seeds/district/districtNewLicense';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { Upload, Document } from '../../../shared/interfaces/document/document.interface';
import { RequiredDocumentsForDistrict } from '../../../shared/interfaces/document/requiredDocuments.interface';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BaseStepSixSchema, DistrictStepSixSchema, NonNotifiedExtraSchema, NotifiedAndNonNotifiedCommonSchema } from '../../../shared/validation/schemas';
import z from 'zod';
import { ResponsiblePersonType } from '../../../shared/utilities/enum/responsiblePersonType';

interface Step {
  seedsApplication: SeedsDistrictApplication;
  nextStep: (data: RequiredDocumentsForDistrict) => void;
  prevStep: () => void;
}

const SixthForm: React.FC<Step> = ({ seedsApplication, nextStep, prevStep }) => {
  const requiredDocsData =
    seedsApplication?.formData?.requiredDocuments ?? ({} as RequiredDocumentsForDistrict);
  const isResponsibleFor = seedsApplication?.formData?.responsiblePersons[0]?.responsibleFor;
  const isBoth = seedsApplication?.formData?.responsiblePersons?.some(person => person.responsibleFor === ResponsiblePersonType.BOTH);

  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const CreateDynamicSchema = (responsibleFor: string) => {
    const baseSchema = DistrictStepSixSchema
    return baseSchema.superRefine((data, ctx) => {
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
      rentalSaleStorage: requiredDocsData.rentalSaleStorage ?? ([] as Document[]),
      DetailsProcessingFacilities: requiredDocsData.DetailsProcessingFacilities ?? ([] as Document[]),
      otherDocs: requiredDocsData.otherDocs ?? ([] as Document[]),
      bothBioData: requiredDocsData.bothBioData ?? ([] as Document[])
    },
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset(requiredDocsData);
    }
  }, [seedsApplication, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof RequiredDocumentsForDistrict, file: Upload) => {
    if (!file || !seedsApplication?.id) return;
    showLoading();
    try {
      const res = await fileUpload(seedsApplication.id, file);
      // console.log(res);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        //console.log(newDocs);
        if (field === 'uploadSignedFormA') {
          setValue(`${field}`, newDocs, { shouldValidate: true });
        } else {
          const existingDocs = watch(field as keyof RequiredDocumentsForDistrict) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, index, self) =>
              index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );
          // console.log(updatedDocs, 'updatedDocs');
          setValue(`${field}`, updatedDocs, { shouldValidate: true });
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocumentsForDistrict, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: SeedsDistrictApplication = {
        ...seedsApplication,
        formData: {
          ...seedsApplication.formData,
          requiredDocuments: {
            ...seedsApplication.formData.requiredDocuments,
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
        await deleteUploadFile(docToRemove.url, seedsApplication.id, updatedApplication);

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

  const handleStepSix = async (data: RequiredDocumentsForDistrict) => {
    console.log('Step Six Data:', data);
    nextStep(data);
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
        <OLMSFileUploadItem
          control={control}
          name="uploadSignedFormA"
          text="Upload Signed Form-A"
          label="uploadSignedFormA"
          handleSelectFile={(upload) => handleDocumentUpload('uploadSignedFormA', upload)}
          handleRemoveFile={(name) => handleRemove('uploadSignedFormA', name)}
          errorMessage={errors.uploadSignedFormA?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="requestLetter"
          text={DistrictNewLicense[0].newDistrictLicense[0].text}
          label="requestLetter"
          handleSelectFile={(upload) => handleDocumentUpload('requestLetter', upload)}
          handleRemoveFile={(name) => handleRemove('requestLetter', name)}
          errorMessage={errors.requestLetter?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="proofOfOwnership"
          text="Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage/ Processing & Packing Units is to be furnished."
          label="proofOfOwnership"
          handleSelectFile={(upload) => handleDocumentUpload('proofOfOwnership', upload)}
          handleRemoveFile={(name) => handleRemove('proofOfOwnership', name)}
          errorMessage={errors.proofOfOwnership?.message}
        />
        {!isBoth && (isResponsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES || isResponsibleFor === ResponsiblePersonType.LEGAL_MATTERS) && (
          <>
            <OLMSFileUploadItem
              control={control}
              name="legalCorrespondenceBioData"
              text="Bio-data of person responsible for legal correspondence (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc."
              label="legalCorrespondenceBioData"
              handleSelectFile={(upload) => handleDocumentUpload('legalCorrespondenceBioData', upload)}
              handleRemoveFile={(name) => handleRemove('legalCorrespondenceBioData', name)}
              errorMessage={errors.legalCorrespondenceBioData?.message}
            />
            <OLMSFileUploadItem
              control={control}
              name="dayToDayAdminBio"
              text="Nomination of authorized signatory of person responsible for day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) with age, residential address, AADHAAR No., phone No. etc."
              label="dayToDayAdminBio"
              handleSelectFile={(upload) => handleDocumentUpload('dayToDayAdminBio', upload)}
              handleRemoveFile={(name) => handleRemove('dayToDayAdminBio', name)}
              errorMessage={errors.dayToDayAdminBio?.message}
            />
          </>
        )}
        {isBoth && (
          <>
            <OLMSFileUploadItem
              control={control}
              name="bothBioData"
              text="Bio-data of person responsible for legal correspondence and day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc."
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
          text="In case of (i) Proprietorship firm- Self declaration (ii) Partnership firm- Partnership deed (iii) Private/Private Ltd -Memorandum of articles of association registered under companies Act (iv) Registered societies/Cooperatives/Federations Bye laws are to be furnished."
          label="selfDeclaration"
          handleSelectFile={(upload) => handleDocumentUpload('selfDeclaration', upload)}
          handleRemoveFile={(name) => handleRemove('selfDeclaration', name)}
          errorMessage={errors.selfDeclaration?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="rentalSaleStorage"
          text="In case of rental premises of Sale/ Storage/ Processing & Packing Units - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures."
          label="rentalSaleStorage"
          handleSelectFile={(upload) => handleDocumentUpload('rentalSaleStorage', upload)}
          handleRemoveFile={(name) => handleRemove('rentalSaleStorage', name)}
          errorMessage={errors.rentalSaleStorage?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="DetailsProcessingFacilities"
          text="Details of processing facilities- (i) Details of machinery available, (ii) Crops that can be processed, (iii) Capacity of unit (iv) Certificate of APSSCA/SSCA (v) Electricity service connection particulars (vi)Lease agreement and the list of firms to whom the custom processing extended by the Lessor (in case of custom processing) etc."
          label="DetailsProcessingFacilities"
          handleSelectFile={(upload) => handleDocumentUpload('DetailsProcessingFacilities', upload)}
          handleRemoveFile={(name) => handleRemove('DetailsProcessingFacilities', name)}
          errorMessage={errors.DetailsProcessingFacilities?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="otherDocs"
          text="Other documents if any relevant to Clause 5 of SCO,1983"
          label="otherDocs"
          handleSelectFile={(upload) => handleDocumentUpload('otherDocs', upload)}
          handleRemoveFile={(name) => handleRemove('otherDocs', name)}
          errorMessage={errors.otherDocs?.message}
        />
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
          onPress={handleSubmit(handleStepSix)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default SixthForm;
