import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import {
  CancelLicenseReqDocs,
  DistrictAmendmentType,
  RequiredDocsForDeletionOfStorageAddress,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { StorageDeletionAddress } from '../../../../shared/utilities/document-preview/seeds-amendments';
import { Messages } from '../../../../shared/utilities/messages';
import { StorageAddressDeletionSchema } from '../../../../shared/validation/schemas';
import { useSeeds } from '../../../composable/seeds';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import { formStyles } from '../../steps/formstyles';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { SeedsDistrictApplication } from '../../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import {
  AmendmentType,
  FormDataType,
  SeedsStateApplicationType,
} from '../../../../shared/interfaces/seeds/seedsTypes';
import { z } from 'zod';

interface DeletionAmendment {
  application: SeedsDistrictApplication | SeedsStateApplicationType;
  nextStep: (data: Partial<DistrictAmendmentType>) => void;
  prevStep: () => void;
}

const DeletionOfStorageProceesingUnit: React.FC<DeletionAmendment> = ({
  application,
  nextStep,
  prevStep,
}) => {
  const deletionOfStorage = application?.amendmentData?.deletionOfStorageUnit;
  const deletionOfStorageFormData = application?.formData?.storageAddresses;

  const _defaultValues: Partial<DistrictAmendmentType> = {
    deletionOfStorageUnit: {
      addresses:
        deletionOfStorageFormData?.length > 0 ? deletionOfStorageFormData : ([] as Address[]),
      requiredDocs: deletionOfStorage?.requiredDocs || {
        requestLetter: [],
        originalSeedLicense: [],
        validLeaseAgreement: [],
        selfDeclarationAuthorized: [],
        selfCertifiedNonConvictionCertificate: [],
        latestFormD: [],
        otherRelevantDocuments: [],
      },
    },
  };

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const DeletionOfStorageSchema = z.object({
    deletionOfStorageUnit: StorageAddressDeletionSchema,
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(DeletionOfStorageSchema),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues, { keepErrors: true, keepDirty: true });
    }
  }, [deletionOfStorage, deletionOfStorageFormData, _defaultValues, control, reset]);

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForDeletionOfStorageAddress,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
        const existingDocs = watch(`deletionOfStorageUnit.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`deletionOfStorageUnit.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (
    field: keyof RequiredDocsForDeletionOfStorageAddress,
    fileName: string,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`deletionOfStorageUnit.requiredDocs.${field}`) || [];
      const removeDoc = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeOfFirmSaleAddress?.requiredDocs,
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

      if (removeDoc && application.id)
        await deleteUploadFile(removeDoc.url, application.id, updatedApplication);
      setValue(
        `deletionOfStorageUnit.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const { fields, remove } = useFieldArray({
    control,
    name: 'deletionOfStorageUnit.addresses',
  });

  const renderAddress = () =>
    fields.map((field, index) => (
      <View key={field.id} style={styles.insideAddress}>
        <View style={styles.removeContainer}>
          <Text style={styles.cardHeader}>
            {Messages.DisplayMessages.ammendments.deletionOfStorageUnits.subTitle1} {index + 1}
          </Text>
          {fields.length > 1 && (
            <View style={styles.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => remove(index)}
              />
            </View>
          )}
        </View>
        <OLMSAddressField
          control={control}
          namePrefix={`deletionOfStorageUnit.addresses.${index}`}
          errors={errors.deletionOfStorageUnit?.addresses?.[index]}
          isDisable
        />
      </View>
    ));

  const handlePrevious = () => {
    prevStep();
  };

  const submitStorageAddressDeletion = (data: Partial<DistrictAmendmentType>) => {
    console.log('Validated Data for Amendment step of StorageAddressDeletion:', data);
    nextStep(data);
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  return (
    <View>
      {fields.length === 1 ? (
        <View style={styles.singleUnitMessageContainer}>
          <Text style={styles.singleUnitMessage}>
            This license has only one storage/processing unit and cannot be deleted
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.headingTextContainer}>
            <Text style={styles.headingText}>
              {Messages.DisplayMessages.ammendments.deletionOfStorageUnits.title1}
            </Text>
          </View>

          <View style={styles.addressContainer}>{renderAddress()}</View>

          <View style={styles.headingTextContainer}>
            <Text style={styles.headingText}>
              {Messages.DisplayMessages.ammendments.deletionOfStorageUnits.title2}
              <Text style={styles.requiredIcon}>*</Text>
            </Text>
            <Text style={styles.helpText}>
              {Messages.DisplayMessages.ammendments.deletionOfStorageUnits.subTitle2}
            </Text>
          </View>

          <View>
            {Object.entries(StorageDeletionAddress).map(([key, text]) => (
              <View key={key}>
                <OLMSFileUploadItem
                  control={control}
                  text={text}
                  name={`deletionOfStorageUnit.requiredDocs.${key as keyof RequiredDocsForDeletionOfStorageAddress}`}
                  label={key}
                  handleSelectFile={(upload) =>
                    handleDocumentUpload(
                      key as keyof RequiredDocsForDeletionOfStorageAddress,
                      upload,
                    )
                  }
                  handleRemoveFile={(name) =>
                    handleFileUploadRemove(
                      key as keyof RequiredDocsForDeletionOfStorageAddress,
                      name,
                    )
                  }
                  errorMessage={
                    errors.deletionOfStorageUnit?.requiredDocs?.[
                      key as keyof RequiredDocsForDeletionOfStorageAddress
                    ]?.message
                  }
                />
              </View>
            ))}
          </View>
        </>
      )}

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(submitStorageAddressDeletion, handleValidation)}
          rightIcon="chevron-forward"
          // disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headingTextContainer: {
    marginBottom: 10,
    marginTop: 20,
  },
  singleUnitMessageContainer: {
    margin: 20,
    paddingBottom: 400,
  },
  singleUnitMessage: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_error_red,
    textAlign: 'center',
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  helpText: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: 500,
    color: theme.colors.olms_primary_black,
    marginTop: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  addressContainer: { backgroundColor: theme.colors.olms_white_smoke, borderRadius: 10 },
  closeIcon: { flexDirection: 'row-reverse' },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  insideAddress: {
    margin: 20,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
});

export default DeletionOfStorageProceesingUnit;
