import React, { useEffect} from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { z } from 'zod';
import Icon from 'react-native-vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import { set, useFieldArray, useForm } from 'react-hook-form';
import { NonFumigationApplication } from '../../../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import {
  ChangeOfResponsiblePerson,
  NonFumigationAmendmentType,
  RequiredDocsForNonFumigationResponsiblePerson,
} from '../../../../../shared/interfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { usePesticides } from '../../../../composable/pesticides';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import {
  ageValidation,
  EncryptedAadhaarValidation,
  mobileNumberValidation,
  nameValidation,
  singleFileValidationSchema,
} from '../../../../../shared/validation/validation-schema';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import { theme } from '../../../../theme/core';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Messages } from '../../../../../shared/utilities/messages';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import upload from '../../../../shared/assets/upload.png';
import OlmsPdfuploading from '../../../../shared/components/OLMSPdfUploading';
import { changeInResponsiblePersonDocs } from '../../../../../shared/utilities/document-preview/pesticides';


interface Step {
  application: NonFumigationApplication;
  nextStep: (data: Partial<NonFumigationAmendmentType>) => void;
  prevStep: () => void;
}

const ResponsiblePerson: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const changeOfResponsibleperson = application?.amendmentData?.changeOfResponsibleperson || {} as ChangeOfResponsiblePerson;
  const ResponsiblePerson = application?.formData?.responsiblePerson || [];
  console.log('ResponsiblePerson:', ResponsiblePerson);

  const defaultValues: Partial<NonFumigationAmendmentType> = {
    changeOfResponsibleperson: {
      responsiblePersonDetails:
        changeOfResponsibleperson?.responsiblePersonDetails &&
          changeOfResponsibleperson?.responsiblePersonDetails.length > 0
          ? changeOfResponsibleperson?.responsiblePersonDetails
          : [
            {
              nameOfPerson: '',
              age: 0,
              mobileNumber: '',
              adharNumber: '',
              designation: '',
              qualification: '',
              responsiblePerson: {
                nameOfPerson: '',
                age: 0,
                mobileNumber: '',
                aadharNumber: '',
                designation: '',
                qualification: '',
                personPhoto: {} as Document,
                reqDocs: {} as Document,
                aadharCard: {} as Document,
              }
            },
          ],
      requiredDocs: {
        responsiblePersonWillingLetter: changeOfResponsibleperson?.requiredDocs?.responsiblePersonWillingLetter || [],
        declarationOfResponsiblePerson: changeOfResponsibleperson?.requiredDocs?.declarationOfResponsiblePerson || [],
        copyOfLicense: changeOfResponsibleperson?.requiredDocs?.copyOfLicense || [],
        gst: changeOfResponsibleperson?.requiredDocs?.gst || []
      },
    } as ChangeOfResponsiblePerson,
  };

  const PersonSchema = z.object({
    changeOfResponsibleperson: z.object({
      responsiblePersonDetails: z.array(
        z.object({
          responsiblePerson: z.object({
            age: ageValidation(),
            nameOfPerson: nameValidation('Name of Person is required'),
            designation: nameValidation('Designation is required'),
            qualification: nameValidation('qualification of training is required'),
            mobileNumber: mobileNumberValidation(),
            aadharNumber: EncryptedAadhaarValidation(),
            personPhoto: singleFileValidationSchema(true, 'Operator photo is required'),
            reqDocs: singleFileValidationSchema(true, 'document is required'),
            // aadharCard: singleFileValidationSchema(true, 'Operator photo is required'),
          }),
        }),
      ),
      requiredDocs: z.object({
        responsiblePersonWillingLetter: z.array(DocumentSchemaMobile).nonempty('responsiblePersonWillingLetter is required'),
        declarationOfResponsiblePerson: z.array(DocumentSchemaMobile).nonempty('declarationOfResponsiblePerson is required'),
        copyOfLicense: z.array(DocumentSchemaMobile).nonempty('copyOfLicense is required'),
        gst: z.array(DocumentSchemaMobile).nonempty('gst is required'),
      }),
    }),
  });
  // const [hasSingleChemist, setHasSingleChemist] = useState(false);
  // useEffect(() => {
  //   // Check if there's only one storage address
  //   if (
  //     ResponsiblePerson &&
  //     ((Array.isArray(ResponsiblePerson) && ResponsiblePerson.length === 1) ||
  //       (!Array.isArray(ResponsiblePerson) && ResponsiblePerson))
  //   ) {
  //     setHasSingleChemist(true);
  //   } else {
  //     setHasSingleChemist(false);
  //   }
  // }, [ResponsiblePerson]);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    watch,
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(PersonSchema),
    mode: 'all',
    defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [ResponsiblePerson, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'changeOfResponsibleperson.responsiblePersonDetails',
  });

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForNonFumigationResponsiblePerson,
    file: Upload,
    index?: any,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));

        const existingDocs = watch(`changeOfResponsibleperson.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`changeOfResponsibleperson.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        console.log('uploaded doc: ', field);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof RequiredDocsForNonFumigationResponsiblePerson,
    fileName: string,
    index?: number,
  ) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs =
        watch(
          `changeOfResponsibleperson.requiredDocs.${field}`,
        ) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeOfResponsibleperson?.requiredDocs,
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
        `changeOfResponsibleperson.requiredDocs.${field}`,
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
          changeOfResponsibleperson: {
            ...application?.amendmentData?.changeOfResponsibleperson,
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


  const handleValidation = (errors: unknown) =>{
    console.log('Validation Errors:', JSON.stringify(errors));}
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
          <View>
            <Text style={style.title}>
              Existing details of Responsible Person <Text style={style.astrick}>*</Text>
            </Text>
            <View style={style.chemistBox}>
              {fields.map((field, index) => {
                const nameOfPerson = watch(
                  `changeOfResponsibleperson.responsiblePersonDetails.${index}.nameOfPerson`,
                );
                const age = watch(
                  `changeOfResponsibleperson.responsiblePersonDetails.${index}.age`,
                );
                const designation = watch(
                  `changeOfResponsibleperson.responsiblePersonDetails.${index}.designation`,
                );
                const qualification = watch(
                  `changeOfResponsibleperson.responsiblePersonDetails.${index}.qualification`,
                );
                const mobileNumber = watch(
                  `changeOfResponsibleperson.responsiblePersonDetails.${index}.mobileNumber`,
                );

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
                    <Text style={style.qDescription}>Responsible person {index + 1}</Text>
                    <OLMSSelectField
                      control={control}
                      label="Name of the Technical Person"
                      data={
                        ResponsiblePerson?.map((Res) => ({
                          label: Res.nameOfPerson,
                          value: Res.nameOfPerson,
                        })) || []
                      }
                      name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.nameOfPerson`}
                      onSelect={(selectedValue) => {
                        const selectedChemist = ResponsiblePerson?.find(
                          (c) => c.nameOfPerson === selectedValue,
                        );
                        if (selectedChemist) {
                          setValue(
                            `changeOfResponsibleperson.responsiblePersonDetails.${index}.nameOfPerson`,
                            selectedChemist.nameOfPerson,
                          );
                          setValue(
                            `changeOfResponsibleperson.responsiblePersonDetails.${index}.age`,
                            selectedChemist.age,
                          );
                          setValue(
                            `changeOfResponsibleperson.responsiblePersonDetails.${index}.designation`,
                            selectedChemist.designation,
                          );
                          setValue(
                            `changeOfResponsibleperson.responsiblePersonDetails.${index}.qualification`,
                            selectedChemist.qualification,
                          );
                          setValue(
                            `changeOfResponsibleperson.responsiblePersonDetails.${index}.mobileNumber`,
                            selectedChemist.mobileNumber,
                          )
                        }
                      }}
                    />

                    {/* Only show the rest if nameOfPerson has a value */}
                    {nameOfPerson && (
                      <>
                        <View>
                          <Text style={style.sectionTitle}>Name of the Person Responsible : </Text>
                          <Text style={style.sectionData}>{nameOfPerson || '-'}</Text>
                          <Text style={style.sectionTitle}>Age : </Text>
                          <Text style={style.sectionData}>{age || '-'}</Text>
                          <Text style={style.sectionTitle}>Designation :</Text>
                          <Text style={style.sectionData}>{designation || '-'}</Text>
                          <Text style={style.sectionTitle}>Qualification :</Text>
                          <Text style={style.sectionData}>{qualification || '-'}</Text>
                          <Text style={style.sectionTitle}>Mobile Number : </Text>
                          <Text style={style.sectionData}>{mobileNumber || '-'}</Text>
                        </View>

                        <View style={style.cardContent}>
                          <Text style={style.title}>Proposed details of Responsible person <Text style={style.requiredIcon}>*</Text></Text>
                          <OLMSInputField
                            label="Name of a person"
                            control={control}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.nameOfPerson`}
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.nameOfPerson?.message
                            }
                          />

                          <OLMSInputField
                            label="Age"
                            control={control}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.age`}
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.age?.message
                            }
                          />

                          <OLMSInputField
                            label="Mobile number"
                            control={control}
                            maxlength={10}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.mobileNumber`}
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.mobileNumber?.message
                            }
                          />

                          <OLMSInputField
                            label="Adhar number"
                            control={control}
                            maxlength={12}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.aadharNumber`}
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.aadharNumber?.message
                            }
                          />

                          <OLMSInputField
                            label="Designation"
                            control={control}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.designation`}
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.designation?.message
                            }
                          />

                          <OLMSInputField
                            label="Qualification"
                            control={control}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.qualification`}
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.qualification?.message
                            }
                          />

                          <OlmsFileUploader
                            imageSource={upload}
                            title="Upload Person Photo"
                            subTitle="Passport size photo is preferable"
                            description="Supported formats: .jpeg, .jpg, .png"
                            control={control}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.personPhoto`}
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.personPhoto?.message
                            }
                            label="photo"
                            id={application?.id || ''}
                            onRemove={(url) => handleImageDelete(url, 'photo')}
                          />

                          <OlmsPdfuploading
                            label="reqDocs"
                            control={control}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.reqDocs`}
                            application={application}
                            title="Upload related documents"
                            subTitle="Upload the Copy of Affidavit of the Person Responsible for Day to Day Administration & Legal Matters on NJS on worth of Rs.20/-"
                            description="supported formats: .pdf"
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.reqDocs?.message
                            }
                          />

                          <OlmsPdfuploading
                            label="reqDocs"
                            control={control}
                            name={`changeOfResponsibleperson.responsiblePersonDetails.${index}.responsiblePerson.aadharCard`}
                            application={application}
                            title="Upload related documents"
                            subTitle="Upload Adhar Card-"
                            description="supported formats: .pdf"
                            errorMessage={
                              errors?.changeOfResponsibleperson?.responsiblePersonDetails?.[index]
                                ?.responsiblePerson?.aadharCard?.message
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
                            nameOfPerson: '',
                            age: 0,
                            mobileNumber: 0,
                            aadharNumber: 0,
                            designation: '',
                            qualification: '',
                            responsiblePerson: {
                              nameOfPerson: '',
                              age: 0,
                              mobileNumber: '',
                              aadharNumber: '',
                              designation: '',
                              qualification: '',
                              personPhoto: {} as Document,
                              reqDocs: {} as Document,
                              aadharCard: {} as Document,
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
          </View>

          <Text style={style.fieldsheader}>
            List of Required Documents
            <Text style={style.requiredIcon}>*</Text>
          </Text>

          {Object.entries(changeInResponsiblePersonDocs).map(([key, text]) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={text}
                name={`changeOfResponsibleperson.requiredDocs.${key as keyof RequiredDocsForNonFumigationResponsiblePerson}`}
                label={key}
                handleSelectFile={(upload) =>
                  handleDocumentUpload(
                    key as keyof RequiredDocsForNonFumigationResponsiblePerson,
                    upload,
                  )
                }
                handleRemoveFile={(name) =>
                  handleRemove(key as keyof RequiredDocsForNonFumigationResponsiblePerson, name)
                }
                errorMessage={
                  errors?.changeOfResponsibleperson?.requiredDocs?.[
                    key as keyof RequiredDocsForNonFumigationResponsiblePerson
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
    fontSize: theme.fontSizes.olms_medium,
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
    backgroundColor: theme.colors.olms_white_smoke,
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
    fontSize: theme.fontSizes.olms_small,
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

export default ResponsiblePerson;
