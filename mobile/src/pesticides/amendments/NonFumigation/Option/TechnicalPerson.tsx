import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { z } from 'zod';
import Icon from 'react-native-vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { NonFumigationApplication } from '../../../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import {
  ChangeOfTechnicalPerson,
  NonFumigationAmendmentType,
  RequiredDocsForChangeOfTechnicalPerson,
} from '../../../../../shared/interfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { usePesticides } from '../../../../composable/pesticides';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import {
  nameValidation,
  singleFileValidationSchema,
} from '../../../../../shared/validation/validation-schema';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import { OperatorNonFumigationDocs } from '../../../../../shared/interfaces/pesticides/commericalNonFumigation/operatorDetailsNonFumigation.interface';
import { theme } from '../../../../theme/core';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Messages } from '../../../../../shared/utilities/messages';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import upload from '../../../../shared/assets/upload.png';
import { TechnicalPersonDocs } from '../../../../../shared/utilities/document-preview/fertilizers';

interface Step {
  application: NonFumigationApplication;
  nextStep: (data: Partial<NonFumigationAmendmentType>) => void;
  prevStep: () => void;
}

const TechnicalPerson: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const changeOfTechnicalPerson =
    application?.amendmentData?.changeOfTechnicalPerson || ({} as ChangeOfTechnicalPerson);
  const TechnicalPerson = application?.formData?.nonFumigationoperatorTraningDetails || [];

  const defaultValues: Partial<NonFumigationAmendmentType> = {
    changeOfTechnicalPerson: {
      operatorDetails:
        changeOfTechnicalPerson?.operatorDetails &&
        changeOfTechnicalPerson?.operatorDetails.length > 0
          ? changeOfTechnicalPerson?.operatorDetails
          : [
              {
                nameOfOperator: '',
                nameOfTrainig: '',
                durationOfTraining: '',
                certificateAwardedDate: '',
                proposedOperatorDetails: {
                  nameOfOperator: '',
                  nameOfTrainig: '',
                  durationOfTraining: '',
                  certificateAwardedDate: '',
                  operatorPhoto: {} as Document,
                  operatorTrainingDetailsDocs: {
                    trainingCertificate: [] as Document[],
                    bioDataCertificate: [] as Document[],
                    appointmentLetter: [] as Document[],
                    affidavitOperatorDoc: [] as Document[],
                  },
                },
              },
            ],
      requiredDocs: {
        underTakingTechnicalPerson:
          changeOfTechnicalPerson?.requiredDocs?.underTakingTechnicalPerson || [],
        responsiblePerson: changeOfTechnicalPerson?.requiredDocs?.responsiblePerson || [],
        inspectionReport: changeOfTechnicalPerson?.requiredDocs?.inspectionReport || [],
        copyOfLicense: changeOfTechnicalPerson?.requiredDocs?.copyOfLicense || [],
      },
    },
  };

  const TechnicalPersonSchema = z.object({
    changeOfTechnicalPerson: z.object({
      operatorDetails: z.array(
        z.object({
          proposedOperatorDetails: z.object({
            nameOfOperator: nameValidation('Name of operator is required'),
            nameOfTrainig: nameValidation('Name of training is required'),
            durationOfTraining: nameValidation('Duration of training is required'),
            certificateAwardedDate: nameValidation('Certificate awarded date is required'),
            operatorPhoto: singleFileValidationSchema(true, 'Operator photo is required'),
            operatorTrainingDetailsDocs: z.object({
              trainingCertificate: z
                .array(DocumentSchemaMobile)
                .nonempty('Training certificate is required'),
              bioDataCertificate: z.array(DocumentSchemaMobile).nonempty('Biodata is required'),
              appointmentLetter: z
                .array(DocumentSchemaMobile)
                .nonempty('Appointment letter is required'),
              affidavitOperatorDoc: z.array(DocumentSchemaMobile).nonempty('Affidavit is required'),
            }),
          }),
        }),
      ),
      requiredDocs: z.object({
        underTakingTechnicalPerson: z
          .array(DocumentSchemaMobile)
          .nonempty('Undertaking is required'),
        responsiblePerson: z.array(DocumentSchemaMobile).nonempty('Responsible person is required'),
        inspectionReport: z.array(DocumentSchemaMobile).nonempty('Inspection report is required'),
        copyOfLicense: z.array(DocumentSchemaMobile).nonempty('Copy of license is required'),
      }),
    }),
  });
  // const [hasSingleChemist, setHasSingleChemist] = useState(false);
  // useEffect(() => {
  //   // Check if there's only one storage address
  //   if (
  //     TechnicalPerson &&
  //     ((Array.isArray(TechnicalPerson) && TechnicalPerson.length === 1) ||
  //       (!Array.isArray(TechnicalPerson) && TechnicalPerson))
  //   ) {
  //     setHasSingleChemist(true);
  //   } else {
  //     setHasSingleChemist(false);
  //   }
  // }, [TechnicalPerson]);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    watch,
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(TechnicalPersonSchema),
    mode: 'onChange',
    //
    defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [TechnicalPerson, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'changeOfTechnicalPerson.operatorDetails',
  });
  const formatDate = (date: string | number | Date): string => {
    if (!date) return '-';
    try {
      const validDate = new Date(date);
      if (isNaN(validDate.getTime())) return '-';
      
      const day = String(validDate.getDate()).padStart(2, '0');
      const month = String(validDate.getMonth() + 1).padStart(2, '0');
      const year = validDate.getFullYear();
  
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Date formatting error:', error);
      return '-';
    }
  };
  const handleDocumentUpload = async (
    field: keyof OperatorNonFumigationDocs,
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
          watch(
            `changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.${field}`,
          ) || [];
        const updatedDocs = [
          ...(Array.isArray(existingDocs) ? existingDocs : []),
          ...(Array.isArray(newDocs) ? newDocs : []),
        ].filter(
          (doc, idx, self) => idx === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(
          `changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.${field}`,
          updatedDocs,
          {
            shouldValidate: true,
          },
        );
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof OperatorNonFumigationDocs,
    fileName: string,
    index: number,
  ) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs =
        watch(
          `changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.${field}`,
        ) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeOfTechnicalPerson?.operatorDetails?.[index]
              ?.proposedOperatorDetails?.operatorTrainingDetailsDocs,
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
        `changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleImageDelete = (url: string, label: string) => {
    if (!url || !application?.id) return;
    showLoading();
    try {
      const id = application?.id;
      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application.amendmentData,
          changeOfTechnicalPerson: {
            ...application?.amendmentData?.changeOfTechnicalPerson,
            [label]: {} as Document,
          },
        },
      };
      deleteUploadFile(url, id, updatedApplication);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handleUpload = async (
    field: keyof RequiredDocsForChangeOfTechnicalPerson,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));

        const existingDocs = watch(`changeOfTechnicalPerson.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`changeOfTechnicalPerson.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        console.log('uploaded doc: ', field);
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const Remove = async (field: keyof RequiredDocsForChangeOfTechnicalPerson, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`changeOfTechnicalPerson.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedfertilizersApplication: any = {
        ...application,
        amendmentData: {
          ...application.amendmentData,
          changeOfTechnicalPerson: {
            requiredDocs: {
              ...application?.amendmentData?.changeOfTechnicalPerson?.requiredDocs,
              [field]: docs.reduce((acc: Document[], doc) => {
                if (doc.name === fileName) {
                  return acc;
                } else {
                  return [...acc, doc];
                }
              }, [] as Document[]),
            },
          },
        },
      };
      if (docToRemove && application.id)
        await deleteUploadFile(docToRemove.url, application.id, updatedfertilizersApplication);

      setValue(
        `changeOfTechnicalPerson.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };
  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors));
  };
  const submitInclusionChemistChange = (data: Partial<NonFumigationAmendmentType>) => {
    console.log('Validated Data for Amendment step of FirmNameChange:', data);
    nextStep(data);
  };
  const handlePrevious = () => {
    prevStep();
  };

  return (
    <View>
      <View style={style.chemist}>
        {/* {hasSingleChemist ? (
          <View style={style.warningContainer}>
            <Text style={style.warningText}>
              This license has only one chemist and cannot be deleted
            </Text>
          </View>
        ) : ( */}
        <View>
          <View style={style.chemistBox}>
            {fields.map((field, index) => {
              const nameOfOperator = watch(
                `changeOfTechnicalPerson.operatorDetails.${index}.nameOfOperator`,
              ) || '';
              const nameOfTrainig = watch(
                `changeOfTechnicalPerson.operatorDetails.${index}.nameOfTrainig`,
              )|| '';
              const durationOfTraining = watch(
                `changeOfTechnicalPerson.operatorDetails.${index}.durationOfTraining`,
              )|| '';
              const certificateAwardedDate = watch(
                `changeOfTechnicalPerson.operatorDetails.${index}.certificateAwardedDate`,
              )|| '';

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
                  <Text style={style.qDescription}>Technical person {index + 1}</Text>
                  <OLMSSelectField
                    control={control}
                    label="Name of the Technical Person"
                    data={
                      Array.isArray(TechnicalPerson) && TechnicalPerson.length > 0
                        ? TechnicalPerson.map((Technical) => ({
                            label: Technical?.nameOfOperator || 'Unknown',
                            value: Technical?.nameOfOperator || 'Unknown',
                          }))
                        : []
                    }
                    name={`changeOfTechnicalPerson.operatorDetails.${index}.nameOfOperator`}
                    onSelect={(selectedValue) => {
                      if (!Array.isArray(TechnicalPerson)) return;

                      const selectedChemist = TechnicalPerson.find(
                        (c) => c?.nameOfOperator === selectedValue,
                      );

                      if (selectedChemist) {
                        setValue(
                          `changeOfTechnicalPerson.operatorDetails.${index}.nameOfOperator`,
                          selectedChemist.nameOfOperator || '',
                        );
                        setValue(
                          `changeOfTechnicalPerson.operatorDetails.${index}.nameOfTrainig`,
                          selectedChemist.nameOfTrainig || '',
                        );
                        setValue(
                          `changeOfTechnicalPerson.operatorDetails.${index}.durationOfTraining`,
                          selectedChemist.durationOfTraining || '',
                        );
                        setValue(
                          `changeOfTechnicalPerson.operatorDetails.${index}.certificateAwardedDate`,
                          selectedChemist.certificateAwardedDate || '',
                        );
                      }
                    }}
                  />

                  {/* Only show the rest if nameOfOperator has a value */}
                  {nameOfOperator && (
                    <>
                      <View>
                        <Text style={style.sectionTitle}>Name of the technical person : </Text>
                        <Text style={style.sectionData}>{nameOfOperator || '-'}</Text>
                        <Text style={style.sectionTitle}>Name of the training/course : </Text>
                        <Text style={style.sectionData}>{nameOfTrainig || '-'}</Text>
                        <Text style={style.sectionTitle}>Duration of the training/course :</Text>
                        <Text style={style.sectionData}>{durationOfTraining || '-'}</Text>
                        <Text style={style.sectionTitle}>Certificate awarded date:</Text>
                        <Text style={style.sectionData}>
                          {formatDate(certificateAwardedDate) || '-'}
                        </Text>
                      </View>

                      <View style={style.cardContent}>
                        <Text style={style.title}>Proposed Technical person</Text>
                        <OLMSInputField
                          label="Name of the operator"
                          control={control}
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.nameOfOperator`}
                          errorMessage={
                            errors?.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.nameOfOperator?.message
                          }
                        />

                        <OLMSInputField
                          label="Name of the training/course"
                          control={control}
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.nameOfTrainig`}
                          errorMessage={
                            errors?.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.nameOfTrainig?.message
                          }
                        />

                        <OLMSInputField
                          label="Duration of the training Course"
                          control={control}
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.durationOfTraining`}
                          errorMessage={
                            errors?.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.durationOfTraining?.message
                          }
                        />

                        <OLMSInputField
                          label="Certificate awarded date"
                          control={control}
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.certificateAwardedDate`}
                          errorMessage={
                            errors?.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.certificateAwardedDate?.message
                          }
                        />

                        <OlmsFileUploader
                          imageSource={upload}
                          title="Upload applicant photo"
                          subTitle="Passport size photo is preferable"
                          description="Supported formats: .jpeg, .jpg, .png"
                          control={control}
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorPhoto`}
                          errorMessage={
                            errors?.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.operatorPhoto?.message
                          }
                          label="photo"
                          id={application?.id || ''}
                          onRemove={(url) => handleImageDelete(url, 'photo')}
                        />
                        <OLMSFileUploadItem
                          control={control}
                          text="Upload Training Certificate for a minimum 15 days from Central Food Technological Research Institute (CFTRI, Mysore) / Indian Grain Storage Management & Research Institute (IGMRI, Hapur) / National Plant Protection Training Institute (NIPHM, Hyderabad)"
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.trainingCertificate`}
                          label="trainingCertificate"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload(`trainingCertificate`, upload, index)
                          }
                          handleRemoveFile={(name) =>
                            handleRemove(`trainingCertificate`, name, index)
                          }
                          errorMessage={
                            errors?.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.operatorTrainingDetailsDocs
                              ?.trainingCertificate?.message
                          }
                        />
                        <OLMSFileUploadItem
                          control={control}
                          text="Upload the Biodata and Qualification Certificate of the Pest Control Operator"
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.bioDataCertificate`}
                          label="bioDataCertificate"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload(`bioDataCertificate`, upload, index)
                          }
                          handleRemoveFile={(name) =>
                            handleRemove(`bioDataCertificate`, name, index)
                          }
                          errorMessage={
                            errors?.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.operatorTrainingDetailsDocs
                              ?.bioDataCertificate?.message
                          }
                        />

                        <OLMSFileUploadItem
                          control={control}
                          text="Upload Authorization / Appointment Letter of the Pest Control Operator if engaged for the purpose"
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.appointmentLetter`}
                          label="appointmentLetter"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload(`appointmentLetter`, upload, index)
                          }
                          handleRemoveFile={(name) =>
                            handleRemove(`appointmentLetter`, name, index)
                          }
                          errorMessage={
                            errors.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.operatorTrainingDetailsDocs
                              ?.appointmentLetter?.message
                          }
                        />

                        <OLMSFileUploadItem
                          control={control}
                          text="Upload the Copy of Affidavit of the Pest Control Operator on NJS on worth of Rs.20/-"
                          name={`changeOfTechnicalPerson.operatorDetails.${index}.proposedOperatorDetails.operatorTrainingDetailsDocs.affidavitOperatorDoc`}
                          label="affidavitOperatorDoc"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload(`affidavitOperatorDoc`, upload, index)
                          }
                          handleRemoveFile={(name) =>
                            handleRemove(`affidavitOperatorDoc`, name, index)
                          }
                          errorMessage={
                            errors.changeOfTechnicalPerson?.operatorDetails?.[index]
                              ?.proposedOperatorDetails?.operatorTrainingDetailsDocs
                              ?.affidavitOperatorDoc?.message
                          }
                        />
                      </View>
                    </>
                  )}

                  <View style={style.addButtonContainer}>
                    <OLMSButton
                      title="+ Add person"
                      onPress={() =>
                        append({
                          nameOfOperator: '',
                          nameOfTrainig: '',
                          durationOfTraining: '',
                          certificateAwardedDate: '',
                          proposedOperatorDetails: {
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
          <Text style={style.fieldsheader}>
            List of Required Documents
            <Text style={style.requiredIcon}>*</Text>
          </Text>

          {Object.entries(TechnicalPersonDocs).map(([key, text]) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={text}
                name={`changeOfTechnicalPerson.requiredDocs.${key as keyof RequiredDocsForChangeOfTechnicalPerson}`}
                label={key}
                handleSelectFile={(upload) =>
                  handleUpload(key as keyof RequiredDocsForChangeOfTechnicalPerson, upload)
                }
                handleRemoveFile={(name) =>
                  Remove(key as keyof RequiredDocsForChangeOfTechnicalPerson, name)
                }
                errorMessage={
                  errors?.changeOfTechnicalPerson?.requiredDocs?.[
                    key as keyof RequiredDocsForChangeOfTechnicalPerson
                  ]?.message
                }
              />
            </View>
          ))}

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
            <OLMSButton
              title={Messages.DisplayMessages.submit}
              onPress={handleSubmit(submitInclusionChemistChange, handleValidation)}
              disabled={false}
              buttonSizeStyle={style.nextButtonSize}
              buttonStyle={style.nextButtonText}
            />
          </View>
        </View>
        {/* )} */}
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
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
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
    padding: 10,
    borderRadius: 10,
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_primary_white,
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
  warningContainer: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 5,
    marginVertical: 130,
    borderLeftWidth: 4,
    borderLeftColor: 'red',
  },
  warningText: {
    color: 'red',
    fontSize: theme.fontSizes.olms_medium,
  },
});

export default TechnicalPerson;
