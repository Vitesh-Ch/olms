import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import {
  CancelLicenseReqDocs,
  DistrictAmendmentType,
  RequiredDocsForInclusionOfStorageUnit,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { useSeeds } from '../../../composable/seeds';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import { formStyles } from '../../steps/formstyles';
import {
  AmendmentType,
  FormDataType,
  SeedsStateApplicationType,
} from '../../../../shared/interfaces/seeds/seedsTypes';
import { SeedsDistrictApplication } from '../../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { z } from 'zod';
import { addressValidation } from '../../../../shared/validation/validation-schema';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { InclusionOfStorageUnitDocs } from '../../../../shared/utilities/document-preview/seeds-amendments';

interface Step {
  application: SeedsStateApplicationType | SeedsDistrictApplication;
  nextStep: (data: Partial<DistrictAmendmentType>) => void;
  prevStep: () => void;
}

const StorageUnits: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const amendmentApplication = application?.amendmentData?.inclusionOfStorageUnit;

  const _defaultValues: Partial<DistrictAmendmentType> = {
    inclusionOfStorageUnit: {
      storageAddresses: amendmentApplication?.storageAddresses || [
        {
          doorNo: '',
          location: '',
          district: '',
          mmc: '',
          vtc: '',
          pinCode: '',
          coordinates: '',
        },
      ],
      requiredDocs:
        amendmentApplication?.requiredDocs || ({} as RequiredDocsForInclusionOfStorageUnit),
    },
  };

  const StorageAddressInclusionSchema = z.object({
    inclusionOfStorageUnit: z.object({
      storageAddresses: z.array(addressValidation(true, true, false, true, false, true)),
      requiredDocs: z.object(
        Object.fromEntries(
          Object.keys(InclusionOfStorageUnitDocs).map((key) => [
            key,
            key === 'otherRelevantDocuments'
              ? z.array(DocumentSchemaMobile).optional()
              : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
          ]),
        ),
      ),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    setValue,
    reset,
    watch,
    trigger,
  } = useForm({
    resolver: zodResolver(StorageAddressInclusionSchema),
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
    name: 'inclusionOfStorageUnit.storageAddresses',
  });
  const isLastAddressFilled = () => {
    const addresses = watch('inclusionOfStorageUnit.storageAddresses') || [];
    const lastAddress = addresses[addresses.length - 1];

    if (!lastAddress) return false;

    return (
      lastAddress.doorNo?.trim() &&
      lastAddress.location?.trim() &&
      lastAddress.district?.trim() &&
      lastAddress.mmc?.trim() &&
      lastAddress.vtc?.trim() &&
      lastAddress.pinCode?.trim()
    );
  };

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForInclusionOfStorageUnit,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
        const existingDocs = watch(`inclusionOfStorageUnit.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfStorageUnit.requiredDocs.${field}`, updatedDocs, {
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
    field: keyof RequiredDocsForInclusionOfStorageUnit,
    fileName: string,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`inclusionOfStorageUnit.requiredDocs.${field}`) || [];
      const removeDoc = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.inclusionOfStorageUnit?.requiredDocs,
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
        `inclusionOfStorageUnit.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const renderStorageAddress = () =>
    fields.map((field, index) => (
      <View key={field.id} style={style.insideAddress}>
        <View style={style.removeContainer}>
          <Text style={style.cardHeader}>New storage unit {index + 1}</Text>
          {fields.length > 1 && (
            <View style={style.closeIcon}>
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
          namePrefix={`inclusionOfStorageUnit.storageAddresses.${index}`}
          errors={errors.inclusionOfStorageUnit?.storageAddresses?.[index]}
          onAddressSelect={(data) => {
            setValue(`inclusionOfStorageUnit.storageAddresses.${index}`, data);
            trigger(`inclusionOfStorageUnit.storageAddresses.${index}`);
          }}
          isGeo
        />

        {index === fields.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add New"
              disabled={!isLastAddressFilled()}
              onPress={() =>
                append({
                  doorNo: '',
                  location: '',
                  district: '',
                  mmc: '',
                  vtc: '',
                  pinCode: '',
                  coordinates: '',
                })
              }
              buttonSizeStyle={style.addButton}
              buttonStyle={style.previewButton}
            />
          </View>
        )}
      </View>
    ));

  const renderDocumentBox = () => (
    <View>
      {Object.entries(InclusionOfStorageUnitDocs).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`inclusionOfStorageUnit.requiredDocs.${key as keyof RequiredDocsForInclusionOfStorageUnit}`}
            label={key}
            handleSelectFile={(upload) =>
              handleDocumentUpload(key as keyof RequiredDocsForInclusionOfStorageUnit, upload)
            }
            handleRemoveFile={(name) =>
              handleFileUploadRemove(key as keyof RequiredDocsForInclusionOfStorageUnit, name)
            }
            errorMessage={
              errors.inclusionOfStorageUnit?.requiredDocs?.[
                key as keyof RequiredDocsForInclusionOfStorageUnit
              ]?.message
            }
          />
        </View>
      ))}
    </View>
  );

  const handlePrevious = () => {
    prevStep();
  };

  const handleNext = (data: Partial<DistrictAmendmentType>) => {
    nextStep(data);
  };

  return (
    <>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.storageUnits.title}
        </Text>
        <Text style={{ color: 'red' }}>*</Text>
      </View>
      {renderStorageAddress()}
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>Change of inclusion of storage unit</Text>
      {renderDocumentBox()}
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
          onPress={handleSubmit(handleNext)}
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
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  insideAddress: {
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addButton: {
    width: 150,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
});

export default StorageUnits;
