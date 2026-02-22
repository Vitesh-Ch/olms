import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PesticidesNocFormBReqDocs } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBReqDocs.interface';
import { PesticidesNocFormBApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { formStyles } from '../../../seeds/steps/formstyles';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { NocDocsSchemaMobile } from '../../../../shared/validation/pesticides-schemas';

interface Step {
  nextStep: (data: PesticidesNocFormBReqDocs) => void;
  prevStep: () => void;
  pesticidesData: PesticidesNocFormBApplication;
}

const NocStepFive: React.FC<Step> = ({ pesticidesData, nextStep, prevStep }) => {
  const requiredDocsData =
    pesticidesData?.formData?.nocRequiredDocs ?? ({} as PesticidesNocFormBReqDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(NocDocsSchemaMobile),
    mode: 'all',
    defaultValues: {
      appliedPersonLicenseCopy: requiredDocsData.appliedPersonLicenseCopy ?? ([] as Document[]),
      premisesProviderLicenseCopy:
        requiredDocsData.premisesProviderLicenseCopy ?? ([] as Document[]),
      leaveAgreement: requiredDocsData.leaveAgreement ?? ([] as Document[]),
      cibrcCertificate: requiredDocsData.cibrcCertificate ?? ([] as Document[]),
    },
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset(requiredDocsData);
    }
  }, [pesticidesData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof PesticidesNocFormBReqDocs, file: Upload) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocs = watch(`${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof PesticidesNocFormBReqDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: PesticidesNocFormBApplication = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          nocRequiredDocs: {
            ...pesticidesData.formData.nocRequiredDocs,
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
      if (docToRemove && pesticidesData.id)
        await deleteUploadFile(docToRemove.url, pesticidesData.id, updatedApplication);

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

  const handleStepSix = async (data: PesticidesNocFormBReqDocs) => {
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
      <View>
        <OLMSFileUploadItem
          control={control}
          name="appliedPersonLicenseCopy"
          text="Copy of Manufacturing License of a person who are applied"
          label="appliedPersonLicenseCopy"
          handleSelectFile={(upload) => handleDocumentUpload('appliedPersonLicenseCopy', upload)}
          handleRemoveFile={(name) => handleRemove('appliedPersonLicenseCopy', name)}
          errorMessage={errors.appliedPersonLicenseCopy?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="premisesProviderLicenseCopy"
          text="Copy of Manufacturing License of a person who are providing premises"
          label="premisesProviderLicenseCopy"
          handleSelectFile={(upload) => handleDocumentUpload('premisesProviderLicenseCopy', upload)}
          handleRemoveFile={(name) => handleRemove('premisesProviderLicenseCopy', name)}
          errorMessage={errors.premisesProviderLicenseCopy?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="leaveAgreement"
          text="Leave and cense agreement between two firms"
          label="leaveAgreement"
          handleSelectFile={(upload) => handleDocumentUpload('leaveAgreement', upload)}
          handleRemoveFile={(name) => handleRemove('leaveAgreement', name)}
          errorMessage={errors.leaveAgreement?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="cibrcCertificate"
          text="Notarized Registration CIBR Certificates of the products"
          label="cibrcCertificate"
          handleSelectFile={(upload) => handleDocumentUpload('cibrcCertificate', upload)}
          handleRemoveFile={(name) => handleRemove('cibrcCertificate', name)}
          errorMessage={errors.cibrcCertificate?.message}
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
          title="Preview"
          onPress={handleSubmit(handleStepSix)}
          rightIcon="chevron-forward"
          // disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default NocStepFive;
