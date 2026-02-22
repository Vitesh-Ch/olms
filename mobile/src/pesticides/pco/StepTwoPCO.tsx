/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { date, z } from 'zod';
import { Messages } from '../../../shared/utilities/messages';
import {
  addressValidation,
  dateValidation,
  nameValidation,
} from '../../../shared/validation/validation-schema';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { theme } from '../../theme/core';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { LicenseType } from '../../home/ChecklistModal';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import { PesticidesFumigationFormData } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { PesticidesFumigationApplication } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { FirmType } from '../../../shared/utilities/enum/firmType';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../shared/utilities/confirm-delete';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import {
  OperatorTrainingDetails,
  OperatorTrainingDetailsDocs,
} from '../../../shared/interfaces/pesticides/Fumigation/OperatorTrainingDetails';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';

interface Step {
  nextStep: (data: Partial<PesticidesFumigationFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticidesFumigationApplication;
}

const PCOStepTwo: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const fumigationFirmDetailsData = pesticidesData?.formData?.fumigationFirmDetails ?? {};
  const premisesAddressData = pesticidesData?.formData?.premisesAddress ?? {};
  const premisesDocData = pesticidesData?.formData?.premisesDoc ?? ({} as Document);
  const operatorTraningDetailsData =
    pesticidesData?.formData?.operatorTrainingDetails ??
    ([
      {
        nameOfOperator: '',
        nameOfTrainig: '',
        durationOfTraining: '',
        certificateAwardedDate: undefined,
        designation: '',
        qualification: '',
        copyOfAcademicCertificate: {} as unknown as Document,
        requiredDocs: {
          fumigationRegistrationCertificate: [] as Document[],
          copyOfRecognitionCertificate: [] as Document[],
        },
      },
    ] as OperatorTrainingDetails[]);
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
  const fumigationFirmDetailsSchema = z.object({
    firmName: nameValidation('Firm name'),
    firmStatus: z.nativeEnum(FirmType, {
      required_error: 'Firm status is required',
    }),
  });

  const requiredDocsSchema = z.object({
    fumigationRegistrationCertificate: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one fumigation registration certificate is required'),
    copyOfRecognitionCertificate: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one recognition certificate is required'),
  });

