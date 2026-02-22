import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import {
  CancelLicenseReqDocs,
  DistrictAmendmentType,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { useSeeds } from '../../../composable/seeds';
import OLMSButton from '../../../shared/components/OLMSButton';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import { formStyles } from '../../steps/formstyles';
import {
  AmendmentType,
  FormDataType,
  SeedsStateApplicationType,
} from '../../../../shared/interfaces/seeds/seedsTypes';
import { SeedsDistrictApplication } from '../../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';


interface StepProps {
  application: SeedsStateApplicationType | SeedsDistrictApplication;
  nextStep: (data: Partial<DistrictAmendmentType>) => void;
  prevStep: () => void;
}

const LicenseCancellation: React.FC<StepProps> = ({ application, nextStep, prevStep }) => {
  const cancelLicenseData =
    application.amendmentData?.requestCancellationOfLicense || ({} as CancelLicenseReqDocs);

  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const _defaultValues: Partial<DistrictAmendmentType> = {
    requestCancellationOfLicense: {
      requestLetter:
        cancelLicenseData?.requestLetter?.length > 0
          ? cancelLicenseData?.requestLetter
          : ([] as Document[]),
      originalSeedLicense:
        cancelLicenseData?.originalSeedLicense?.length > 0
          ? cancelLicenseData?.originalSeedLicense
          : ([] as Document[]),
      nonConvictionCertificate:
        cancelLicenseData?.nonConvictionCertificate?.length >0
          ? cancelLicenseData?.nonConvictionCertificate
          : ([] as Document[]),
    },
  };

  const LicenseCancellationSchema = z.object({
    requestCancellationOfLicense: z.object({
      requestLetter: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      originalSeedLicense: z
        .array(DocumentSchemaMobile)
        .nonempty('At least one document is required'),

      nonConvictionCertificate :z.array(DocumentSchemaMobile).nonempty('At least one document is required'),

    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    setValue,
    reset,
    clearErrors,
    watch,
  } = useForm({
    resolver: zodResolver(LicenseCancellationSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues, { keepErrors: true, keepDirty: true });
    }
  }, [cancelLicenseData, _defaultValues, control, reset]);

  //  const handleDocumentUpload = async (
  //     field: keyof CancelLicenseReqDocs,
  //     file: Upload,
    
  //   ) => {
  //     if (!file || !application?.id) return;
  
  //     showLoading();
  //     try {
  //       const res = await fileUpload(application.id, file);
  //       if (res && Array.isArray(res[field])) {
  //         const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
  //         const existingDocs =
  //           watch(`requestCancellationOfLicense.${field}`) || [];
  //         const updatedDocs = [...existingDocs, ...newDocs].filter(
  //           (doc, index, self) =>
  //             index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
  //         );
  
  //         setValue(`requestCancellationOfLicense.${field}`, updatedDocs, {
  //           shouldValidate: true,
  //         });
  //         // clearErrors(`requestCancellationOfLicense.${field}`);
  //       }
  //     } catch (error) {
  //       console.error('Upload error:', error);
  //       console.log('Error uploading file:', error);
  //     } finally {
  //       hideLoading();
  //     }
  //   };

    const handleDocumentUpload = async (field: keyof CancelLicenseReqDocs, file: Upload) => {
      if (!file || !application?.id) return;
  
      showLoading();
      try {
        const res = await fileUpload(application.id, file);
        if (res && Array.isArray(res[field])) {
          const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
          const existingDocs = watch(`requestCancellationOfLicense.${field}`) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, index, self) =>
              index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );
  
          setValue(`requestCancellationOfLicense.${field}`, updatedDocs, {
            shouldValidate: true,
          });
        }
      } catch (error) {
        console.error('Upload error:', error);
        console.log('Error uploading file:', error);
      } finally {
        hideLoading();
      }
    };
const handleRemove = async (
    field: keyof CancelLicenseReqDocs,
    fileName: string,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`requestCancellationOfLicense.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs
            : {
            ...application?.amendmentData?.requestCancellationOfLicense,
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
      if (docToRemove && application.id)
        await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
      setValue(
        `requestCancellationOfLicense.${field}`,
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

  const handleNext = (data: Partial<DistrictAmendmentType>) => {
    console.log('Validated Data for Amendment step of purchase or taken over of firm:', data);
    nextStep(data);
  };
  const handleValidation = (errors: unknown) => {
        console.log('errors for step one', JSON.stringify(errors));
    };

  return (
    <>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>Change of inclusion of storage unit</Text>
      <OLMSFileUploadItem
        text="Request letter of the Firm"
        control={control}
        name="requestCancellationOfLicense.requestLetter"
        label="requestLetter"
        handleSelectFile={(upload) => handleDocumentUpload('requestLetter' as keyof CancelLicenseReqDocs, upload)}
        handleRemoveFile={(name) => handleRemove('requestLetter' as keyof CancelLicenseReqDocs, name)}
        errorMessage={errors.requestCancellationOfLicense?.requestLetter?.message}
      />
      <OLMSFileUploadItem
        text="Original Seed License"
        handleSelectFile={(upload) => handleDocumentUpload('originalSeedLicense' as keyof CancelLicenseReqDocs, upload)}
        control={control}
        name="requestCancellationOfLicense.originalSeedLicense"
        label="originalSeedLicense"
        handleRemoveFile={(name) => handleRemove('originalSeedLicense' as keyof CancelLicenseReqDocs, name)}
        errorMessage={errors.requestCancellationOfLicense?.originalSeedLicense?.message}
      />

      <OLMSFileUploadItem
        text="Non Conviction Certificate"
        handleSelectFile={(upload) => handleDocumentUpload('nonConvictionCertificate' as keyof CancelLicenseReqDocs, upload)}
        control={control}
        name="requestCancellationOfLicense.nonConvictionCertificate"
        label="nonConvictionCertificate"
        handleRemoveFile={(name) => handleRemove('nonConvictionCertificate'as keyof CancelLicenseReqDocs , name)}
        errorMessage={errors.requestCancellationOfLicense?.originalSeedLicense?.message}
      />

      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleNext,handleValidation)}
          rightIcon="chevron-forward"
          // disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </>
  );
};

const style = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },

  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },

  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

export default LicenseCancellation;
