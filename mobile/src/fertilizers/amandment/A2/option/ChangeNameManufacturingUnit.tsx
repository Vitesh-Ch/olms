import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import { nameValidation } from '../../../../../shared/validation/validation-schema';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Messages } from '../../../../../shared/utilities/messages';
import { theme } from '../../../../theme/core';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import {
  FertilizersManufacturingLicenseAmendments,
  RequiredDocsForNameOfManufacturingUnit,
} from '../../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { saleUnitName } from '../../../../../shared/utilities/document-preview/fertilizers';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';

interface Step {
  application: FertilizerManufacturingA2LicenseApplication;
  nextStep: (
    key: keyof FertilizersManufacturingLicenseAmendments,
    data: Partial<FertilizersManufacturingLicenseAmendments>,
  ) => void;
  prevStep: () => void;
  draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
  onDirtyChange: (dirty: boolean) => void;
  registerSubmit?: (submitFn: () => void) => void;
}

const ChangeManufacturingUnitName: React.FC<Step> = ({
  application,
  nextStep,
  prevStep,
  draftApplication,
  onDirtyChange,
  registerSubmit,
}) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const changeInNameOfManufacturingUnit =
    application?.amendmentData?.changeInNameOfManufacturingUnit;
  const saleAddress = application?.formData?.addressOfManufacturingUnit;
  const changeInSaleUnit = application?.formData?.businessDetails?.nameOfConcern;

  const DocSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).nonempty('Request Letter is required'),
    existingFormFOrA2: z.array(DocumentSchemaMobile).nonempty('Form A2 is required'),
    selfAffidiviat: z.array(DocumentSchemaMobile).nonempty('Self affidavit is required'),
    oldGST: z.array(DocumentSchemaMobile).nonempty('GST proof is required'),
  });

  const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
    changeInNameOfManufacturingUnit: draftApplication?.changeInNameOfManufacturingUnit ?? {
      existingManufacturingUnit: changeInSaleUnit || '',
      existingManufacturingUnitAddress: saleAddress || ({} as Address),
      proposedName: changeInNameOfManufacturingUnit?.proposedName || '',
      requiredDocsForName: {
        requestLetter: changeInNameOfManufacturingUnit?.requiredDocsForName.requestLetter || [],
        existingFormFOrA2:
          changeInNameOfManufacturingUnit?.requiredDocsForName.existingFormFOrA2 || [],
        selfAffidiviat: changeInNameOfManufacturingUnit?.requiredDocsForName.selfAffidiviat || [],
        oldGST: changeInNameOfManufacturingUnit?.requiredDocsForName.oldGST || [],
        copyOfMSME: changeInNameOfManufacturingUnit?.requiredDocsForName.copyOfMSME || [],
      },
    },
  };

  const validity = z.object({
    changeInNameOfManufacturingUnit: z.object({
      proposedName: nameValidation('Proposed Name'),
      requiredDocsForName: DocSchema,
    }),
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting, isValid, isDirty },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (registerSubmit) {
      registerSubmit(() =>
        handleSubmit((data) => {
          nextStep('changeInNameOfManufacturingUnit', {
            changeInNameOfManufacturingUnit: data.changeInNameOfManufacturingUnit,
          });
        })(),
      );
    }
  }, [handleSubmit, nextStep, registerSubmit]);

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForNameOfManufacturingUnit,
    file: Upload,
  ) => {
    if (!file || !application?.id) {
      console.log('File or application ID is missing:', { file, applicationId: application?.id });
      return;
    }
    console.log('Starting file upload:', { field, file });

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      console.log('File upload response:', res);

      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        console.log('Newly uploaded documents:', newDocs);

        const existingDocs =
          watch(`changeInNameOfManufacturingUnit.requiredDocsForName.${field}`) || [];
        console.log('Existing documents:', existingDocs);

        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        console.log('Updated documents after merging:', updatedDocs);

        setValue(`changeInNameOfManufacturingUnit.requiredDocsForName.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`changeInNameOfManufacturingUnit.requiredDocsForName.${field}`);
      } else {
        console.log('No documents found in the response for field:', field);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof RequiredDocsForNameOfManufacturingUnit,
    fileName: string,
  ) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`changeInNameOfManufacturingUnit.requiredDocsForName.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeInNameOfManufacturingUnit?.requiredDocsForName,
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
        `changeInNameOfManufacturingUnit.requiredDocsForName.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const renderDocumentBox = () => (
    <View>
      {Object.entries(saleUnitName).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`changeInNameOfManufacturingUnit.requiredDocsForName.${key as keyof RequiredDocsForNameOfManufacturingUnit}`}
            label={key}
            handleSelectFile={(upload) =>
              handleDocumentUpload(key as keyof RequiredDocsForNameOfManufacturingUnit, upload)
            }
            handleRemoveFile={(name) =>
              handleRemove(key as keyof RequiredDocsForNameOfManufacturingUnit, name)
            }
            errorMessage={
              errors.changeInNameOfManufacturingUnit?.requiredDocsForName?.[
                key as keyof RequiredDocsForNameOfManufacturingUnit
              ]?.message
            }
          />
        </View>
      ))}
    </View>
  );

  const submit = (data: any) => {
    if (data.changeInNameOfManufacturingUnit) {
      nextStep('changeInNameOfManufacturingUnit', {
        changeInNameOfManufacturingUnit: data.changeInNameOfManufacturingUnit,
      });
    }
  };

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>Existing firm details</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Firm Name: </Text>
        <Text>{changeInSaleUnit}</Text>

        <Text style={styles.sectionTitle}>Address of the firm: </Text>
        <Text>
          {' '}
          {saleAddress
            ? `${saleAddress?.doorNo}, ${saleAddress?.location}, ${saleAddress?.district},${saleAddress?.subDivision}, ${saleAddress?.pinCode}`
            : '—'}
        </Text>
      </View>
      <Text style={styles.fieldsheader}>
        Proposed sale unit address <Text style={styles.astrick}>*</Text>
      </Text>
      <OLMSInputField
        control={control}
        name="changeInNameOfManufacturingUnit.proposedName"
        label="FirmName"
        errorMessage={errors.changeInNameOfManufacturingUnit?.proposedName?.message}
      />

      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Change Of Firm name</Text>
      {renderDocumentBox()}

      <View style={styles.textContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={() => {
            prevStep();
          }}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          disabled={isValid || isSubmitting}
          linearColors={['#fff', '#fff']}
        />
        <OLMSFButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit, handleValidation)}
          isValid={isValid}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </View>
  );
};

export default ChangeManufacturingUnitName;

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 150 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  input: {
    borderColor: theme.colors.olms_success_green,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    height: Platform.OS === 'android' ? 45 : 40,
    marginBlockStart: 7,
    width: 350,
    backgroundColor: theme.colors.olms_primary_white,
    color: theme.colors.olms_primary_black,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
  },
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bottomSheet: { justifyContent: 'flex-end', margin: 0 },
  sheetContent: {
    backgroundColor: 'white',
    padding: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', color: '#008F83' },
  option: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  optionText: { fontSize: 16, marginLeft: 10 },
  icon: { width: 35, height: 30, marginLeft: 5 },
  galleryicon: { width: 45, height: 35, marginBottom: 10 },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 100 : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
    paddingTop: 10,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
  },
});
