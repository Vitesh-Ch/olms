import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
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
import {
  booleanValidation,
  nameValidation,
} from '../../../../../shared/validation/validation-schema';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import {
  FertilizersManufacturingLicenseAmendments,
  RequiredDocsForManufacturingAddress,
} from '../../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { patterns } from '../../../../../shared/utilities/regEx';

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

const AdditionOfGodown: React.FC<Step> = ({
  application,
  nextStep,
  prevStep,
  draftApplication,
  onDirtyChange,
  registerSubmit,
}) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const additionOfStorageUnit = application?.amendmentData?.additionOfStorageUnit;

  const DocSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).nonempty('requestLetter is required'),
    existingFormF: z.array(DocumentSchemaMobile).nonempty('Form A2 document is required'),
    proofOfLeaseDeed: z.array(DocumentSchemaMobile).nonempty('Lease Deed document is required'),
    taxReceipt: z.array(DocumentSchemaMobile).nonempty('Tax Receipt document is required'),
    gstProofOfAddress: z.array(DocumentSchemaMobile).nonempty('GST document is required'),
  });

  const addressValidation = z.object({
    doorNo: nameValidation('Door Number'),
    location: nameValidation('Street / Area / Location'),
    vtc: nameValidation('Village / Town / City'),
    mmc: nameValidation('Mandal / Muncipality'),
    district: nameValidation('District'),
    subDivision: nameValidation('SubDivision'),
    pinCode: z
      .string({ required_error: Messages.ErrorMessages.address.pincode.required })
      .min(1, { message: Messages.ErrorMessages.address.pincode.required })
      .length(6, { message: Messages.ErrorMessages.address.pincode.length })
      .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid }),
    coordinates: z
      .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
      .trim()
      .min(1, {
        message: Messages.ErrorMessages.address.coordinates.required,
      }),

    // isOutsideAp: booleanValidation('This field'),
    // state: nameValidation('State'),
  });

  const defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
    additionOfStorageUnit: draftApplication?.additionOfStorageUnit ?? {
      storageAddress:
        additionOfStorageUnit?.storageAddress && additionOfStorageUnit?.storageAddress.length > 0
          ? additionOfStorageUnit?.storageAddress
          : ([{}] as Address[]),
      requiredDocs: {
        requestLetter: additionOfStorageUnit?.requiredDocs?.requestLetter || [],
        existingFormF: additionOfStorageUnit?.requiredDocs?.existingFormF || [],
        proofOfLeaseDeed: additionOfStorageUnit?.requiredDocs?.proofOfLeaseDeed || [],
        taxReceipt: additionOfStorageUnit?.requiredDocs?.taxReceipt || [],
        gstProofOfAddress: additionOfStorageUnit?.requiredDocs?.gstProofOfAddress || [],
      },
    },
  };

  const validity = z.object({
    additionOfStorageUnit: z.object({
      storageAddress: z.array(addressValidation),
      requiredDocs: DocSchema,
    }),
  });

  interface FileDocument {
    id: string;
    url: string;
    name: string;
  }

  const emptyDocument: FileDocument = {
    id: '',
    url: '',
    name: '',
  };

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting, isValid, isDirty },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });

  useEffect(() => {
      onDirtyChange(isDirty);
    }, [isDirty, onDirtyChange]);
  
    useEffect(() => {
      if (registerSubmit) {
        registerSubmit(() =>
          handleSubmit((data) => {
            nextStep('additionOfStorageUnit', {
              additionOfStorageUnit: data.additionOfStorageUnit,
            });
          })(),
        );
      }
    }, [handleSubmit, nextStep, registerSubmit]);
    

  const {
    fields: goFields,
    append: goAppend,
    remove: goRemove,
  } = useFieldArray({
    control,
    name: 'additionOfStorageUnit.storageAddress',
  });

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForManufacturingAddress,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`additionOfStorageUnit.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`additionOfStorageUnit.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`additionOfStorageUnit.requiredDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof RequiredDocsForManufacturingAddress,
    fileName: string,
  ) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`additionOfStorageUnit.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.additionOfStorageUnit?.requiredDocs,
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
        `additionOfStorageUnit.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const submit = (data: any) => {
      if (data.additionOfStorageUnit) {
        nextStep('additionOfStorageUnit', {
          additionOfStorageUnit: data.additionOfStorageUnit,
        });
      }
    };

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  const renderGodownAddresses = () => {
    return goFields.map((field, index) => {
      const isLastField = index === goFields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
            getValues(`additionOfStorageUnit.storageAddress.${index}.doorNo`) &&
            getValues(`additionOfStorageUnit.storageAddress.${index}.location`) &&
            getValues(`additionOfStorageUnit.storageAddress.${index}.district`) &&
            getValues(`additionOfStorageUnit.storageAddress.${index}.subDivision`) &&
            getValues(`additionOfStorageUnit.storageAddress.${index}.mmc`) &&
            getValues(`additionOfStorageUnit.storageAddress.${index}.vtc`) &&
            getValues(`additionOfStorageUnit.storageAddress.${index}.pinCode`) &&
            getValues(`additionOfStorageUnit.storageAddress.${index}.coordinates`)
          )
        : true;
      return (
        <View key={field.id} style={styles.addressBox}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Storage Address {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this Godown Address Details ${index + 1}?`,
                      () => goRemove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <OLMSAddressField
            control={control}
            namePrefix={`additionOfStorageUnit.storageAddress.${index}`}
            errors={errors.additionOfStorageUnit?.storageAddress?.[index]}
            onAddressSelect={(data) => {
              setValue(
                `additionOfStorageUnit.storageAddress.${index}.coordinates`,
                data?.coordinates,
              );
              trigger(`additionOfStorageUnit.storageAddress.${index}.coordinates`);
            }}
            isGeo={true}
          />
          {index === goFields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add address"
                onPress={() =>
                  goAppend({
                    doorNo: '',
                    location: '',
                    district: '',
                    subDivision: '',
                    mmc: '',
                    vtc: '',
                    pinCode: '',
                    coordinates: '',
                  })
                }
                disabled={!isLastFieldValid}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>
        Details to add Storage unit(s) <Text style={styles.astrick}>*</Text>
      </Text>
      {renderGodownAddresses()}
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Addition of storage unit</Text>

      <OLMSFileUploadItem
        control={control}
        name={`additionOfStorageUnit.requiredDocs.requestLetter`}
        label="requestLetter"
        text="Request Letter of the ApplicantI"
        handleSelectFile={(upload) =>
          handleDocumentUpload('requestLetter' as keyof RequiredDocsForManufacturingAddress, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('requestLetter' as keyof RequiredDocsForManufacturingAddress, name)
        }
        errorMessage={errors?.additionOfStorageUnit?.requiredDocs?.requestLetter?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="additionOfStorageUnit.requiredDocs.existingFormF"
        label="existingFormF"
        text="Existing Form A2"
        handleSelectFile={(upload) =>
          handleDocumentUpload('existingFormF' as keyof RequiredDocsForManufacturingAddress, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('existingFormF' as keyof RequiredDocsForManufacturingAddress, name)
        }
        errorMessage={errors?.additionOfStorageUnit?.requiredDocs?.existingFormF?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="additionOfStorageUnit.requiredDocs.proofOfLeaseDeed"
        label="proofOfLeaseDeed"
        text="Proof of Lease deed/ sale deed/ rental agreement of the Godown"
        handleSelectFile={(upload) =>
          handleDocumentUpload(
            'proofOfLeaseDeed' as keyof RequiredDocsForManufacturingAddress,
            upload,
          )
        }
        handleRemoveFile={(name) =>
          handleRemove('proofOfLeaseDeed' as keyof RequiredDocsForManufacturingAddress, name)
        }
        errorMessage={errors?.additionOfStorageUnit?.requiredDocs?.proofOfLeaseDeed?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="additionOfStorageUnit.requiredDocs.gstProofOfAddress"
        label="gstProofOfAddress"
        text="GST Copy"
        handleSelectFile={(upload) =>
          handleDocumentUpload(
            'gstProofOfAddress' as keyof RequiredDocsForManufacturingAddress,
            upload,
          )
        }
        handleRemoveFile={(name) =>
          handleRemove('gstProofOfAddress' as keyof RequiredDocsForManufacturingAddress, name)
        }
        errorMessage={errors?.additionOfStorageUnit?.requiredDocs?.gstProofOfAddress?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="additionOfStorageUnit.requiredDocs.taxReceipt"
        label="taxReceipt"
        text="Tax Receipt"
        handleSelectFile={(upload) =>
          handleDocumentUpload('taxReceipt' as keyof RequiredDocsForManufacturingAddress, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('taxReceipt' as keyof RequiredDocsForManufacturingAddress, name)
        }
        errorMessage={errors?.additionOfStorageUnit?.requiredDocs?.taxReceipt?.message}
      />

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
          isValid={isValid}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </View>
  );
};

export default AdditionOfGodown;

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
  },
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_light_white,
    padding: 15,
    borderColor: theme.colors.olms_light_gray,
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
});
