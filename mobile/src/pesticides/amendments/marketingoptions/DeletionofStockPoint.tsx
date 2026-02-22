import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useForm, Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { RequiredDocsForSaleStockPoint, DeletionOfSalePoint } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfStoragePoint';
import { pesticidesMarketingDeletionOfStoragePoint } from '../../../../shared/utilities/document-preview/pesticidesmarketing';
import { Address } from '../../../../shared/interfaces/address/address.interface';

interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}


const DeletionOfStock: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();
  const amendmentApplication = application?.amendmentData?.deletionOfSalePoint;

  // Normalize saleAddress to an array
  const rawAddresses = application?.formData?.saleAddress;
  const saleAddresses: Address[] = Array.isArray(rawAddresses)
    ? rawAddresses
    : rawAddresses && typeof rawAddresses === 'object' && Object.keys(rawAddresses).length > 0
      ? [rawAddresses]
      : [];

  // Check if there is only one address
  const [hasSingleStorage, setHasSingleStorage] = useState(saleAddresses.length === 1);

  useEffect(() => {
    setHasSingleStorage(saleAddresses.length === 1);
  }, [saleAddresses]);

  // Prepare data for OLMSMultiSelectField
  const storagePointOptions = saleAddresses.length > 0
    ? saleAddresses.map((address, index) => ({
        label: `${address.doorNo || 'N/A'}, ${address.location || 'N/A'}, ${address.district || 'N/A'} - ${address.pinCode || 'N/A'}`,
        value: index.toString(),
      }))
    : [];

  // Define the required documents schema
  const RequiredDocsSchema = z.object({
    copyOfPrevious: z.array(DocumentSchemaMobile).min(1, 'Copy of previous endorsement is required'),
    letterRequesting: z.array(DocumentSchemaMobile).min(1, 'Letter requesting deletion is required'),
    copyOfPesticide: z.array(DocumentSchemaMobile).min(1, 'Copy of pesticide license is required'),
    addressOfOffice: z.array(DocumentSchemaMobile).min(1, 'Copy of address of office is required'),
    copiesOfPCs: z.array(DocumentSchemaMobile).min(1, 'Copies of PCs are required'),
  });

  // Main form schema
  const DeletionOfSalePointSchema = z.object({
    deletionOfSalePoint: z.object({
      indexesToDelete: z.array(z.string()).min(1, 'At least one storage address must be selected for deletion'),
      nameOfAddress: z.array(z.string()).optional(),
      existingSaleAddress: z.array(z.any()).optional(),
      requiredDocs: RequiredDocsSchema,
    }),
  });

  const _defaultValues: Partial<MarketingAmendmentType> = {
    deletionOfSalePoint: {
      indexesToDelete: amendmentApplication?.indexesToDelete || [],
      nameOfAddress: amendmentApplication?.nameOfAddress || [],
      existingSaleAddress: saleAddresses,
      requiredDocs: amendmentApplication?.requiredDocs || {
        copyOfPrevious: [],
        letterRequesting: [],
        copyOfPesticide: [],
        addressOfOffice: [],
        copiesOfPCs: [],
      },
    },
  };

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(DeletionOfSalePointSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues, { keepErrors: true, keepDirty: true });
    }
  }, [amendmentApplication, _defaultValues, control, reset]);

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForSaleStockPoint,
    file: any,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`deletionOfSalePoint.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`deletionOfSalePoint.requiredDocs.${field}` as any, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (field: keyof RequiredDocsForSaleStockPoint, fileName: string) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`deletionOfSalePoint.requiredDocs.${field}`) || [];
      const removeDoc = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          deletionOfSalePoint: {
            ...application?.amendmentData?.deletionOfSalePoint,
            requiredDocs: {
              ...application?.amendmentData?.deletionOfSalePoint?.requiredDocs,
              [field]: docs.filter((doc) => doc.name !== fileName),
            },
          },
        },
      };

      if (removeDoc && application.id) {
        await deleteUploadFile(removeDoc.url, application.id, updatedApplication);
      }

      setValue(
        `deletionOfSalePoint.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
        { shouldValidate: true }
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

  const handleNext = (data: Partial<MarketingAmendmentType>) => {
    const formData = getValues();
    const selectedIndices = formData.deletionOfSalePoint?.indexesToDelete || [];

    const submissionData: Partial<MarketingAmendmentType> = {
      ...data,
      deletionOfSalePoint: {
        ...data.deletionOfSalePoint,
        indexesToDelete: selectedIndices.map((index) => Number(index)),
        nameOfAddress: selectedIndices.map((index) => {
          const address = saleAddresses[Number(index)];
          return `${address.doorNo || 'N/A'}, ${address.location || 'N/A'}, ${address.district || 'N/A'} - ${address.pinCode || 'N/A'}`;
        }),
        existingSaleAddress: saleAddresses,
        requiredDocs: data.deletionOfSalePoint?.requiredDocs || {
          copyOfPrevious: [],
          letterRequesting: [],
          copyOfPesticide: [],
          addressOfOffice: [],
          copiesOfPCs: [],
        },
      },
    };

    console.log('Data being sent to the next step:', submissionData);
    nextStep(submissionData);
  };

  // Watch selected indices
  const selectedIndices = watch('deletionOfSalePoint.indexesToDelete') || [];

  return (
    <View style={styles.formContainer}>
      {hasSingleStorage ? (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            This license has only one storage stock point and cannot be deleted
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.headingTextContainer}>
            <Text style={styles.headingText}>Select Storage Points to Delete</Text>
          </View>

          {storagePointOptions.length > 0 ? (
            <OLMSMultiSelectField
              label="Select Storage Points"
              data={storagePointOptions}
              control={control}
              name="deletionOfSalePoint.indexesToDelete"
              errorMessage={errors.deletionOfSalePoint?.indexesToDelete?.message}
            />
          ) : (
            <Text style={styles.noAddressesText}>No storage points available to delete.</Text>
          )}

          {selectedIndices.length > 0 && (
            <View style={styles.selectedAddressesContainer}>
              <Text style={styles.headingText}>Selected Storage Points Details</Text>
              {selectedIndices.map((index: number) => {
                const addressIndex = Number(index);
                const address = saleAddresses[addressIndex];
                if (!address) return null;
                return (
                  <View key={index} style={styles.section}>
                    <Text style={styles.label}>Door No:</Text>
                    <Text style={styles.value}>{address.doorNo || 'N/A'}</Text>

                    <Text style={styles.label}>Location:</Text>
                    <Text style={styles.value}>{address.location || 'N/A'}</Text>

                    <Text style={styles.label}>District:</Text>
                    <Text style={styles.value}>{address.district || 'N/A'}</Text>

                    <Text style={styles.label}>Pin Code:</Text>
                    <Text style={styles.value}>{address.pinCode || 'N/A'}</Text>
                  </View>
                );
              })}
            </View>
          )}

          <Text style={styles.fieldsheader}>
            List of Required Documents
            <Text style={styles.requiredIcon}>*</Text>
          </Text>

          <Text style={styles.heading}>Deletion of Stock/Storage Points</Text>
          {Object.entries(pesticidesMarketingDeletionOfStoragePoint).map(([key, text]) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={text}
                name={`deletionOfSalePoint.requiredDocs.${key as keyof RequiredDocsForSaleStockPoint}`}
                label={key}
                handleSelectFile={(upload) => handleDocumentUpload(key as keyof RequiredDocsForSaleStockPoint, upload)}
                handleRemoveFile={(name) => handleFileUploadRemove(key as keyof RequiredDocsForSaleStockPoint, name)}
                errorMessage={
                  (errors.deletionOfSalePoint?.requiredDocs as Record<
                    keyof RequiredDocsForSaleStockPoint,
                    { message?: string }
                  >)?.[key as keyof RequiredDocsForSaleStockPoint]?.message
                }
                // required={key !== 'addressOfOffice'}
              />
            </View>
          ))}

          <View style={styles.buttonContainer}>
            <OLMSButton
              title={Messages.DisplayMessages.back}
              onPress={handlePrevious}
              leftIcon="chevron-back"
              buttonSizeStyle={styles.prevButtonSize}
              buttonStyle={styles.preButtonText}
              linearColors={['#FFFFFF', '#FFFFFF']}
              isPrev
            />
            <OLMSButton
              title={Messages.DisplayMessages.submit}
              onPress={handleSubmit(handleNext)}
              buttonSizeStyle={styles.nextButtonSize}
              buttonStyle={styles.nextButtonText}
            />
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 10,
    paddingBottom: Platform.OS === 'ios' ? 80 : 60,
  },
  headingTextContainer: {
    marginTop: 15,
    flexDirection: 'row',
    marginBottom: 8,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '600',
    color: theme.colors.olms_dark_teal,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 15,
    marginBottom: 5,
  },
  heading: {
    marginTop: 8,
    marginBottom: 4,
    fontWeight: '500',
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_normal,
  },
  section: {
    marginTop: 10,
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
  },
  selectedAddressesContainer: {
    marginTop: 20,
  },
  label: {
    fontWeight: '700',
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 10,
  },
  value: {
    fontSize: theme.fontSizes.olms_medium,
    marginBottom: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 20,
  },
  nextButtonSize: {
    width: 100,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 100 : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  noAddressesText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_error_red,
    marginTop: 10,
  },
  warningContainer: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 5,
    marginVertical: 130,
    borderLeftWidth: 4,
    borderLeftColor: 'red',
  },
  warningText: {
    color: 'red',
    fontSize: theme.fontSizes.olms_medium,
  },
});

export default DeletionOfStock;