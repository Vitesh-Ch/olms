import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import { theme } from '../../theme/core';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import PreviewCheck from '../../shared/components/OLMSPreviewCheck';
import { NonFumigationApplication } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { NonFumigationFormData } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import { useSeeds } from '../../composable/seeds';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { confirmDelete } from '../../shared/utilities/confirm-delete';
import { usePreview } from '../../composable/Pdf';
import { DeclarationDetails } from '../../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface';

interface Step {
  nextStep: (data: Partial<NonFumigationFormData>) => void;
  prevStep: () => void;
  formData: NonFumigationApplication;
}

const InsecticideDetailsScreen: React.FC<Step> = ({ nextStep, prevStep, formData }) => {
  const insecticideData = Array.isArray(formData?.formData?.nonFumigationInsecticideDetails)
    ? formData?.formData?.nonFumigationInsecticideDetails
    : Object.values(formData?.formData?.nonFumigationInsecticideDetails || {});
  const existingStockParticulars: Record<string, any> =
    formData?.formData?.nonFumigationExistingStockParticulars ?? {};
  const declarationDetailsData = formData?.formData?.declarationDetailsnonFumigation ?? {};
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const { pesticidesManufactureDeclaration } = usePreview();

  const insecticideSchema = z.object({
    nameOfInsecticide: z.string().min(1, 'Insecticide name is required'),
    nameOfManufacturer: z.string().min(1, 'Manufacturer name is required'),
    EndorsementCertificate: z.string().min(1, 'Endorsement certificate is required'),
    dateOfIssue: z.string().min(1, 'Date of issue is required'),
    dateOfValidity: z.string().min(1, 'Date of validity is required'),
    uploadDoc: z.any().refine((val) => val && Object.keys(val).length > 0, 'Document is required'),
  });
  const DocumentSchemaMobile = z.object({
    id: z.string().optional(),
    name: z.string(),
    url: z.string().optional(),
    base64Url: z.string().optional(),
    label: z.string().optional(),
    type: z
      .string()
      .refine((type) => type === 'application/pdf', {
        message: 'Only PDF files are allowed',
      })
      .optional(),
  });

  const declarationDetailsSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    fatherName: z.string().min(1, 'Father name is required'),
    capacity: z.string().min(1, 'Capacity is required'),
    attestedBy: z.string().min(1, 'Attested by is required'),
  });

  const formSchema = z.object({
    nonFumigationInsecticideDetails: z
      .array(insecticideSchema)
      .min(1, 'At least one insecticide is required'),
    nonFumigationExistingStockParticulars: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Document is required',
      }),
    declarationDetailsnonFumigation: declarationDetailsSchema,
  });

  const _defaultValues: Partial<NonFumigationFormData> = {
    nonFumigationInsecticideDetails: insecticideData?.length
      ? insecticideData.map((item: any) => ({
          nameOfInsecticide: item?.nameOfInsecticide || '',
          nameOfManufacturer: item?.nameOfManufacturer || '',
          EndorsementCertificate: item?.EndorsementCertificate || '',
          dateOfIssue: item?.dateOfIssue || undefined,
          dateOfValidity: item?.dateOfValidity || undefined,
          uploadDoc: item?.uploadDoc || null,
        }))
      : [
          {
            nameOfInsecticide: '',
            nameOfManufacturer: '',
            EndorsementCertificate: '',
            dateOfIssue: undefined,
            dateOfValidity: undefined,
            uploadDoc: null,
          },
        ],
    nonFumigationExistingStockParticulars: (existingStockParticulars as Document) || '',
    declarationDetailsnonFumigation: {
      name: declarationDetailsData.name || '',
      fatherName: declarationDetailsData.fatherName || '',
      capacity: declarationDetailsData.capacity || '',
      attestedBy: declarationDetailsData.attestedBy || '',
    },
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    clearErrors,
    watch,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: _defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'nonFumigationInsecticideDetails',
  });

  const handleValidation = (errors: unknown) =>
    console.log('Validation Errors:', JSON.stringify(errors));

  const addInsecticide = () => {
    append({
      nameOfInsecticide: '',
      nameOfManufacturer: '',
      EndorsementCertificate: '',
      dateOfIssue: undefined,
      dateOfValidity: undefined,
      uploadDoc: {} as Document,
    });
  };


  const handleDocumentUpload = async (file: Upload) => {
    if (!file || !formData?.id) return;

    showLoading();

    try {
      const res = await fileUpload(formData.id, file);

      const newDoc = {
        name: res.existingStockParticulars[0]?.name || '',
        id: res.existingStockParticulars[0]?.id || '',
        url: res.existingStockParticulars[0]?.url || '',
      };
      setValue('nonFumigationExistingStockParticulars', newDoc, { shouldValidate: true });
      clearErrors('nonFumigationExistingStockParticulars');
    } catch (error) {
      console.error('Error uploading document:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async () => {
    const docToRemove = watch('nonFumigationExistingStockParticulars') as Document;
    if (!docToRemove?.url || !formData?.id) return;

    try {
      showLoading();
      const updatedApplication: any = {
        ...formData,
        formData: {
          ...formData.formData,
          existingStockParticulars: null,
        },
      };

      await deleteUploadFile(docToRemove.url, formData.id, updatedApplication);
      setValue('nonFumigationExistingStockParticulars', { shouldValidate: true });
    } catch (error) {
      console.error('Error removing existing stock document:', error);
    } finally {
      hideLoading();
    }
  };

  const handlesPreview = async () => {
    const data = watch('declarationDetailsnonFumigation');
    const body = {
      data: [data] as DeclarationDetails[],
      filename: 'Applicant',
    };
    console.log('Preview Data:', body);

    try {
      const res = await pesticidesManufactureDeclaration(body);

      const binaryString = atob(res);
      const binaryLength = binaryString.length;
      const bytes = new Uint8Array(binaryLength);
      for (let i = 0; i < binaryLength; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      setPdfBytes(bytes);
    } catch (error) {
      console.error('Error in handlesPreview:', error);
    }
  };

  const handleNext = (data: Partial<NonFumigationFormData>) => {
    nextStep(data);
  };

  const fieldValues = useWatch({
    control,
    name: 'nonFumigationInsecticideDetails',
  });

  const areAllFieldsValid = fields.every(
    (_, idx) =>
      fieldValues?.[idx]?.nameOfInsecticide &&
      fieldValues?.[idx]?.nameOfManufacturer &&
      fieldValues?.[idx]?.EndorsementCertificate &&
      fieldValues?.[idx]?.dateOfIssue &&
      fieldValues?.[idx]?.dateOfValidity &&
      fieldValues?.[idx]?.uploadDoc,
  );
  const isDeclarationDetailsComplete = () => {
    const declarationDetails = watch('declarationDetailsnonFumigation');
    return (
      declarationDetails?.name?.trim() &&
      declarationDetails?.fatherName?.trim() &&
      declarationDetails?.capacity?.trim() &&
      declarationDetails?.attestedBy?.trim()
    );
  };
  return (
    <View style={styles.formContainer}>
      <Text style={styles.sectionHeader}>Insecticide(s) details <Text style={styles.astrick}>*</Text></Text>

      {fields.map((field, index) => (
        <View key={field.id} style={styles.insecticideContainer}>
          <OLMSInputField
            label="Name of the Insecticide Formulation"
            control={control}
            name={`nonFumigationInsecticideDetails.${index}.nameOfInsecticide`}
            errorMessage={
              errors?.nonFumigationInsecticideDetails?.[index]?.nameOfInsecticide?.message
            }
          />

          <OLMSInputField
            label="Name of the Manufacturer/Importer"
            control={control}
            name={`nonFumigationInsecticideDetails.${index}.nameOfManufacturer`}
            errorMessage={
              errors?.nonFumigationInsecticideDetails?.[index]?.nameOfManufacturer?.message
            }
          />

          <OLMSInputField
            label="Endorsement No of the Principal Certificate"
            control={control}
            name={`nonFumigationInsecticideDetails.${index}.EndorsementCertificate`}
            errorMessage={
              errors?.nonFumigationInsecticideDetails?.[index]?.EndorsementCertificate?.message
            }
          />

          <OLMSDatePicker
            label="Date of Issue"
            control={control}
            name={`nonFumigationInsecticideDetails.${index}.dateOfIssue`}
            errorMessage={errors?.nonFumigationInsecticideDetails?.[index]?.dateOfIssue?.message}
            allowFutureDates={false}
          />

          <OLMSDatePicker
            label="Date of validity"
            control={control}
            name={`nonFumigationInsecticideDetails.${index}.dateOfValidity`}
            errorMessage={errors?.nonFumigationInsecticideDetails?.[index]?.dateOfValidity?.message}
            allowPastDates ={false}
          />

          {/* <OLMSSelectField
            label="Validity Type"
            data={validityTypeData}
            control={control}
            name={`nonFumigationInsecticideDetails.${index}.dateOfValidity`}
            errorMessage={errors?.nonFumigationInsecticideDetails?.[index]?.dateOfValidity?.message}
          /> */}

          <OlmsPdfuploading
            label="Upload document"
            control={control}
            name={`nonFumigationInsecticideDetails.${index}.uploadDoc`}
            application={formData}
            title="Upload related documents"
            subTitle="Upload the Copy of the principal certifictes"
            description="supported formats: .pdf"
            errorMessage={errors?.nonFumigationInsecticideDetails?.[index]?.uploadDoc?.message}
          />
          <View style={styles.addButtonContainer}>
            <OLMSButton
              title="+ Add New"
              onPress={addInsecticide}
              disabled={!areAllFieldsValid}
              buttonSizeStyle={styles.nextButtonSize}
              buttonStyle={styles.buttonText}
            />
          </View>
          {index > 0 && (
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() =>
                confirmDelete(
                  `Are you sure you want to delete this responsible person ${index + 1}?`,
                  () => remove(index),
                )
              }>
              <Icon
                name="trash"
                size={18}
                color={theme.colors.olms_error_red}
                style={{ right: 15, color: '#f76060', marginBottom: 10 }}
              />
            </TouchableOpacity>
          )}
        </View>
      ))}

      <OLMSFileUploadItem
        control={control}
        text="Copy of Statement showing existing stock particulars of insecticides used for Pest Control Operations"
        name={`nonFumigationExistingStockParticulars`}
        label="existingStockParticulars"
        handleSelectFile={(file) => handleDocumentUpload(file)}
        handleRemoveFile={() => handleRemove()}
        errorMessage={errors.nonFumigationExistingStockParticulars?.message}
      />

      <Text style={styles.sectionHeader}>Details of declaration form <Text style={styles.astrick}>*</Text>
</Text>
      <Text style={styles.title}>
        Fill the details, download, and scan on company letterhead with respective signature and
        seal, and upload it in the checklist.
      </Text>

      <OLMSInputField
        label="Name of the person"
        control={control}
        name="declarationDetailsnonFumigation.name"
        errorMessage={errors?.declarationDetailsnonFumigation?.name?.message}
      />

      <OLMSInputField
        label="Person father’s name"
        control={control}
        name="declarationDetailsnonFumigation.fatherName"
        errorMessage={errors?.declarationDetailsnonFumigation?.fatherName?.message}
      />

      <OLMSInputField
        label="Capacity as"
        control={control}
        name="declarationDetailsnonFumigation.capacity"
        errorMessage={errors?.declarationDetailsnonFumigation?.capacity?.message}
      />

      <OLMSInputField
        label="Verified or attached by"
        control={control}
        name="declarationDetailsnonFumigation.attestedBy"
        errorMessage={errors?.declarationDetailsnonFumigation?.attestedBy?.message}
      />

      {isDeclarationDetailsComplete() && (
        <>
          <Text style={styles.sectionHeader}>Must download declaration document <Text style={styles.astrick}>*</Text>
</Text>
          <PreviewCheck
            text="Download the Manufacturing Pesticide Technical statement"
            onPress={() => handlesPreview()}
            fileName="TechnicalDocument"
            pdfBytes={pdfBytes}
          />
        </>
      )}

      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Prev"
          onPress={prevStep}
          leftIcon="chevron-back"
          isPrev={true}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={'Next'}
          onPress={handleSubmit(
            (data) => handleNext(data as Partial<NonFumigationFormData>),
            handleValidation,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    padding: 20,
  },
  mainHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 20,
    marginBottom: 10,
  },
  subText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  insecticideContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#4CAF50',
    marginBottom: 20,
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  downloadButton: {
    backgroundColor: '#2196F3',
    marginBottom: 15,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 20,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 20,
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  title: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },

});

export default InsecticideDetailsScreen;
