import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import {
  CancelLicenseReqDocs,
  DistrictAmendmentType,
  RequiredDocsForChangeOfFirmName,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { useSeeds } from '../../../composable/seeds';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import { formStyles } from '../../steps/formstyles';
import { SeedsDistrictApplication } from '../../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import {
  AmendmentType,
  FormDataType,
  SeedsStateApplicationType,
} from '../../../../shared/interfaces/seeds/seedsTypes';
import { z } from 'zod';
import { nameValidation, emailValidation } from '../../../../shared/validation/validation-schema';
import { FirmNameChangeDocs } from '../../../../shared/utilities/document-preview/seeds-amendments';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { FirmType } from '../../../../shared/utilities/enum/firmType';
import { FirmCapacity } from '../../../../shared/utilities/enum/firmCapacity';

interface Step {
  application: SeedsDistrictApplication | SeedsStateApplicationType;
  nextStep: (data: Partial<DistrictAmendmentType>) => void;
  prevStep: () => void;
}

const ChangeFirmName: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const changeFirmName = application?.amendmentData?.changeOfFirmName;
  const changeFirmNameFormData = application?.formData?.firmDetails;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const _defaultValues: Partial<DistrictAmendmentType> = {
    changeOfFirmName: {
      oldFirmName: changeFirmNameFormData?.firmName || '',
      firmName: changeFirmName?.firmName || '',
      firmType: changeFirmName?.firmType || undefined,
      firmCapacity: changeFirmName?.firmCapacity || undefined,
      otherCapacity: changeFirmName?.otherCapacity || '',
      emailID: changeFirmName?.emailID || '',
      requiredDocs: changeFirmName?.requiredDocs || ({} as RequiredDocsForChangeOfFirmName),
    },
  };

  const changeFirmNameSchema = z.object({
    changeOfFirmName: z.object({
      oldFirmName: nameValidation('Old Firm Name'),
      firmName: nameValidation('Firm Name'),
      firmType: z.string().min(1, 'Firm Type is required'),
      firmCapacity: z.string().min(1, 'Firm Capacity is required'),
      otherCapacity: z.string().optional(),
      emailID: emailValidation(),
      requiredDocs: z.object(
        Object.fromEntries(
          Object.keys(FirmNameChangeDocs).map((key) => [
            key,
            key === 'otherRelevantDocuments'
              ? z.array(DocumentSchemaMobile).optional()
              : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
          ]),
        ),
      ),
    }).refine(
      (data) => {
        // If firmCapacity is 'ANY_OTHER', otherCapacity is required
        if (data.firmCapacity === FirmCapacity.ANY_OTHER && !data.otherCapacity?.trim()) {
          return false;
        }
        return true;
      },
      {
        message: 'Other Capacity is required when Any Other is selected',
        path: ['otherCapacity'],
      }
    ),
  });

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isSubmitting },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(changeFirmNameSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  // Watch firmCapacity to show/hide otherCapacity field
  const firmCapacityValue = watch('changeOfFirmName.firmCapacity');

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [changeFirmName, changeFirmNameFormData, control, reset]);

  // Prepare dropdown data for FirmType
  const firmTypeOptions = Object.values(FirmType).map((type) => ({
    label: type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
    value: type,
  }));

  // Prepare dropdown data for FirmCapacity
  const firmCapacityOptions = Object.values(FirmCapacity).map((capacity) => ({
    label: capacity.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
    value: capacity,
  }));

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForChangeOfFirmName,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url,label }));
        const existingDocs = watch(`changeOfFirmName.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`changeOfFirmName.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (field: keyof RequiredDocsForChangeOfFirmName, fileName: string) => {
      try {
        if (!application?.id) return;
        showLoading();
        const docs = watch(`changeOfFirmName.requiredDocs.${field}`) || [];
        const removeDoc = docs.find((doc) => doc.name === fileName);
  
        const updatedApplication: any = {
          ...application,
          amendmentData: {
            ...application?.amendmentData,
            requiredDocs: {
              ...application?.amendmentData?.changeOfFirmName?.requiredDocs,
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
          `changeOfFirmName.requiredDocs.${field}`,
          docs.filter((doc) => doc.name !== fileName),
        );
      } catch (error) {
        console.error(error);
      } finally {
        hideLoading();
      }
    };
  
  const renderDocumentBox = () => (
    <View>
      {Object.entries(FirmNameChangeDocs).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`changeOfFirmName.requiredDocs.${key as keyof RequiredDocsForChangeOfFirmName}`}
            label={key}
            handleSelectFile={(upload) =>
              handleDocumentUpload(key as keyof RequiredDocsForChangeOfFirmName, upload)
            }
            handleRemoveFile={(name) =>
              handleFileUploadRemove(key as keyof RequiredDocsForChangeOfFirmName, name)
            }
            errorMessage={
              errors.changeOfFirmName?.requiredDocs?.[key as keyof RequiredDocsForChangeOfFirmName]
                ?.message
            }
          />
        </View>
      ))}
    </View>
  );

  const submitFirmNameChange = (data: Partial<DistrictAmendmentType>) => {
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  return (
    <>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.changeFirmName.title1}
        </Text>
      </View>
      <View style={style.section}>
        <Text style={style.sectionTitle}>
          {Messages.DisplayMessages.ammendments.changeFirmName.sectionTitle}
        </Text>
        <View style={style.oldFirmDetailsContainer}>
          <Text style={style.oldFirmLabel}>Old Firm Name</Text>
          <Text style={style.oldFirmValue}>{changeFirmNameFormData?.firmName || 'N/A'}</Text>
          
          {changeFirmNameFormData?.firmType && (
            <>
              <Text style={style.oldFirmLabel}>Old Firm Type</Text>
              <Text style={style.oldFirmValue}>{changeFirmNameFormData.firmType}</Text>
            </>
          )}
          
          {changeFirmNameFormData?.firmCapacity && (
            <>
              <Text style={style.oldFirmLabel}>Old Firm Capacity</Text>
              <Text style={style.oldFirmValue}>{changeFirmNameFormData.firmCapacity}</Text>
            </>
          )}
          
          {changeFirmNameFormData?.emailID && (
            <>
              <Text style={style.oldFirmLabel}>Old Email</Text>
              <Text style={style.oldFirmValue}>{changeFirmNameFormData.emailID}</Text>
            </>
          )}
        </View>
      </View>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.changeFirmName.title2}
        </Text>
      </View>
      <View style={style.formFieldsContainer}>
        <OLMSInputField
          label="New firm name"
          control={control}
          name={`changeOfFirmName.firmName`}
          errorMessage={errors.changeOfFirmName?.firmName?.message}
        />
        
        <OLMSSelectField
          label="Firm Type"
          control={control}
          name={`changeOfFirmName.firmType`}
          data={firmTypeOptions}
          //placeholder="Select Firm Type"
          errorMessage={errors.changeOfFirmName?.firmType?.message}
        />
        
        <OLMSSelectField
          label="Capacity in which the application is made"
          control={control}
          name={`changeOfFirmName.firmCapacity`}
          data={firmCapacityOptions}
          //placeholder="Select Capacity"
          errorMessage={errors.changeOfFirmName?.firmCapacity?.message}
        />
        
        {firmCapacityValue === FirmCapacity.ANY_OTHER && (
          <OLMSInputField
            label="Other Capacity"
            control={control}
            name={`changeOfFirmName.otherCapacity`}
            //placeholder="Specify Other Capacity"
            errorMessage={errors.changeOfFirmName?.otherCapacity?.message}
          />
        )}
        
        <OLMSInputField
          label="Firm Email ID"
          control={control}
          name={`changeOfFirmName.emailID`}
          //placeholder="Enter Firm Email"
          errorMessage={errors.changeOfFirmName?.emailID?.message}
        />
      </View>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>
        {Messages.DisplayMessages.ammendments.changeFirmName.subTitle}
      </Text>
      {renderDocumentBox()}

      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitFirmNameChange)}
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
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  oldFirmDetailsContainer: {
    backgroundColor: '#F4F4F4',
    borderRadius: 8,
    padding: 16,
    marginTop: 8,
  },
  oldFirmLabel: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginTop: 8,
  },
  oldFirmValue: {
    fontSize: theme.fontSizes.olms_normal,
    color: '#666666',
    marginBottom: 4,
  },
  formFieldsContainer: {
    marginBottom: 10,
  },
});

export default ChangeFirmName;
