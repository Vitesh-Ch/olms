import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Path, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';

import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import locations from '../../../../shared/locations/districts.json';
import { InclusionOfDistributorsPrincipalCertificate } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfDistributorsPrincipalCertificate';

interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}

// Validation schemas
const nameValidation = (fieldName: string) =>
  z.string().min(1, `${fieldName} is required`).max(100, `${fieldName} must be less than 100 characters`);

const multiSelectValidation = (fieldName: string) =>
  z.array(z.string()).min(1, `${fieldName} is required`);

const distributorSchema = z.object({
  firmName: nameValidation('Name of the firm'),
  distributorName: nameValidation('Name of the distributor'),
  address: nameValidation('Address of the stock/storage point'),
  licenseNo: nameValidation('License number'),
  dateOfIssue: z.preprocess(
    (val) => val ? new Date(val as string) : undefined,
    z.date({ required_error: 'Date of issue is required' })
  ),
  validity: z.preprocess(
    (val) => val ? new Date(val as string) : undefined,
    z.date({ required_error: 'Valid upto date is required' })
  ),
  licenseAuthority: nameValidation('Name of the licensing authority'),
  addressoflicensingAuthority: nameValidation('Address of the licensing authority'),
  districts: multiSelectValidation('Districts for supply'),
  pesticides: z.array(z.string()).optional(),
});

const InclusionOfDistributorsPCSchema = z.object({
  inclusionOfDistributorsPrincipalCertificate: z.object({
    proposedStorageAddress: z.array(distributorSchema).min(1, 'At least one distributor is required'),
    requiredDocs: z.object({
      copyOfPrevious: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      letterRequesting: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      copyOfPesticide: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      addressOfOffice: z.array(DocumentSchemaMobile).optional(),
      copiesOfPCs: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
      otherRelevantDocuments: z.array(DocumentSchemaMobile).optional(),
    }),
  }),
});

