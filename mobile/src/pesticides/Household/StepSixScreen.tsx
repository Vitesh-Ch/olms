import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useForm} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { NonFumigationApplication } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { theme } from '../../theme/core';
import { usePesticides } from '../../composable/pesticides';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { NonFumigationRequiredDocs } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationRequiredDocs.interface';
import { Upload } from '../../../shared/interfaces/document/document.interface';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
interface Step {
  nextStep: (data: NonFumigationRequiredDocs) => void;
  prevStep: () => void;
  pesticidesData: NonFumigationApplication;
}



const StepSixScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const HouseholdRequire = pesticidesData?.formData?.nonFumigationRequiredDocs ?? ({} as NonFumigationRequiredDocs);
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const formSchema = z.object({
    nonFumigationRequiredDocs: z.object({
      Affidavit: z
              .array(DocumentSchemaMobile)
              .nonempty('Qualification certificate required'),
      copyOfGST: z
              .array(DocumentSchemaMobile)
              .nonempty('Qualification certificate required'),
      panCard: z
              .array(DocumentSchemaMobile)
              .nonempty('Qualification certificate required'),
      trainingCertificate: z
              .array(DocumentSchemaMobile)
              .nonempty('Qualification certificate required'),
      leaseAgreement: z
              .array(DocumentSchemaMobile)
              .nonempty('Qualification certificate required'),
      personResponsibleAffidavit: z
              .array(DocumentSchemaMobile)
              .nonempty('Qualification certificate required'),
      existingStock: z
              .array(DocumentSchemaMobile)
              .nonempty('Qualification certificate required'),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
    clearErrors
  } = useForm({
    resolver: zodResolver(formSchema),
    mode: 'all',
    defaultValues: {
      nonFumigationRequiredDocs: {
        Affidavit: HouseholdRequire.Affidavit ?? ([] as Document[]),
        copyOfGST: HouseholdRequire.copyOfGST ?? ([] as Document[]),
        panCard: HouseholdRequire.panCard ?? ([] as Document[]),
        trainingCertificate: HouseholdRequire.trainingCertificate ?? ([] as Document[]),
        leaseAgreement: HouseholdRequire.leaseAgreement ?? ([] as Document[]),
        personResponsibleAffidavit: HouseholdRequire.personResponsibleAffidavit ?? ([] as Document[]),
        existingStock: HouseholdRequire.existingStock ?? ([] as Document[]),
      },
    },
  });

  React.useEffect(() => {
    if (pesticidesData?.formData?.nonFumigationRequiredDocs) {
      const loadedDocs = pesticidesData.formData.nonFumigationRequiredDocs;
      reset({
        nonFumigationRequiredDocs: {
          Affidavit: loadedDocs.Affidavit || [],
          copyOfGST: loadedDocs.copyOfGST || [],
          panCard: loadedDocs.panCard || [],
          trainingCertificate: loadedDocs.trainingCertificate || [],
          leaseAgreement: loadedDocs.leaseAgreement || [],
          personResponsibleAffidavit: loadedDocs.personResponsibleAffidavit || [],
          existingStock: loadedDocs.existingStock || [],
        }
      });
    }
  }, [pesticidesData?.formData?.nonFumigationRequiredDocs, reset]);

  const handleDocumentUpload = async (field: keyof NonFumigationRequiredDocs, file: Upload) => {
    if (!file || !pesticidesData?.id) return;
  
    showLoading();
  
    try {
      const res = await fileUpload(pesticidesData.id, file);
  
      const backendField = Object.keys(res)[0];
  
      const newDoc = {
        name: res?.[backendField]?.[0]?.name || '',
        id: res?.[backendField]?.[0]?.id || '',
        url: res?.[backendField]?.[0]?.url || '',
        label: res?.[backendField]?.[0]?.label || '',
      };
  
      setValue(`nonFumigationRequiredDocs.${field}`, [newDoc], { shouldValidate: true });
      clearErrors(`nonFumigationRequiredDocs.${field}`);
    } catch (error) {
      console.error(`Error uploading document for ${field}:`, error);
    } finally {
      hideLoading();
    }
  };
    
  const handleRemove = async (name: keyof NonFumigationRequiredDocs, fileName: string) => {
    if (!fileName || !pesticidesData?.id) return;

    showLoading();

    try {
      setValue(`nonFumigationRequiredDocs.${name}`, [], { shouldValidate: true });
    } catch (error) {
      console.error(`Error removing document for ${name}:`, error);
    } finally {
      hideLoading();
    }
  };
  const handleValidation = (errors: unknown) =>
    console.log('Validation Errors:', JSON.stringify(errors));
  const handleNext = (data: { nonFumigationRequiredDocs: NonFumigationRequiredDocs }) => {
    nextStep(data.nonFumigationRequiredDocs);
  };
  const handlePrevious = () => {
    prevStep();
  };


  return (
    <View style={styles.formContainer}>
      <View style={styles.chemistBox}>
        <View style={styles.cardContent}>
          <OLMSFileUploadItem
            control={control}
            name="nonFumigationRequiredDocs.Affidavit"
            text="Copy of Affidavit of the Managing Director on NJS on worth of Rs.20/-"
            label="Upload Affidavit"
            handleSelectFile={(upload) => handleDocumentUpload('Affidavit', upload)}
            handleRemoveFile={(name) => handleRemove('Affidavit', name)}
            errorMessage={errors.nonFumigationRequiredDocs?.Affidavit?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="nonFumigationRequiredDocs.copyOfGST"
            text="Copy of GST"
            label="Upload GST Certificate"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfGST', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfGST', name)}
            errorMessage={errors.nonFumigationRequiredDocs?.copyOfGST?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="nonFumigationRequiredDocs.panCard"
            text="Copy of PAN Card"
            label="Upload PAN Card"
            handleSelectFile={(upload) => handleDocumentUpload('panCard', upload)}
            handleRemoveFile={(name) => handleRemove('panCard', name)}
            errorMessage={errors.nonFumigationRequiredDocs?.panCard?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="nonFumigationRequiredDocs.trainingCertificate"
            text="Training Certificate for a minimum 15 days"
            label="Upload Training Certificate"
            handleSelectFile={(upload) => handleDocumentUpload('trainingCertificate', upload)}
            handleRemoveFile={(name) => handleRemove('trainingCertificate', name)}
            errorMessage={errors.nonFumigationRequiredDocs?.trainingCertificate?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="nonFumigationRequiredDocs.leaseAgreement"
            text="Ownership / Lease Agreement for office cum stock point"
            label="Upload Lease Agreement"
            handleSelectFile={(upload) => handleDocumentUpload('leaseAgreement', upload)}
            handleRemoveFile={(name) => handleRemove('leaseAgreement', name)}
            errorMessage={errors.nonFumigationRequiredDocs?.leaseAgreement?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="nonFumigationRequiredDocs.personResponsibleAffidavit"
            text="Copy of Affidavit of the Person Responsible for Day to Day Administration & Legal Matters"
            label="Upload Affidavit"
            handleSelectFile={(upload) => handleDocumentUpload('personResponsibleAffidavit', upload)}
            handleRemoveFile={(name) => handleRemove('personResponsibleAffidavit', name)}
            errorMessage={errors.nonFumigationRequiredDocs?.personResponsibleAffidavit?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="nonFumigationRequiredDocs.existingStock"
            text="Copy of Statement showing existing stock particulars of insecticides used for Pest Control Operations"
            label="Upload Existing Stock Document"
            handleSelectFile={(upload) => handleDocumentUpload('existingStock', upload)}
            handleRemoveFile={(name) => handleRemove('existingStock', name)}
            errorMessage={errors.nonFumigationRequiredDocs?.existingStock?.message}
          />
        </View>
      </View>
      <View style={styles.textContainer}>
        <View style={styles.previousbuttonContainer}>
          <OLMSButton
            title={'Prev'}
            onPress={handlePrevious}
            isPrev={true}
            leftIcon="chevron-back"
            buttonSizeStyle={styles.nextButtonSize}
            buttonStyle={styles.buttonText}
            linearColors={['#fff', '#fff']}
          />
        </View>
        <View style={styles.buttonContainer}>
          <OLMSButton
            title="Preview"
            onPress={handleSubmit(handleNext, handleValidation)}
            rightIcon="chevron-forward"
            buttonSizeStyle={styles.nextButtonSize}
            buttonStyle={styles.previewButton}
          />
        </View>
      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop : 20,
    marginBottom: 20,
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
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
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
  previousbuttonContainer: {
    justifyContent: 'flex-start',
    alignSelf: 'flex-start',
    // marginBottom: 20,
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
  cardContent: {
    marginTop: 15,
  },
  chemistBox: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 10,
    borderRadius: 10,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 20,
  },
  chemist: {
    display: 'flex',
    flexDirection: 'row',
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default StepSixScreen;
