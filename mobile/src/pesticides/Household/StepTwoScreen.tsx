import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { theme } from '../../theme/core';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import { useSeeds } from '../../composable/seeds';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import {
  OperatorDetailsNonFumigation,
  OperatorNonFumigationDocs,
} from '../../../shared/interfaces/pesticides/commericalNonFumigation/operatorDetailsNonFumigation.interface';
import { NonFumigationFormData } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { NonFumigationApplication } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { Address } from '../../../shared/interfaces/address/address.interface';
import { IdType } from '../../../shared/utilities/enum/idType';
import { FirmType } from '../../../shared/utilities/enum/firmType';
import { addressValidation, ImageSchemaMobile } from '../../../shared/validation/validation-schema';
import OlmsFileUploader from '../../shared/components/OLMSFileUploader';
import upload from '../../shared/assets/upload.png';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../shared/utilities/confirm-delete';

export enum FirmStatus {
  PROPRIETORSHIP = 'PROPRIETORSHIP',
  PARTNERSHIP = 'PARTNERSHIP',
  PUBLLIC_LTD_FIRM = 'PUBLLIC_LTD_FIRM',
  REGISTERED_SOCIETY_CO_OPERATIVE_FEDERATION = 'Registered society/Co-operative/Federation',
}
interface Step {
  nextStep: (data: Partial<NonFumigationFormData>) => void;
  prevStep: () => void;
  pesticidesData: NonFumigationApplication;
}

const StepTwoScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const firmDetails = pesticidesData?.formData?.nonFumigationFirmDetails;
  const addressOfPremises = pesticidesData?.formData?.premisesAddress;
  const premisesDoc = pesticidesData?.formData?.nonFumigationPremisesDoc;
  const operatorTraningDetails = pesticidesData?.formData?.nonFumigationoperatorTraningDetails;

  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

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

  const OperatorDocsSchema = z.object({
    trainingCertificate: z.array(DocumentSchemaMobile).min(1, 'Training certificate is required'),
    bioDataCertificate: z.array(DocumentSchemaMobile).min(1, 'Biodata certificate is required'),
    appointmentLetter: z.array(DocumentSchemaMobile).min(1, 'Appointment letter is required'),
    affidavitOperatorDoc: z.array(DocumentSchemaMobile).min(1, 'Affidavit document is required'),
  });
  const OperatorSchema = z.object({
    nameOfOperator: z.string().min(1, 'Name of operator is required'),
    nameOfTrainig: z.string().min(1, 'Name of training course is required'),
    durationOfTraining: z.string().min(1, 'Duration of training is required'),
    certificateAwardedDate: z.string().min(1, 'Certificate awarded date is required'),
    operatorPhoto: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Photo is required',
      }),
    operatorTrainingDetailsDocs: OperatorDocsSchema,
  });

  const formSchema = z.object({
    nonFumigationFirmDetails: z.object({
      firmName: z.string().min(1, 'Firm name is required'),
      firmType: z.preprocess(
        (val) => (val === '' ? undefined : val),
        z.nativeEnum(FirmStatus, {
          required_error: 'Firm status is required',
          invalid_type_error: 'Firm stutus is invalid',
        }),
      ),

      idType: z.preprocess(
        (val) => (val === '' ? undefined : val),
        z.nativeEnum(IdType, {
          required_error: 'ID type is required',
          invalid_type_error: 'ID type is invalid',
        }),
      ),

      idNumber: z.string().min(1, { message: 'Firm number is required' }),
      uploadDocs: z
        .custom<z.infer<typeof DocumentSchemaMobile>>()
        .refine((value) => value?.name && value.name.trim().length > 0, {
          message: 'Document is required',
        }),
    }),
    premisesAddress: addressValidation(false ,true, false, true, false, true),
    nonFumigationPremisesDoc: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Document is required',
      }),
    nonFumigationoperatorTraningDetails: z
      .array(OperatorSchema)
      .min(1, 'At least one operator is required'),
  });
  React.useEffect(() => {
    if (pesticidesData?.formData?.nonFumigationPremisesDoc) {
      setValue('nonFumigationPremisesDoc', {
        ...pesticidesData.formData.nonFumigationPremisesDoc,
        name: pesticidesData.formData.nonFumigationPremisesDoc.name || '',
      });
    }
  }, [pesticidesData]);

  const _defaultValues: Partial<NonFumigationFormData> = {
    nonFumigationFirmDetails: {
      firmName: firmDetails?.firmName || '',
      firmType: firmDetails?.firmType || '',
      idType: firmDetails?.idType || '',
      idNumber: firmDetails?.idNumber || '',
      uploadDocs: firmDetails?.uploadDocs || ({} as Document),
    },
    premisesAddress: {
      doorNo: addressOfPremises?.doorNo || '',
      location: addressOfPremises?.location || '',
      district: addressOfPremises?.district || '',
      subDivision: addressOfPremises?.subDivision || '',
      mmc: addressOfPremises?.mmc || '',
      vtc: addressOfPremises?.vtc || '',
      pinCode: addressOfPremises?.pinCode || '',
    },
    nonFumigationoperatorTraningDetails: operatorTraningDetails?.length
      ? operatorTraningDetails.map((operator) => ({
          nameOfOperator: operator.nameOfOperator || '',
          nameOfTrainig: operator.nameOfTrainig || '',
          durationOfTraining: operator.durationOfTraining || '',
          certificateAwardedDate: operator.certificateAwardedDate || '',
          operatorPhoto: operator.operatorPhoto || ({} as Document),
          operatorTrainingDetailsDocs: {
            trainingCertificate: operator.operatorTrainingDetailsDocs?.trainingCertificate || [],
            bioDataCertificate: operator.operatorTrainingDetailsDocs?.bioDataCertificate || [],
            appointmentLetter: operator.operatorTrainingDetailsDocs?.appointmentLetter || [],
            affidavitOperatorDoc: operator.operatorTrainingDetailsDocs?.affidavitOperatorDoc || [],
          },
        }))
      : [
          {
            nameOfOperator: '',
            nameOfTrainig: '',
            durationOfTraining: '',
            certificateAwardedDate: '',
            operatorPhoto: {} as Document,
            operatorTrainingDetailsDocs: {
              trainingCertificate: [],
              bioDataCertificate: [],
              appointmentLetter: [],
              affidavitOperatorDoc: [],
            },
          },
        ],
    nonFumigationPremisesDoc: premisesDoc?.name ? premisesDoc : ({} as Document),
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
    defaultValues: React.useMemo(() => _defaultValues, []),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'nonFumigationoperatorTraningDetails',
  });

  const addOperator = () => {
    const currentOperators = watch('nonFumigationoperatorTraningDetails') || [];

    if (
      currentOperators.length === 0 ||
      currentOperators[currentOperators.length - 1].nameOfTrainig.trim() !== ''
    ) {
      append({
        nameOfOperator: '',
        nameOfTrainig: '',
        durationOfTraining: '',
        certificateAwardedDate: '',
        operatorPhoto: {} as Document,
        operatorTrainingDetailsDocs: {
          trainingCertificate: [],
          bioDataCertificate: [],
          appointmentLetter: [],
          affidavitOperatorDoc: [],
        },
      });
    }
  };

  const handleDocumentUpload = async (
    field: keyof OperatorNonFumigationDocs,
    file: Upload,
    index: number,
  ) => {
    if (!file || !pesticidesData?.id || index === undefined) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData?.id, file);
      if (res && res[field]) {
        const newDoc = {
          name: res[field][0]?.name || '',
          id: res[field][0]?.id || '',
          url: res[field][0]?.url || '',
          label: res[field][0]?.label || '',
        };

        const currentDocs =
          watch(
            `nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.${field}`,
          ) || [];
        setValue(
          `nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.${field}`,
          [...currentDocs, newDoc],
          { shouldValidate: true },
        );

        clearErrors(
          `nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.${field}`,
        );
      }
    } catch (error) {
      console.error('Error uploading document:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof OperatorNonFumigationDocs,
    fileName: string,
    index: number,
  ) => {
    if (!fileName || index === undefined) return;

    try {
      showLoading();

      const currentDocs =
        watch(
          `nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.${field}`,
        ) || [];
      const updatedDocs = currentDocs.filter((doc: Document) => doc.name !== fileName);

      setValue(
        `nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.${field}`,
        updatedDocs,
        { shouldValidate: true },
      );
    } catch (error) {
      console.error('Error removing document:', error);
    } finally {
      hideLoading();
    }
  };
  const handleValidation = (errors: unknown) =>
    console.log('Validation Errors:', JSON.stringify(errors));

  const handleNext = (data: Partial<NonFumigationFormData>) => {
    nextStep(data);
  };

  const isLastOperatorComplete = () => {
    const currentOperators = watch('nonFumigationoperatorTraningDetails') || [];
    if (currentOperators.length === 0) return false;
    const lastOperator = currentOperators[currentOperators.length - 1];
    return (
      lastOperator.nameOfTrainig.trim() &&
      lastOperator.durationOfTraining.trim() &&
      lastOperator.certificateAwardedDate.trim() &&
      lastOperator.operatorTrainingDetailsDocs?.trainingCertificate?.length > 0 &&
      lastOperator.operatorTrainingDetailsDocs?.bioDataCertificate?.length > 0 &&
      lastOperator.operatorTrainingDetailsDocs?.appointmentLetter?.length > 0 &&
      lastOperator.operatorTrainingDetailsDocs?.affidavitOperatorDoc?.length > 0
    );
  };

  const handleImageDelete = (url: string, label: string) => {
    if (!url || !pesticidesData?.id) return;
    showLoading();
    try {
      const id = pesticidesData?.id;
      const application: any = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          applicantDetails: {
            ...pesticidesData.formData.applicantDetails,
            [label]: {} as Document,
          },
        },
      };
      deleteUploadFile(url, id, application);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  return (
    <View style={styles.formContainer}>
      {/* <Text style={styles.title}>Firm details *</Text> */}

      <Text style={styles.fieldsheader}>
        Firm details <Text style={styles.astrick}>*</Text>
      </Text>
      <View style={styles.topMargin}>
        <OLMSInputField
          label="Name of the firm"
          control={control}
          name="nonFumigationFirmDetails.firmName"
          errorMessage={errors?.nonFumigationFirmDetails?.firmName?.message}
        />

        <OLMSSelectField
          label="Firm status"
          control={control}
          name="nonFumigationFirmDetails.firmType"
          data={[
            { label: 'Proprietary', value: FirmStatus.PROPRIETORSHIP },
            { label: 'Partnership', value: FirmStatus.PARTNERSHIP },
            { label: 'Limited Firm', value: FirmStatus.PUBLLIC_LTD_FIRM },
            {
              label: 'Registered society/Co–operation/Redemption',
              value: FirmStatus.REGISTERED_SOCIETY_CO_OPERATIVE_FEDERATION,
            },
          ]}
          errorMessage={errors?.nonFumigationFirmDetails?.firmType?.message}
        />

        <OLMSSelectField
          label="Type"
          control={control}
          name="nonFumigationFirmDetails.idType"
          data={[
            { label: 'SSI', value: IdType.SSI },
            { label: 'MEM', value: IdType.MSME },
            {
              label: 'Certificate of Incorporation (COC)',
              value: IdType.CERTIFICATE_OF_INCORPORATION,
            },
            {
              label: 'Memorandum of Articles of Association (MoA)',
              value: IdType.MEMORANDUM_OF_ARTICLES_OF_ASSOCIATION,
            },
            { label: 'Partneship Deed', value: IdType.PARTNERSHIP_DEED },
            {
              label: 'Resolution of the Board of Directors or Partners',
              value: IdType.RESOLUTION_OF_BOARD_OF_DIRECTORS_OR_PARTNERS,
            },
          ]}
          errorMessage={errors?.nonFumigationFirmDetails?.idType?.message}
        />

        <OLMSInputField
          label="ID Number"
          control={control}
          name="nonFumigationFirmDetails.idNumber"
          errorMessage={errors?.nonFumigationFirmDetails?.idNumber?.message}
        />
        <OlmsPdfuploading
          label="Upload document"
          control={control}
          name="nonFumigationFirmDetails.uploadDocs"
          application={pesticidesData}
          title="Upload related documents"
          subTitle="Copy of SSI/MSME/Certificate Of Incorporation (COC) / Memorandum of Articles of Association (MoA)/Partneship Deed / Resolution of the Board of Directors or Partners by authorizing a person to represent on behalf of the firm with complete address"
          description="supported formats: .pdf"
          errorMessage={errors?.nonFumigationFirmDetails?.uploadDocs?.message}
        />
      </View>
      <Text style={[styles.topMargin, { color: '#0B5F72' }, styles.title, styles.fieldsheader]}>
        Complete address of the premises where the Insecticides shall be stored/stocked/issued for
        use in case of Commercial Pest Control Operations (Non - Fumigation)
        <Text style={styles.astrick}>*</Text>
      </Text>

      <OLMSAddressField
        control={control}
        namePrefix={'premisesAddress'}
        title=""
        errors={errors.premisesAddress}
      />

      <OlmsPdfuploading
        label="Upload document"
        control={control}
        name="nonFumigationPremisesDoc"
        application={pesticidesData}
        title="Upload related documents"
        subTitle="Upload the Copy of the store room plan & root map of the unit premises permits."
        description="supported formats: .pdf"
        errorMessage={errors?.nonFumigationPremisesDoc?.message}
      />
      <View style={styles.chemist}>
        <Text style={styles.title}>
          Operator Training details <Text style={styles.astrick}>*</Text>
        </Text>
      </View>
      <View style={styles.chemistBox}>
        {fields.map((field, index) => (
          <View key={field.id}>
            <Text style={styles.title}>Operators {index + 1}</Text>
            <OLMSInputField
              label="Name of the operator"
              control={control}
              name={`nonFumigationoperatorTraningDetails.${index}.nameOfOperator`}
              errorMessage={
                errors?.nonFumigationoperatorTraningDetails?.[index]?.nameOfOperator?.message
              }
            />

            <OLMSInputField
              label="Name of the training/course"
              control={control}
              name={`nonFumigationoperatorTraningDetails.${index}.nameOfTrainig`}
              errorMessage={
                errors?.nonFumigationoperatorTraningDetails?.[index]?.nameOfTrainig?.message
              }
            />

            <OLMSInputField
              label="Duration of the training Course"
              control={control}
              name={`nonFumigationoperatorTraningDetails.${index}.durationOfTraining`}
              errorMessage={
                errors?.nonFumigationoperatorTraningDetails?.[index]?.durationOfTraining?.message
              }
            />

            <OLMSInputField
              label="Certificate awarded date"
              control={control}
              name={`nonFumigationoperatorTraningDetails.${index}.certificateAwardedDate`}
              errorMessage={
                errors?.nonFumigationoperatorTraningDetails?.[index]?.certificateAwardedDate
                  ?.message
              }
            />

            <OlmsFileUploader
              imageSource={upload}
              title="Upload applicant photo"
              subTitle="Passport size photo is preferable"
              description="Supported formats: .jpeg, .jpg, .png"
              control={control}
              name={`nonFumigationoperatorTraningDetails.${index}.operatorPhoto`}
              errorMessage={
                errors?.nonFumigationoperatorTraningDetails?.[index]?.operatorPhoto?.message
              }
              label="photo"
              id={pesticidesData?.id || ''}
              onRemove={(url) => handleImageDelete(url, 'photo')}
            />
            <View style={styles.cardContent}>
              <OLMSFileUploadItem
                control={control}
                text="Upload Training Certificate for a minimum 15 days from Central Food Technological Research Institute (CFTRI, Mysore) / Indian Grain Storage Management & Research Institute (IGMRI, Hapur) / National Plant Protection Training Institute (NIPHM, Hyderabad)"
                name={`nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.trainingCertificate`}
                label="trainingCertificate"
                handleSelectFile={(upload) =>
                  handleDocumentUpload(`trainingCertificate`, upload, index)
                }
                handleRemoveFile={(name) => handleRemove(`trainingCertificate`, name, index)}
                errorMessage={
                  errors?.nonFumigationoperatorTraningDetails?.[index]?.operatorTrainingDetailsDocs
                    ?.trainingCertificate?.message
                }
              />
              <OLMSFileUploadItem
                control={control}
                text="Upload the Biodata and Qualification Certificate of the Pest Control Operator"
                name={`nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.bioDataCertificate`}
                label="bioDataCertificate"
                handleSelectFile={(upload) =>
                  handleDocumentUpload(`bioDataCertificate`, upload, index)
                }
                handleRemoveFile={(name) => handleRemove(`bioDataCertificate`, name, index)}
                errorMessage={
                  errors?.nonFumigationoperatorTraningDetails?.[index]?.operatorTrainingDetailsDocs
                    ?.bioDataCertificate?.message
                }
              />

              <OLMSFileUploadItem
                control={control}
                text="Upload Authorization / Appointment Letter of the Pest Control Operator if engaged for the purpose"
                name={`nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.appointmentLetter`}
                label="appointmentLetter"
                handleSelectFile={(upload) =>
                  handleDocumentUpload(`appointmentLetter`, upload, index)
                }
                handleRemoveFile={(name) => handleRemove(`appointmentLetter`, name, index)}
                errorMessage={
                  errors.nonFumigationoperatorTraningDetails?.[index]?.operatorTrainingDetailsDocs
                    ?.appointmentLetter?.message
                }
              />

              <OLMSFileUploadItem
                control={control}
                text="Upload the Copy of Affidavit of the Pest Control Operator on NJS on worth of Rs.20/-"
                name={`nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.affidavitOperatorDoc`}
                label="affidavitOperatorDoc"
                handleSelectFile={(upload) =>
                  handleDocumentUpload(`affidavitOperatorDoc`, upload, index)
                }
                handleRemoveFile={(name) => handleRemove(`affidavitOperatorDoc`, name, index)}
                errorMessage={
                  errors.nonFumigationoperatorTraningDetails?.[index]?.operatorTrainingDetailsDocs
                    ?.affidavitOperatorDoc?.message
                }
              />
            </View>

            {index > 0 && (
              <View style={styles.removeButton}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this responsible person ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
        ))}
        <View style={styles.addButtonContainer}>
          <OLMSButton
            title="+ Add New"
            onPress={addOperator}
            buttonSizeStyle={styles.nextButtonSize}
            disabled={!isLastOperatorComplete()}
            buttonStyle={styles.buttonText}
          />
        </View>
      </View>

      <View style={styles.textContainer}>
        <View style={styles.previousbuttonContainer}>
          <OLMSButton
            title="Prev"
            onPress={prevStep}
            leftIcon="chevron-back"
            isPrev={true}
            buttonSizeStyle={styles.nextButtonSize}
            buttonStyle={styles.buttonText}
            linearColors={['#fff', '#fff']}
          />
        </View>
        <View style={styles.buttonContainer}>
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
    marginTop: 20,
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
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },

  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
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
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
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

export default StepTwoScreen;
