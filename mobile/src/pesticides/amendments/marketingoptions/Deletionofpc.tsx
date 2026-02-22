import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Path, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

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
import { DeletionOfDistributorsPrincipalCertificate } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfDistributorsPrincipalCertificate';
import { DistributorDetails } from '../../../../shared/interfaces/pesticides/amendment/marketing/distributorDetails';

interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}

// Define type for required documents
type RequiredDocs = {
  copyOfPrevious: any[];
  letterRequesting: any[];
  copyOfPesticide: any[];
  copiesOfPCs: any[];
};

// Validation schemas
const multiSelectValidation = (fieldName: string) =>
  z.array(z.string()).min(1, `${fieldName} is required`);

const DeletionOfDistributorsPCSchema = z.object({
  deletionOfDistributorsPrincipalCertificate: z.object({
    chooseMarketer: multiSelectValidation('At least one marketer must be selected'),
    requiredDocs: z.object({
      copyOfPrevious: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      letterRequesting: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      copyOfPesticide: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      copiesOfPCs: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    }),
  }),
});

const DeletionOfpc: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const amendmentApplication: DeletionOfDistributorsPrincipalCertificate | undefined =
    application?.amendmentData?.deletionOfDistributorsPrincipalCertificate;

  // Extract existing distributors from formData to populate the multi-select
  const distributorOptions = (application?.formData?.distributors as DistributorDetails[])?.map(distributor => ({
    label: distributor.distributorName || distributor.firmName || 'Unknown Distributor',
    value: distributor.distributorName || distributor.firmName || 'Unknown Distributor',
  })) || [];

  const defaultRequiredDocs: RequiredDocs = {
    copyOfPrevious: [],
    letterRequesting: [],
    copyOfPesticide: [],
    copiesOfPCs: [],
  };

  const _defaultValues: Partial<MarketingAmendmentType> = {
    deletionOfDistributorsPrincipalCertificate: {
      chooseMarketer: amendmentApplication?.chooseMarketer || [],
      requiredDocs: amendmentApplication?.requiredDocs || defaultRequiredDocs,
    },
  };
  const [hasSingleMarketer, setHasSingleMarketer] = useState(false);
  useEffect(() => {
    // Check if there's only one storage address
    if (distributorOptions &&
      ((Array.isArray(distributorOptions) && distributorOptions.length === 1) ||
        (!Array.isArray(distributorOptions) && distributorOptions))) {
      setHasSingleMarketer(true);
    } else {
      setHasSingleMarketer(false);
    }
  }, [distributorOptions]);
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(DeletionOfDistributorsPCSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues, { keepErrors: true, keepDirty: true });
    }
  }, [amendmentApplication, _defaultValues, control, reset]);

  const handleDocumentUpload = async (
    field: keyof RequiredDocs,
    file: any,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`deletionOfDistributorsPrincipalCertificate.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`deletionOfDistributorsPrincipalCertificate.requiredDocs.${field}` as any, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof RequiredDocs,
    fileName: string,
  ) => {
    try {
      showLoading();
      const docs = watch(`deletionOfDistributorsPrincipalCertificate.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      if (docToRemove && docToRemove.url) {
        await deleteUploadFile(application.id, docToRemove.url);
      }

      setValue(
        `deletionOfDistributorsPrincipalCertificate.requiredDocs.${field}` as any,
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
  

  const handleNext = (data: Partial<MarketingAmendmentType>) => {
    nextStep(data);
  };

  const documentFields: Record<keyof RequiredDocs, string> = {
    copyOfPrevious: "Copy of previous principal certificate",
    letterRequesting: "Letter requesting for deletion",
    copyOfPesticide: "Copy of pesticide registration certificate",
    copiesOfPCs: "Copies of principal certificates",
  };

  return (
    <View style={styles.formContainer}>
      {hasSingleMarketer ? (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            This license has only one storage stock point and cannot be deleted
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.fieldsheader}>
            Proposed Distributors to be included in  the principal certificate  <Text style={styles.requiredIcon}>*</Text>
          </Text>

          <OLMSMultiSelectField
            label="Choose Marketer(s)"
            data={distributorOptions}
            control={control}
            name="deletionOfDistributorsPrincipalCertificate.chooseMarketer"
            errorMessage={errors.deletionOfDistributorsPrincipalCertificate?.chooseMarketer?.message}
          />

          <Text style={styles.fieldsheader}>
            List of the Required Documents
            <Text style={styles.requiredIcon}>*</Text>
          </Text>

          {(Object.keys(documentFields) as Array<keyof RequiredDocs>).map((key) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={documentFields[key]}
                name={`deletionOfDistributorsPrincipalCertificate.requiredDocs.${key}` as Path<typeof DeletionOfDistributorsPCSchema>}
                label={key}
                handleSelectFile={(upload) => handleDocumentUpload(key, upload)}
                handleRemoveFile={(name) => handleRemove(key, name)}
                errorMessage={
                  errors.deletionOfDistributorsPrincipalCertificate?.requiredDocs?.[key]?.message as string | undefined
                }
                required={key !== 'addressOfOffice' && key !== 'otherRelevantDocuments'}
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
    paddingHorizontal: 5,
    paddingBottom: Platform.OS === 'ios' ? 80 : 60,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
    marginBottom: 15,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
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
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 20,
    marginBottom: 10,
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

export default DeletionOfpc;