  const operatorTraningDetailsSchema = z.object({
    nameOfOperator: nameValidation('Name of Operator'),
    nameOfTrainig: nameValidation('Name of Training'),
    durationOfTraining: nameValidation('Duration of Training'),
    certificateAwardedDate: dateValidation('Certificate awarded date'),
    designation: nameValidation('Designation'),
    qualification: nameValidation('Qualification'),
    copyOfAcademicCertificate: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Copy of academic/qualification certificate docuemnt is required',
      }),
    requiredDocs: requiredDocsSchema,
  });

  const stepTwoValidation = z.object({
    fumigationFirmDetails: fumigationFirmDetailsSchema,
    premisesAddress: addressValidation(false ,true, false, true, false, true),
    premisesDoc: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Copy of the store room plan & root map of the unit premises docuemnt is required',
      }),
    operatorTraningDetails: z.array(operatorTraningDetailsSchema),
  });

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    watch,
    formState: { errors },
    clearErrors,
  } = useForm({
    resolver: zodResolver(stepTwoValidation),
    mode: 'all',
    defaultValues: {
      fumigationFirmDetails: {
        firmName: fumigationFirmDetailsData.firmName || '',
        firmStatus: fumigationFirmDetailsData.firmStatus || undefined,
      },
      premisesAddress: {
        doorNo: premisesAddressData.doorNo || '',
        location: premisesAddressData.location || '',
        district: premisesAddressData.district || '',
        subDivision: premisesAddressData.subDivision || '',
        mmc: premisesAddressData.mmc || '',
        vtc: premisesAddressData.vtc || '',
        pinCode: premisesAddressData.pinCode || '',
        coordinates: premisesAddressData.coordinates || '',
      },
      premisesDoc: premisesDocData || ({} as Document),
      operatorTraningDetails:
        operatorTraningDetailsData.length > 0
          ? operatorTraningDetailsData
          : [
            {
              nameOfOperator: '',
              nameOfTrainig: '',
              durationOfTraining: '',
              certificateAwardedDate: undefined,
              designation: '',
              qualification: '',
              copyOfAcademicCertificate: {} as Document,
              requiredDocs: {
                fumigationRegistrationCertificate: [] as Document[],
                copyOfRecognitionCertificate: [] as Document[],
              },
            },
          ],
    },
  });

  useEffect(() => {
    const defaultValues = {
      fumigationFirmDetails: fumigationFirmDetailsData,
      premisesAddress: premisesAddressData,
      premisesDoc: premisesDocData,
      operatorTraningDetails: operatorTraningDetailsData,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [
    fumigationFirmDetailsData,
    premisesAddressData,
    premisesDocData,
    operatorTraningDetailsData,
    reset,
    control._defaultValues,
  ]);

  const handleStepTwo = (data: Partial<PesticidesFumigationFormData>) => {
    const updatedData: Partial<PesticidesFumigationFormData> = {
      ...data,
      operatorTrainingDetails: getValues('operatorTraningDetails'),
    };

    nextStep(updatedData);
  };

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors));
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'operatorTraningDetails',
  });

  const handleDocumentUpload = async (
    field: keyof OperatorTrainingDetailsDocs,
    file: Upload,
    index?: number,
  ) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData?.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url,label }) => ({ name, id, url, label }));
        const key = `operatorTraningDetails.${index}.requiredDocs.${field}` as const;

        const existingDocs = control._getWatch(key) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) => index === self.findIndex((d) => d.id === doc.id),
        );

        setValue(`operatorTraningDetails.${index}.requiredDocs.${field}` as any, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof OperatorTrainingDetailsDocs,
    fileName: string,
    index?: number,
  ) => {
    try {
      showLoading();
      const key = `operatorTraningDetails.${index}.requiredDocs.${field}` as const;
      const docs = control._getWatch(key) || [];
      const docToRemove = docs.find((doc: Document) => doc.name === fileName);

      const updatedFormData: PesticidesFumigationApplication = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          requiredDocsForPesticidesFumigation: {
            ...pesticidesData.formData.requiredDocsForPesticidesFumigation,
            [field]: docs.reduce((acc: Document[], doc: Document) => {
              if (doc.name === fileName) {
                return acc;
              } else {
                return [...acc, doc];
              }
            }, []),
          },
        },
      };
      if (docToRemove && pesticidesData.id)
        await deleteUploadFile(docToRemove.url, pesticidesData.id, updatedFormData);

      setValue(
        `operatorTraningDetails.${index}.requiredDocs.${field}` as any,
        docs.filter((doc: Document) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const firmTypeData = [
    { label: 'Proprietor', value: FirmType.PROPRIETORSHIP },
    { label: 'Partnership', value: FirmType.PARTNERSHIP },
    { label: 'Limited company', value: FirmType.LIMITED_COMPANY },
    {
      label: 'Registered society/Co-operative/Federation',
      value: FirmType.REGISTERED_SOCIETY_CO_OPERATIVE_FEDERATION,
    },
  ];

  const renderOperatorTrainingDetails = () => {
    return fields.map((field, index) => {
      const isLastField = index === fields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
          getValues(`operatorTraningDetails.${index}.nameOfTrainig`) &&
          getValues(`operatorTraningDetails.${index}.durationOfTraining`) &&
          getValues(`operatorTraningDetails.${index}.certificateAwardedDate`) &&
          getValues(`operatorTraningDetails.${index}.designation`) &&
          getValues(`operatorTraningDetails.${index}.qualification`) &&
          getValues(`operatorTraningDetails.${index}.copyOfAcademicCertificate`)?.name &&
          getValues(
            `operatorTraningDetails.${index}.requiredDocs.fumigationRegistrationCertificate`,
          )?.length > 0 &&
          getValues(`operatorTraningDetails.${index}.requiredDocs.copyOfRecognitionCertificate`)
            ?.length > 0
        )
        : true;
      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Operator {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this operator details ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <View style={styles.chemistCard}>
            <OLMSInputField
              label="Name of the Operator"
              control={control}
              name={`operatorTraningDetails.${index}.nameOfOperator`}
              errorMessage={errors.operatorTraningDetails?.[index]?.nameOfOperator?.message}
            />
            <OLMSInputField
              label="Name of the training/course"
              control={control}
              name={`operatorTraningDetails.${index}.nameOfTrainig`}
              errorMessage={errors.operatorTraningDetails?.[index]?.nameOfTrainig?.message}
            />
            <OLMSInputField
              label="Duration of the training/course"
              control={control}
              name={`operatorTraningDetails.${index}.durationOfTraining`}
              errorMessage={errors.operatorTraningDetails?.[index]?.durationOfTraining?.message}
            />
            <OLMSDatePicker
              label="Certificate awarded date"
              name={`operatorTraningDetails.${index}.certificateAwardedDate`}
              control={control}
              errorMessage={errors.operatorTraningDetails?.[index]?.certificateAwardedDate?.message}
              allowFutureDates={false}
            />
            <OLMSInputField
              label="Designation"
              control={control}
              name={`operatorTraningDetails.${index}.designation`}
              errorMessage={errors.operatorTraningDetails?.[index]?.designation?.message}
            />
            <OLMSInputField
              label="Qualification"
              control={control}
              name={`operatorTraningDetails.${index}.qualification`}
              errorMessage={errors.operatorTraningDetails?.[index]?.qualification?.message}
            />

            <OlmsPdfuploading
              title="Upload the Copy of Academic / Qualification Certificates of Fumigation Operator(s) - B.Sc., (Ag.) or B.Sc. Degree with Chemistry as a subject"
              description="Supported formats: .pdf"
              control={control}
              name={`operatorTraningDetails.${index}.copyOfAcademicCertificate`}
              errorMessage={
                errors.operatorTraningDetails?.[index]?.copyOfAcademicCertificate?.message
              }
              label="chemistQualified"
              application={pesticidesData}
            />
            <OLMSFileUploadItem
              control={control}
              name={`operatorTraningDetails.${index}.requiredDocs.fumigationRegistrationCertificate`}
              text="Upload the copy of certificate of approval & registration of fumigation agency by PPA to GOI"
              label="fumigationRegistrationCertificate"
              handleSelectFile={(upload) =>
                handleDocumentUpload('fumigationRegistrationCertificate', upload, index)
              }
              handleRemoveFile={(name) =>
                handleRemove('fumigationRegistrationCertificate', name, index)
              }
              errorMessage={
                errors.operatorTraningDetails?.[index]?.requiredDocs
                  ?.fumigationRegistrationCertificate?.message
              }
            />

            <OLMSFileUploadItem
              control={control}
              name={`operatorTraningDetails.${index}.requiredDocs.copyOfRecognitionCertificate`}
              text="Upload the copy of certificate of recognition & Accreditation of Fumigation Operator(s) along with verification & accreditation card by PPA to GOI"
              label="copyOfRecognitionCertificate"
              handleSelectFile={(upload) =>
                handleDocumentUpload('copyOfRecognitionCertificate', upload, index)
              }
              handleRemoveFile={(name) => handleRemove('copyOfRecognitionCertificate', name, index)}
              errorMessage={
                errors.operatorTraningDetails?.[index]?.requiredDocs?.copyOfRecognitionCertificate
                  ?.message
              }
            />
          </View>
          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add New"
                onPress={() =>
                  append({
                    nameOfOperator: '',
                    nameOfTrainig: '',
                    durationOfTraining: '',
                    certificateAwardedDate: undefined,
                    designation: '',
                    qualification: '',
                    copyOfAcademicCertificate: {} as Document,
                    requiredDocs: {
                      fumigationRegistrationCertificate: [] as Document[],
                      copyOfRecognitionCertificate: [] as Document[],
                    },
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
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>{Messages.DisplayMessages.firm_details}</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      <View style={styles.topMargin}>
        <OLMSInputField
          label={Messages.DisplayMessages.firm_name}
          control={control}
          name="fumigationFirmDetails.firmName"
          errorMessage={errors?.fumigationFirmDetails?.firmName?.message}
        />
        <OLMSSelectField
          label={Messages.DisplayMessages.firm_status}
          data={firmTypeData}
          control={control}
          name="fumigationFirmDetails.firmStatus"
          errorMessage={errors?.fumigationFirmDetails?.firmStatus?.message}
        />
      </View>
      <View style={{ marginTop: 20, marginBottom: 20 }}>
        <OLMSAddressField
          control={control}
          namePrefix={'premisesAddress'}
          title={Messages.DisplayMessages.premises_address}
          errors={errors.premisesAddress}
        />
        <OlmsPdfuploading
          title="Upload related documents"
          description="Supported formats: .pdf"
          control={control}
          name="premisesDoc"
          errorMessage={errors.premisesDoc?.message}
          label="premisesDoc"
          application={pesticidesData}
        />
      </View>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>
            {Messages.DisplayMessages.operator_training_details}
          </Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      {renderOperatorTrainingDetails()}

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepTwoPrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepTwo, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default PCOStepTwo;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  insideAddress: {
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_3,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginHorizontal: 0,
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
    fontWeight: 'bold',
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    marginVertical: 10,
    padding: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  closeIcon: {
    flexDirection: 'row-reverse',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButton: {
    width: 170,
  },
});
