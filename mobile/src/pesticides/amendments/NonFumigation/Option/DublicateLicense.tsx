import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import {  useForm } from 'react-hook-form';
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
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { NonFumigationApplication } from '../../../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { NonFumigationAmendmentType, RequiredDocsForDuplicateLicense } from '../../../../../shared/interfaces/pesticides/amendment/non-fumigation/NonFumigation';


interface Step {
  application: NonFumigationApplication ;
  nextStep: (data: Partial<NonFumigationAmendmentType>) => void;
  prevStep: () => void;
}

const DublicateLicense: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const duplicateLicense = application?.amendmentData?.duplicateLicense ;
  

  const DocSchema = z.object({
    representationOfDealer: z.array(DocumentSchemaMobile).nonempty('Representation Of Dealer document is required'),
    gst: z.array(DocumentSchemaMobile).nonempty('GST document is required'),
    inspectionReport: z.array(DocumentSchemaMobile).nonempty('Inspection Report document is required'),
    photos: z.array(DocumentSchemaMobile).nonempty('Photos document is required'),
  });


const defaultValues: Partial<NonFumigationAmendmentType> = {
  duplicateLicense: {
    requiredDocs: {
      representationOfDealer: duplicateLicense?.requiredDocs?.representationOfDealer || [],
      gst: duplicateLicense?.requiredDocs?.gst || [],
      inspectionReport: duplicateLicense?.requiredDocs?.inspectionReport || [],
      photos: duplicateLicense?.requiredDocs?.photos || [],
    },
  },
};

  const validity = z.object({
    duplicateLicense: z.object({
        requiredDocs: DocSchema,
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
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });
  
  const handleDocumentUpload = async (
    field: keyof RequiredDocsForDuplicateLicense,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`duplicateLicense.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`duplicateLicense.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`duplicateLicense.requiredDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForDuplicateLicense, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`duplicateLicense.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.duplicateLicense?.requiredDocs,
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
        `duplicateLicense.requiredDocs.${field}`,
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

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Addition of storage unit</Text>

      <OLMSFileUploadItem
        control={control}
        name={`duplicateLicense.requiredDocs.inspectionReport`}
        label="inspectionReport"
        text="Inspection report of inspecticide Inspector"
        handleSelectFile={(upload) =>
          handleDocumentUpload('inspectionReport' as keyof RequiredDocsForDuplicateLicense, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('inspectionReport' as keyof RequiredDocsForDuplicateLicense, name)
        }
        errorMessage={errors?.duplicateLicense?.requiredDocs?.inspectionReport?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="duplicateLicense.requiredDocs.gst"
        label="gst"
        text="GST "
        handleSelectFile={(upload) =>
          handleDocumentUpload('gst' as keyof RequiredDocsForDuplicateLicense, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('gst' as keyof RequiredDocsForDuplicateLicense, name)
        }
        errorMessage={errors?.duplicateLicense?.requiredDocs?.gst?.message}
      />
      <OLMSFileUploadItem
        control={control}
        name="duplicateLicense.requiredDocs.representationOfDealer"
        label="representationOfDealer"
        text="Representation of the dealer"
        handleSelectFile={(upload) =>
          handleDocumentUpload('representationOfDealer' as keyof RequiredDocsForDuplicateLicense, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('representationOfDealer' as keyof RequiredDocsForDuplicateLicense, name)
        }
        errorMessage={errors?.duplicateLicense?.requiredDocs?.representationOfDealer?.message}
      />
      <OLMSFileUploadItem
        control={control}
        name="duplicateLicense.requiredDocs.photos"
        label="photos"
        text="Photos"
        handleSelectFile={(upload) =>
          handleDocumentUpload('photos' as keyof RequiredDocsForDuplicateLicense, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('photos' as keyof RequiredDocsForDuplicateLicense, name)
        }
        errorMessage={errors?.duplicateLicense?.requiredDocs?.photos?.message}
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

export default DublicateLicense;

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
    color: theme.colors.olms_medium_gray,
  },
});
