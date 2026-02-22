import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Messages } from '../../../../../shared/utilities/messages';
import { theme } from '../../../../theme/core';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { FertilizersWholesaleApplication } from '../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import {
  FertilizersManufacturingLicenseAmendments,
  RequiredDocs,
  RequiredDocsForDeletionStorage,
  RequiredDocsForManufacturingAddress,
} from '../../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import { FertilizerRetailApplication } from '../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { StepProps } from '../../Marketing Retailer/marketingRetailerAmandments';
import { FertilizersFLicenseAmendments } from '../../../../../shared/utilities/enum/amendments';



const DeletionStorageUnit: React.FC<StepProps> = ({ application, nextStep, prevStep, draftApplication, onDirtyChange, registerSubmit }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const deletionOfStorageUnit = application?.amendmentData?.deletionOfStorageUnit;
  const storageUnitData = application?.formData?.storageAddress || [];

  console.log('storageUnitData:', storageUnitData);

  const DocSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).nonempty('requestLetter is required'),
    existingFormF: z.array(DocumentSchemaMobile).nonempty('Form A2 document is required'),
  });

  const defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
    deletionOfStorageUnit: draftApplication?.deletionOfStorageUnit ?? {
      indexesToDelete: Array.isArray(deletionOfStorageUnit?.indexesToDelete)
        ? deletionOfStorageUnit?.indexesToDelete
        : [] as number[],
      choosedStorageAddress: Array.isArray(deletionOfStorageUnit?.choosedStorageAddress)
        ? deletionOfStorageUnit?.choosedStorageAddress
        : ([] as Address[]),
      requiredDocsForDeletion: {
        requestLetter: Array.isArray(deletionOfStorageUnit?.requiredDocsForDeletion?.requestLetter)
          ? deletionOfStorageUnit?.requiredDocsForDeletion?.requestLetter
          : [],
        existingFormF: Array.isArray(deletionOfStorageUnit?.requiredDocsForDeletion?.existingFormF)
          ? deletionOfStorageUnit?.requiredDocsForDeletion?.existingFormF
          : [],
      },
    },
  };

  const validity = z.object({
    deletionOfStorageUnit: z.object({
      choosedStorageAddress: z.array(z.string()).nonempty('Storage unit is required'),
      requiredDocsForDeletion: DocSchema,
    }),
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting, isValid, isDirty },
    reset
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues)
  }, [application])

  useEffect(() => {
    if (onDirtyChange) {
      onDirtyChange(isDirty);
    }
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (registerSubmit) {
      // wrap your handleSubmit so it both validates & then calls nextStep
      registerSubmit(() =>
        handleSubmit(submit)()
      );
    }
  }, [handleSubmit, nextStep, registerSubmit]);

  const addressOptions = storageUnitData.map((address, index) => ({
    value: `${address.doorNo}, ${address.location}`, // Use string as value
    label: `${address.doorNo}, ${address.location}, ${address.vtc}, ${address.district} District, PIN: ${address.pinCode}`,
  }));

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForDeletionStorage,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocs = watch(`deletionOfStorageUnit.requiredDocsForDeletion.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`deletionOfStorageUnit.requiredDocsForDeletion.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`deletionOfStorageUnit.requiredDocsForDeletion.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForDeletionStorage, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`deletionOfStorageUnit.requiredDocsForDeletion.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.deletionOfStorageUnit?.requiredDocsForDeletion,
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
        `deletionOfStorageUnit.requiredDocsForDeletion.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };
  const chosenValues: Address[] = watch('deletionOfStorageUnit.choosedStorageAddress');
  const chosenIndexes = useMemo(
    () => chosenValues.map(val => addressOptions.findIndex(opt => opt.value === val.toString())).filter(i => i >= 0)
    , [chosenValues])

  const submit = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
    const totalCount = addressOptions.length;
    const chosenCount = chosenValues?.length ?? 0;
    const hasPickedAll = totalCount === chosenCount;
    const hasStorageAddress = Array.isArray(draftApplication?.additionOfStorageUnit?.storageAddress)
      ? draftApplication.additionOfStorageUnit.storageAddress.length >= 0
      : false;

    if (hasPickedAll && !hasStorageAddress) {
      Alert.alert(
        "Unable to proceed",
        "Please specify a storage address in the form as selecting all storage locations for deletion is not permitted."
      );
      return;
    }

    const applicationData: Partial<FertilizersManufacturingLicenseAmendments> = {
      ...data,
      deletionOfStorageUnit: {
        indexesToDelete: chosenIndexes,
        choosedStorageAddress: data?.deletionOfStorageUnit?.choosedStorageAddress ?? [] as Address[],
        requiredDocsForDeletion: data?.deletionOfStorageUnit?.requiredDocsForDeletion ?? {} as RequiredDocsForDeletionStorage
      },
    };
    if (applicationData.deletionOfStorageUnit) {
      nextStep('deletionOfStorageUnit', { deletionOfStorageUnit: applicationData.deletionOfStorageUnit });
    }
  };

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  const fields = storageUnitData;

  return (
    <View>
      {fields.length === 1 ? (
        <View style={styles.singleUnitMessageContainer}>
          <Text style={styles.singleUnitMessage}>
            This license has only one storage/processing unit and cannot be deleted
          </Text>
        </View>
      ) : (
        <View style={styles.formContainer}>
          <Text style={styles.fieldsheader}>
            Choose the storage unit(s) to delete <Text style={styles.astrick}>*</Text>
          </Text>

          <OLMSMultiSelectField
            control={control}
            name={`deletionOfStorageUnit.choosedStorageAddress`}
            label="Select Storage Address to Delete"
            errorMessage={errors.deletionOfStorageUnit?.choosedStorageAddress?.message}
            data={addressOptions}
          />
          <Text style={styles.fieldsheader}>
            List of the required documents <Text style={styles.astrick}>*</Text>
          </Text>
          <Text>{FertilizersFLicenseAmendments.DELETION_OF_STORAGE_UNIT}</Text>

          <OLMSFileUploadItem
            control={control}
            name={`deletionOfStorageUnit.requiredDocsForDeletion.requestLetter`}
            label="requestLetter"
            text="Request Letter of the ApplicantI"
            handleSelectFile={(upload) =>
              handleDocumentUpload('requestLetter' as keyof RequiredDocsForDeletionStorage, upload)
            }
            handleRemoveFile={(name) =>
              handleRemove('requestLetter' as keyof RequiredDocsForDeletionStorage, name)
            }
            errorMessage={
              errors?.deletionOfStorageUnit?.requiredDocsForDeletion?.requestLetter?.message
            }
          />

          <OLMSFileUploadItem
            control={control}
            name="deletionOfStorageUnit.requiredDocsForDeletion.existingFormF"
            label="existingFormF"
            text="Existing Form A2"
            handleSelectFile={(upload) =>
              handleDocumentUpload('existingFormF' as keyof RequiredDocsForDeletionStorage, upload)
            }
            handleRemoveFile={(name) =>
              handleRemove('existingFormF' as keyof RequiredDocsForDeletionStorage, name)
            }
            errorMessage={
              errors?.deletionOfStorageUnit?.requiredDocsForDeletion?.existingFormF?.message
            }
          />
        </View>
       )} 

      <View style={styles.textContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={() => {
            prevStep();
          }}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSFButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit, handleValidation)}
          //disabled={false}
          isValid={isValid}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </View>
  );
};

export default DeletionStorageUnit;

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
  },
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_light_gray_2,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
    fontWeight: 'bold',
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  // -----------------------------------------------------------------------
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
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
  closeIcon: {
    flexDirection: 'row-reverse',
  },

  section: {
    marginBottom: -8,
  },
  bottomTextContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
  },
  questionText: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  previewButton: {
    color: theme.colors.olms_medium_gray,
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
});