const InclusionOfpc: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const amendmentApplication: InclusionOfDistributorsPrincipalCertificate | undefined =
    application?.amendmentData?.inclusionOfDistributorsPrincipalCertificate;

  const districtData = locations.districts.map((district) => ({
    label: district.name,
    value: district.code,
  }));

  const defaultDistributor = {
    firmName: '',
    distributorName: '',
    address: '',
    licenseNo: '',
    dateOfIssue: undefined,
    validity: undefined,
    licenseAuthority: '',
    addressoflicensingAuthority: '',
    districts: [],
    pesticides: [],
  };

  const defaultRequiredDocs = {
    copyOfPrevious: [],
    letterRequesting: [],
    copyOfPesticide: [],
    addressOfOffice: [],
    copiesOfPCs: [],

  };

  const _defaultValues: Partial<MarketingAmendmentType> = {
    inclusionOfDistributorsPrincipalCertificate: {
      proposedStorageAddress: amendmentApplication?.proposedStorageAddress || [defaultDistributor],
      requiredDocs: amendmentApplication?.requiredDocs || defaultRequiredDocs,
    },
  };

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(InclusionOfDistributorsPCSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues, { keepErrors: true, keepDirty: true });
    }
  }, [amendmentApplication, _defaultValues, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress',
  });

  const isLastDistributorValid = (index: number) => {
    const distributor = watch(`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}`) || {};
    return !!(
      distributor.firmName?.trim() &&
      distributor.distributorName?.trim() &&
      distributor.address?.trim() &&
      distributor.licenseNo?.trim() &&
      distributor.dateOfIssue &&
      distributor.validity &&
      distributor.licenseAuthority?.trim() &&
      distributor.addressoflicensingAuthority?.trim() &&
      (distributor.districts || []).length > 0
    );
  };

  const handleDocumentUpload = async (
    field: keyof typeof defaultRequiredDocs,
    file: any,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`inclusionOfDistributorsPrincipalCertificate.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfDistributorsPrincipalCertificate.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (field: keyof typeof defaultRequiredDocs, fileName: string) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`inclusionOfDistributorsPrincipalCertificate.requiredDocs.${field}`) || [];
      const removeDoc = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.inclusionOfDistributorsPrincipalCertificate?.requiredDocs,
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
        `inclusionOfDistributorsPrincipalCertificate.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error(error);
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

  const documentFields = {
    copyOfPrevious: "Copy of previous Endrosement",
    letterRequesting: "Letter requesting for Approval of Amendment in the principal certificate",
    copyOfPesticide: "Copy of pesticide License obtained in the District",
    // addressOfOffice: "Address of office",
    copiesOfPCs: "Copies of P.Cs to each district indicating the source of supply in the District",
    // otherRelevantDocuments: "Other relevant documents",
  };

  const renderDistributors = () =>
    fields.map((field, index) => {
      return (
        <View key={field.id} style={styles.distributorContainer}>


          <View style={styles.pesticideContainer}>
            <View style={styles.distributorHeader}>
              <Text style={styles.distributorTitle}>Distributor {index + 1}</Text>
              {index > 0 && (
                <TouchableOpacity
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete Distributor ${index + 1}?`,
                      () => remove(index)
                    )
                  }>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                  />
                </TouchableOpacity>
              )}
            </View>
            <OLMSInputField
              label="Name of the firm"
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.firmName`}
              errorMessage={errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.firmName?.message}
            />
            <OLMSInputField
              label="Name of the distributor"
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.distributorName`}
              errorMessage={String(errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.distributorName?.message || '')}
            />
            <OLMSInputField
              label="Address of the stock/storage point"
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.address`}
              errorMessage={errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.address?.message}
            />
            <OLMSInputField
              label="License number"
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.licenseNo`}
              errorMessage={errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.licenseNo?.message}
            />
            <OLMSDatePicker
              label="Date of issue"
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.dateOfIssue`}
              errorMessage={String(errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.dateOfIssue?.message || '')}
            />
            <OLMSDatePicker
              label="Valid upto"
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.validity`}
              errorMessage={errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.validity?.message}
            />
            <OLMSInputField
              label="Name of the licensing authority"
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.licenseAuthority`}
              errorMessage={errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.licenseAuthority?.message}
            />
            <OLMSInputField
              label="Address of the licensing authority"
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.addressoflicensingAuthority`}
              errorMessage={String(errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.addressoflicensingAuthority?.message || '')}
            />

            <OLMSMultiSelectField
              label="Districts which supplies shall be made"
              data={districtData}
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.proposedStorageAddress.${index}.districts`}
              errorMessage={errors.inclusionOfDistributorsPrincipalCertificate?.proposedStorageAddress?.[index]?.districts?.message}
            />
            {index === fields.length - 1 && (
              <View style={styles.addButtonContainer}>
                <OLMSButton
                  title="+ Add Distributor"
                  onPress={() => append({ ...defaultDistributor })}
                  disabled={!isLastDistributorValid(index)}
                  buttonSizeStyle={styles.addButton}
                  buttonStyle={styles.addButtonStyle}
                />
              </View>
            )}
          </View>

        </View>
      );
    });

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>
        Proposed Distributor's to be included in the principal certificate
        <Text style={styles.requiredIcon}>*</Text>
      </Text>

      {renderDistributors()}

      <Text style={styles.sectionTitle}>
        Required Documents
        <Text style={styles.requiredIcon}>*</Text>
      </Text>

      {Object.entries(documentFields).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`inclusionOfDistributorsPrincipalCertificate.requiredDocs.${key}` as Path<typeof InclusionOfDistributorsPCSchema>}
            label={key}
            handleSelectFile={(upload) => handleDocumentUpload(key as keyof typeof defaultRequiredDocs, upload)}
            handleRemoveFile={(name) => handleFileUploadRemove(key as keyof typeof defaultRequiredDocs, name)}
            errorMessage={
              errors.inclusionOfDistributorsPrincipalCertificate?.requiredDocs?.[key]?.message as string | undefined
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
  distributorContainer: {
    borderWidth: 0,
    borderColor: theme.colors.olms_medium_gray,
    borderRadius: 10,

    backgroundColor: theme.colors.olms_primary_white,
  },
  distributorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

  },
  distributorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
  },
  pesticideContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 8,
    marginTop: 10,
    padding: 12,
    backgroundColor: theme.colors.olms_light_white,
  },
  addButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  addButton: {
    width: '100%',
    paddingHorizontal: 15,
    marginTop: 10,
  },
  addButtonStyle: {},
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
});

export default InclusionOfpc;