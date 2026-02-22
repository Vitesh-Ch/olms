import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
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
import { addressValidation } from '../../../../../shared/validation/validation-schema';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import { StorageType } from '../../../../../shared/utilities/enum/storageType';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import { NonFumigationApplication } from '../../../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { NonFumigationAmendmentType, RequiredDocsForInclusionOfGodown } from '../../../../../shared/interfaces/pesticides/amendment/non-fumigation/NonFumigation';
import OLMSFButton from '../../../../shared/components/OLMSFButton';


interface Step {
  application: NonFumigationApplication;
  nextStep: (data: Partial<NonFumigationAmendmentType>) => void;
  prevStep: () => void;
}

const InclusionOfGodown: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();
  const idTypeData = [
    { label: 'Own', value: StorageType.OWN },
    { label: 'Lease', value: StorageType.LEASE },
  ];

  const inclusionOfGodown = application?.amendmentData?.inclusionOfGodown;

  const DocSchema = z.object({
    rentalAgreement: z.array(DocumentSchemaMobile).nonempty('rental agreement is required'),
    gst: z.array(DocumentSchemaMobile).nonempty('GST Document is required'),
    licenseCopy: z.array(DocumentSchemaMobile).nonempty('License document is required'),
  });

  const defaultValues: Partial<NonFumigationAmendmentType> = {
    inclusionOfGodown: {
      godownDetails: inclusionOfGodown?.godownDetails && inclusionOfGodown?.godownDetails.length > 0
      ? inclusionOfGodown?.godownDetails : [
        {
          doorNo: '',
          location: '',
          district: '',
          subDivision: '',
          mmc: '',
          vtc: '',
          pinCode: '',
        } ,
      ],
      requiredDocs: {
        rentalAgreement: inclusionOfGodown?.requiredDocs?.rentalAgreement || [],
        gst: inclusionOfGodown?.requiredDocs?.gst || [],
        licenseCopy: inclusionOfGodown?.requiredDocs?.licenseCopy || [],
      },
    },
  };

  const validity = z.object({
    inclusionOfGodown: z.object({
      godownDetails: z.array(addressValidation(false ,true, false, true, false, true)),
      requiredDocs: DocSchema,
    }),
  });
;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });

  const { fields: goFields, append: goAppend, remove: goRemove } = useFieldArray({
    control,
    name: 'inclusionOfGodown.godownDetails',
  });

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForInclusionOfGodown,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`inclusionOfGodown.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfGodown.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`inclusionOfGodown.requiredDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForInclusionOfGodown, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`inclusionOfGodown.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.inclusionOfGodown?.requiredDocs,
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
        `inclusionOfGodown.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const submit = (data: Partial<NonFumigationAmendmentType>) => {
    console.log(
      'Validated Data for Amendment step of Inclusion Person Responsible Day to Day:',
      data,
    );
    nextStep(data);
  };

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  const renderGodownAddresses = () => {
    return goFields.map((field, index) => {
      const isLastField = index === goFields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
          getValues(`inclusionOfGodown.godownDetails.${index}.doorNo`) &&
          getValues(`inclusionOfGodown.godownDetails.${index}.location`) &&
          getValues(`inclusionOfGodown.godownDetails.${index}.district`) &&
          getValues(`inclusionOfGodown.godownDetails.${index}.subDivision`) &&
          getValues(`inclusionOfGodown.godownDetails.${index}.mmc`) &&
          getValues(`inclusionOfGodown.godownDetails.${index}.vtc`) &&
          getValues(`inclusionOfGodown.godownDetails.${index}.pinCode`) 
        )
        : true;
      return (
        <View key={field.id} style={styles.addressBox}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Godown Address {index + 1}</Text>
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
            title='Address'
            namePrefix={`inclusionOfGodown.godownDetails.${index}`}
          
            errors={errors.inclusionOfGodown?.godownDetails?.[index]}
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
      {renderGodownAddresses()}
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Addition of Godown in the license</Text>

      <OLMSFileUploadItem
        control={control}
        name={`inclusionOfGodown.requiredDocs.rentalAgreement`}
        label="rentalAgreement"
        text="Rental agreement"
        handleSelectFile={(upload) =>
          handleDocumentUpload('rentalAgreement' as keyof RequiredDocsForInclusionOfGodown, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('rentalAgreement' as keyof RequiredDocsForInclusionOfGodown, name)
        }
        errorMessage={errors?.inclusionOfGodown?.requiredDocs?.rentalAgreement?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="inclusionOfGodown.requiredDocs.gst"
        label="gst"
        text="GST"
        handleSelectFile={(upload) =>
          handleDocumentUpload('gst' as keyof RequiredDocsForInclusionOfGodown, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('gst' as keyof RequiredDocsForInclusionOfGodown, name)
        }
        errorMessage={errors?.inclusionOfGodown?.requiredDocs?.gst?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="inclusionOfGodown.requiredDocs.licenseCopy"
        label="licenseCopy"
        text="Ownership Document / Rental Agreement for Sale / Sale Deed for the proposed premises"
        handleSelectFile={(upload) =>
          handleDocumentUpload('licenseCopy' as keyof RequiredDocsForInclusionOfGodown, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('licenseCopy' as keyof RequiredDocsForInclusionOfGodown, name)
        }
        errorMessage={errors?.inclusionOfGodown?.requiredDocs?.licenseCopy?.message}
      />

      <View style={styles.textContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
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
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit, handleValidation)}
         
          //disabled={false}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </View>
  );
};

export default InclusionOfGodown;

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
  },
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_primary_white,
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
    width: Platform.OS === 'android' ? 110 : 100,
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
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
    width: Platform.OS === 'android' ? 'auto' : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 0 : 100,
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
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});
