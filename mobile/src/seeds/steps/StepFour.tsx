import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import OLMSButton from '../../shared/components/OLMSButton';
import { theme } from '../../theme/core';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { zodResolver } from '@hookform/resolvers/zod';
import { Messages } from '../../../shared/utilities/messages';
import { useFieldArray, useForm } from 'react-hook-form';
import { SeedsDistrictFormData } from '../../../shared/interfaces/seeds/district/seedsDistrictFormData';
import { SeedsDistrictApplication } from '../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { Crop } from '../../../shared/utilities/enum/crop';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import { z } from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSMultiSelectField from '../../shared/components/OLMSMultiSelectField';
import { confirmDelete } from '../../shared/utilities/confirm-delete';
import { formStyles } from './formstyles';
import {
  cropValidation,
  dateValidation,
  nameValidation,
  nameValidationWithChars,
} from '../../../shared/validation/validation-schema';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { useSeeds } from '../../composable/seeds';

interface Step {
  seedsDistrictApplication?: SeedsDistrictApplication;
  nextStep: (data: Partial<SeedsDistrictFormData>) => void;
  prevStep: () => void;
}

const Step4: React.FC<Step> = ({ seedsDistrictApplication, nextStep, prevStep }) => {
  const sourceCertificateDetailsData =
    seedsDistrictApplication?.formData?.sourceCertificateDetails ?? [];

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const sourceCertificatesSchema = z.object({
    firmName: nameValidation('Firm Name'),
    firmAddress: nameValidationWithChars('Firm Address'),
    licenseNumber: nameValidationWithChars('Seed License Number'),
    expiryDate: dateValidation('Expiry date'),
    cropKind: cropValidation('crop kind'),
    sourceCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  });

  const validationSchema = z.object({
    sourceCertificateDetails: z.array(sourceCertificatesSchema),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<Partial<SeedsDistrictFormData>>({
    resolver: zodResolver(validationSchema),
    mode: 'all',
    defaultValues: {
      sourceCertificateDetails:
        sourceCertificateDetailsData.length > 0
          ? sourceCertificateDetailsData
          : [
              {
                firmName: '',
                firmAddress: '',
                licenseNumber: '',
                expiryDate: undefined,
                cropKind: [],
                sourceCertificate: [] as Document[],
              },
            ],
    },
  });

  useEffect(() => {
    const defaultValues = {
      sourceCertificateDetails: sourceCertificateDetailsData || [],
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [sourceCertificateDetailsData, reset, control._defaultValues]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'sourceCertificateDetails',
  });

  const cropData = Object.entries(Crop).map(([key, value]) => ({
    label: value,
    value: key as Crop,
  }));

  const handleDocumentUpload = async (file: Upload, index: number) => {
    if (!file || !seedsDistrictApplication?.id) return;

    showLoading();
    try {
      const res = await fileUpload(seedsDistrictApplication.id, file);
      if (res && Array.isArray(res['sourceCertificate'])) {
        const newDocs = res['sourceCertificate'].map(({ name, id, url, label }) => ({ name, id, url, label }));

        const existingDocs = watch(`sourceCertificateDetails.${index}.sourceCertificate`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        setValue(`sourceCertificateDetails.${index}.sourceCertificate`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (fileName: string, index: number) => {
    try {
      if (!fileName || !seedsDistrictApplication?.id) return;
      showLoading();
      const docs = watch(`sourceCertificateDetails.${index}.sourceCertificate`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: SeedsDistrictApplication = {
        ...seedsDistrictApplication,
        formData: {
          ...seedsDistrictApplication.formData,
          sourceCertificateDetails: seedsDistrictApplication.formData.sourceCertificateDetails.map(
            (item, i) => {
              if (i === index) {
                return {
                  ...item,
                  sourceCertificate: docs.reduce((acc: Document[], doc) => {
                    if (doc.name === fileName) {
                      return acc;
                    } else {
                      return [...acc, doc];
                    }
                  }, [] as Document[]),
                };
              }
              return item;
            },
          ),
        },
      };
      if (docToRemove && seedsDistrictApplication.id)
        await deleteUploadFile(docToRemove.url, seedsDistrictApplication.id, updatedApplication);

      setValue(
        `sourceCertificateDetails.${index}.sourceCertificate`,
        docs.filter((doc) => doc.name !== fileName),
        {
          shouldValidate: true,
        },
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const renderCertificates = () =>
    fields.map((field, index) => (
      <View key={field.id} style={style.certificateSection}>
        <View style={style.removeContainer}>
          <Text style={style.subHeadingText}>
            {Messages.PageDescriptions.step4.subTitle} {index + 1}
          </Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this source certificate ${index + 1}?`,
                    () => remove(index),
                  )
                }
              />
            </View>
          )}
        </View>
        <OLMSInputField
          label="Name of Firm"
          control={control}
          name={`sourceCertificateDetails.${index}.firmName`}
          errorMessage={errors.sourceCertificateDetails?.[index]?.firmName?.message}
        />
        <OLMSInputField
          label="Address of the Firm"
          control={control}
          name={`sourceCertificateDetails.${index}.firmAddress`}
          errorMessage={errors.sourceCertificateDetails?.[index]?.firmAddress?.message}
        />
        <OLMSInputField
          label="Seed License Number"
          control={control}
          name={`sourceCertificateDetails.${index}.licenseNumber`}
          errorMessage={errors.sourceCertificateDetails?.[index]?.licenseNumber?.message}
        />
        <OLMSDatePicker
          label="Valid Upto"
          name={`sourceCertificateDetails.${index}.expiryDate`}
          control={control}
          errorMessage={errors.sourceCertificateDetails?.[index]?.expiryDate?.message}
          allowPastDates={false}
        />
        <OLMSMultiSelectField
          label="Crop Name"
          control={control}
          name={`sourceCertificateDetails.${index}.cropKind`}
          data={cropData}
          errorMessage={errors?.sourceCertificateDetails?.[index]?.cropKind?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name={`sourceCertificateDetails.${index}.sourceCertificate`}
          text="Certificate of Source of seed from Seed Producer Companies"
          label="sourceCertificate"
          handleSelectFile={(upload) => handleDocumentUpload(upload, index)}
          handleRemoveFile={(name) => handleRemove(name, index)}
          errorMessage={errors?.sourceCertificateDetails?.[index]?.sourceCertificate?.message}
        />
        {index === fields.length - 1 && (
          <View style={style.container1}>
            <OLMSButton
              title="+ Add Certificate"
              onPress={() =>
                append({
                  firmName: '',
                  firmAddress: '',
                  licenseNumber: '',
                  expiryDate: undefined,
                  cropKind: [],
                })
              }
              disabled={!isValid || isSubmitting}
              buttonSizeStyle={style.buttonContainer1}
              buttonStyle={style.buttonText}
            />
          </View>
        )}
      </View>
    ));

  const handlePrevious = () => {
    prevStep();
  };

  const handleStepFour = (data: Partial<SeedsDistrictFormData>) => {
    console.log('Validated Data step four:', JSON.stringify(data));
    nextStep(data);
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation errors:', JSON.stringify(errors));
  };

  return (
    <View style={style.container}>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>{Messages.PageDescriptions.step4.title}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.boxContainer}>{renderCertificates()}</View>
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev={true}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepFour, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    padding: 20,
  },
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  boxContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
    backgroundColor: theme.colors.olms_primary_white,
  },

  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  certificateSection: {
    marginBottom: 10,
  },
  buttonContainer1: {
    width: Platform.OS === 'android' ? 150 : 200,
    marginTop: 10,
  },
  container1: {
    flexDirection: 'row-reverse',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
});

export default Step4;
