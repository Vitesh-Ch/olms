import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { z } from 'zod';
import Icon from 'react-native-vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSButton from '../../../shared/components/OLMSButton';
import { dateValidation, Equip, nameValidation } from '../../../../shared/validation/validation-schema';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { usePesticides } from '../../../composable/pesticides';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { PesticidesFumigationApplication } from '../../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PcoAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { PesticideCategory } from '../../../../shared/utilities/enum/pesticideCategory';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import { InclusionOrDeletionOfInsecticidesOrPesticidesDocs } from '../../../../shared/interfaces/pesticides/amendment/pco/pcoAllAmendment.interface';
import { OperatorTrainingDetails, OperatorTrainingDetailsDocs } from '../../../../shared/interfaces/pesticides/Fumigation/OperatorTrainingDetails';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OlmsPdfuploading from '../../../shared/components/OLMSPdfUploading';
import OLMSFButton from '../../../shared/components/OLMSFButton';

interface Step {
  application: PesticidesFumigationApplication;
  nextStep: (data: Partial<PcoAmendmentType>) => void;
  prevStep: () => void;
}

const OperatorInsertion: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const inclusionOfOperator = application?.amendmentData?.inclusionOfOperator;
  const PesticideData = application?.formData?.insecticideDetails;

  const defaultValues: Partial<PcoAmendmentType> = {
    inclusionOfOperator: {
      proposedOperator: inclusionOfOperator?.proposedOperator || [
        {
          nameOfInsecticide: '',
          nameOfOperator:'',
          nameOfTrainig: '',
          durationOfTraining: '',
          certificateAwardedDate: null,
          designation: '',
          qualification: '',
          copyOfAcademicCertificate:{} as Document,
          requiredDocs: {
            fumigationRegistrationCertificate: [] as Document[],
            copyOfRecognitionCertificate: [] as Document[],
          },

        },
      ] as OperatorTrainingDetails[],
    },
  };

  const Validation = z.object({
    inclusionOfOperator: z.object({
      proposedOperator: z.array(
        z.object({
          certificateAwardedDate: dateValidation('Date of Issue is required'),
          nameOfOperator: nameValidation('Operator Name is required'),
          nameOfInsecticide: nameValidation('Insecticide Name is required'),
          nameOfTrainig: nameValidation('Name of Training is required'),
          designation: nameValidation('Designation is required'),
          durationOfTraining: nameValidation('Duration of Training is required'),
          qualification: nameValidation('Qualification is required'),
          copyOfAcademicCertificate: z
            .custom<z.infer<typeof DocumentSchemaMobile>>()
            .refine((value) => value?.name && value.name.trim().length > 0, {
              message: 'Copy of Academic Certificate is required',
            }),
          requiredDocs: z.object({
            fumigationRegistrationCertificate: z
              .array(DocumentSchemaMobile)
              .nonempty('Fumigation Registration Certificate is required'),
            copyOfRecognitionCertificate: z
              .array(DocumentSchemaMobile)
              .nonempty('Copy of Recognition Certificate is required'),
          }),
        }),
      ),
    }),
  });
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    watch,
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(Validation),
    mode: 'all',
    //
    defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [PesticideData, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'inclusionOfOperator.proposedOperator',
  });

  const handleDocumentUpload = async (
    field: keyof OperatorTrainingDetailsDocs,
    file: Upload,
    index: number,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs =
          watch(`inclusionOfOperator.proposedOperator.${index}.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfOperator.proposedOperator.${index}.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof OperatorTrainingDetailsDocs,
    fileName: string,
    index: number,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`inclusionOfOperator.proposedOperator.${index}.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.inclusionOfOperator?.proposedOperator?.[index]?.requiredDocs,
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
        `inclusionOfOperator.proposedOperator.${index}.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const submit = (data: Partial<PcoAmendmentType>) => {
    console.log('Validated Data for Amendment step of FirmNameChange:', data);
    nextStep(data);
  };
  const handlePrevious = () => {
    prevStep();
  };

  const handleValidations = (errors: unknown) => {
    console.log('validation errors', errors);
  };

  return (
    <View>
      <View style={style.chemist}>
        <Text style={style.title}>Pesticide Details</Text>
        <Text style={style.astrick}>*</Text>
      </View>

      <View>
        <View style={style.chemistBox}>
          {fields.map((field, index) => {
      
            return (
              <View
                key={field.id}
                style={[style.chemistCard, index > 0 && style.sectionWithRemove]}>
                {index > 0 && (
                  <TouchableOpacity style={style.removeButton} onPress={() => remove(index)}>
                    <Icon
                      name="trash"
                      size={18}
                      color={theme.colors.olms_error_red}
                      style={{ top: 20, right: 15, color: '#f76060' }}
                    />
                  </TouchableOpacity>
                )}
                <Text style={style.qDescription}>Operator {index + 1}</Text>
                <OLMSSelectField
                  control={control}
                  label="Name of Insecticide"
                  data={[
                    ...(PesticideData?.insecticideMethylBromide
                      ? [
                          {
                            label: 'Methyl Bromide',
                            value: PesticideData.insecticideMethylBromide.nameOfInsecticide,
                          },
                        ]
                      : []),
                    ...(PesticideData?.insecticideAluminumPhosphine
                      ? [
                          {
                            label: 'Aluminum Phosphine',
                            value: PesticideData.insecticideAluminumPhosphine.nameOfInsecticide,
                          },
                        ]
                      : []),
                  ]}
                  name={`inclusionOfOperator.proposedOperator.${index}.nameOfInsecticide`}
                  errorMessage={
                    errors.inclusionOfOperator?.proposedOperator?.[index]?.nameOfInsecticide
                      ?.message
                  }
                  onSelect={(selectedValue) => {
                    setValue(
                      `inclusionOfOperator.proposedOperator.${index}.nameOfInsecticide`,
                      selectedValue,
                    );
                  }}
                />
                <OLMSInputField
                  name={`inclusionOfOperator.proposedOperator.${index}.designation`}
                  control={control}
                  label="Designation"
                  errorMessage={
                    errors.inclusionOfOperator?.proposedOperator?.[index]?.designation?.message
                  }
                />
                <OLMSInputField
                  name={`inclusionOfOperator.proposedOperator.${index}.qualification`}
                  control={control}
                  label="Qualification"
                  errorMessage={
                    errors.inclusionOfOperator?.proposedOperator?.[index]?.qualification?.message
                  }
                />
                <OLMSInputField
                  name={`inclusionOfOperator.proposedOperator.${index}.nameOfTrainig`}
                  control={control}
                  label="Name Of Training / Course"
                  errorMessage={
                    errors.inclusionOfOperator?.proposedOperator?.[index]?.nameOfTrainig?.message
                  }
                />
                <OLMSInputField
                  name={`inclusionOfOperator.proposedOperator.${index}.durationOfTraining`}
                  control={control}
                  label="Duration of Training"
                  errorMessage={
                    errors.inclusionOfOperator?.proposedOperator?.[index]?.durationOfTraining
                      ?.message
                  }
                />
                <OLMSDatePicker
                  control={control}
                  name={`inclusionOfOperator.proposedOperator.${index}.certificateAwardedDate`}
                  label="Certificate Awarded Date"
                  errorMessage={
                    errors.inclusionOfOperator?.proposedOperator?.[index]?.certificateAwardedDate
                      ?.message
                  }
                />

                <OlmsPdfuploading
                  control={control}
                  title='Copy of Academic Certificate'
                  description='Supported formats: .pdf'
                  name={`inclusionOfOperator.proposedOperator.${index}.copyOfAcademicCertificate`}
                  label="copyOfAcademicCertificate"
                  errorMessage={
                    errors.inclusionOfOperator?.proposedOperator?.[index]?.copyOfAcademicCertificate
                      ?.message
                  }
                  application={application}
                />

                <OLMSFileUploadItem
                  control={control}
                  name={`inclusionOfOperator.proposedOperator.${index}.requiredDocs.fumigationRegistrationCertificate`}
                  label="fumigationRegistrationCertificate"
                  text="Upload the copy of certificate of approval & registration of fumigation agency by PPA to GOI"
                  handleSelectFile={(upload) =>
                    handleDocumentUpload(
                      'fumigationRegistrationCertificate' as keyof OperatorTrainingDetailsDocs,
                      upload,
                      index,
                    )
                  }
                  handleRemoveFile={(name) =>
                    handleRemove(
                      'fumigationRegistrationCertificate' as keyof OperatorTrainingDetailsDocs,
                      name,
                      index,
                    )
                  }
                  errorMessage={
                    errors?.updateOfPesticideValidity?.requiredDocs?.copyOfPrincipal?.message
                  }
                />

                <OLMSFileUploadItem
                  control={control}
                   name={`inclusionOfOperator.proposedOperator.${index}.requiredDocs.copyOfRecognitionCertificate`}
                  label="copyOfRecognitionCertificate"
                  text="Upload the copy of certificate of recognition & Accreditation of Fumigation Operator(s) along with verification & accreditation card by PPA to GOI"
                  handleSelectFile={(upload) =>
                    handleDocumentUpload(
                      'copyOfRecognitionCertificate' as keyof OperatorTrainingDetailsDocs,
                      upload,
                      index
                    )
                  }
                  handleRemoveFile={(name) =>
                    handleRemove(
                      'copyOfRecognitionCertificate' as keyof OperatorTrainingDetailsDocs,
                      name,
                      index
                    )
                  }
                  errorMessage={
                    errors?.updateOfPesticideValidity?.requiredDocs?.pcOperations?.message
                  }
                />

                <View style={style.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Pesticides"
                    onPress={() =>
                      append({
                        nameOfInsecticide: '',
                        nameOfTrainig: '',
                        durationOfTraining: '',
                        designation: '',
                        certificateAwardedDate: '',
                        nameOfOperator: '',
                        qualification: '',
                        requiredDocs: {
                            fumigationRegistrationCertificate: [],
                            copyOfRecognitionCertificate: []
                        }
                      })
                    }
                    buttonSizeStyle={style.addButton}
                    buttonStyle={style.previewButton}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>




      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={style.prevButtonSize}
          buttonStyle={style.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSFButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit,handleValidations)}
          isValid={isValid}
          disabled={false}
          buttonSizeStyle={style.nextButtonSize}
          buttonStyle={style.nextButtonText}
        />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 2,
    marginBottom: 15,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  boxContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 5,
    padding: 14,
    marginBottom: 20,
    backgroundColor: theme.colors.olms_primary_white,
  },
  nextButtonSize: {
    width: 100,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 'auto' : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 0 : 100,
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
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSubHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 15,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 150,
    marginTop: 10,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addressOutline: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginTop: 10,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    marginLeft: 5,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    opacity: 1,
  },
  insideAddress: {
    paddingLeft: 10,
    paddingRight: 10,
    paddingBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  qualificationSection: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  radioLabel: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 10,
    marginBottom: 5,
  },
  uploadLabel: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 15,
    marginBottom: 5,
    fontWeight: '500',
  },
  chemistBox: {
    backgroundColor: theme.colors.olms_primary_white,
   
    borderRadius: 10,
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
  sectionWithRemove: {
    paddingTop: 25,
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  cardContent: {
    marginTop: 15,
  },
  qDescription: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginTop: 10,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 45,
    paddingVertical: 10,
    width: 'auto',
  },
  selectedRadio: {
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_off_white,
  },
  unselectedRadio: {
    borderColor: theme.colors.olms_primary_black,
    backgroundColor: theme.colors.olms_primary_white,
  },
  selectedRadioCircle: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioCircle: {
    borderColor: theme.colors.olms_primary_black,
  },
  selectedRadioText: {
    color: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
  radioCircle: {
    width: 15,
    height: 15,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  radioText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  uploadTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  chemist: {
    display: 'flex',
    flexDirection: 'row',
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  description: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    marginVertical: 6,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
  },
});

export default OperatorInsertion;
