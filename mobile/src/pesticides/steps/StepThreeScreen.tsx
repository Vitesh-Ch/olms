import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import Icon from 'react-native-vector-icons/Ionicons';
import { Messages } from '../../../shared/utilities/messages';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { theme } from '../../theme/core';
import { PesticidesBothApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { PesticidesBothFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import { PesticidesFormulationsApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import { PesticidesFormulationsFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesTechnicalApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { PesticidesTechnicalFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import {
  ChemistDocs,
  Qualification,
} from '../../../shared/interfaces/pesticides/qualification.interface';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import { PesticidesLeaveLicenseFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { PesticidesLeaveLicenseApplcation } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { nameValidation } from '../../../shared/validation/validation-schema';
import { BioPesticidesFormData } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { BioPesticidesApplication } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { pesticidesStepThreeSchema } from '../../../shared/validation/pesticides-schemas';
interface Step {
  nextStep: (
    data:
      | PesticidesBothFormData
      | PesticidesLeaveLicenseFormData
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | BioPesticidesFormData,
  ) => void;
  prevStep: () => void;
  pesticidesData:
    | PesticidesBothApplication
    | PesticidesFormulationsApplication
    | PesticidesLeaveLicenseApplcation
    | PesticidesTechnicalApplication
    | BioPesticidesApplication;
}

const StepThreeScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const applicantQualification = pesticidesData?.formData?.applicantQualification ?? {};
  const chemistQualification =
    pesticidesData?.formData?.chemistQualification.length > 0
      ? pesticidesData?.formData?.chemistQualification
      : ([
          {
            name: '',
            designation: '',
            qualification: '',
            experience: '',
            isQualified: false,
            chemistDocs: {
              qualificationDoc: {} as Document,
              photo: {} as Document,
              aadhar: {} as Document,
              bioData: {} as Document,
            },
          },
        ] as Qualification[]);
        const responsiblePersonQualification =
          pesticidesData?.formData?.responsiblePersonQualification.length > 0
          ? pesticidesData?.formData?.responsiblePersonQualification
          : ([
              {
                name: '',
                designation: '',
                qualification: '',
                experience: '',
                isQualified: false,
                qualificationDocs: {} as Document
              },
          ])

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
    clearErrors,
  } = useForm({
    resolver: zodResolver(pesticidesStepThreeSchema),
    mode: 'all',
    defaultValues: {
      applicantQualification: {
        name: applicantQualification?.name || '',
        designation: applicantQualification?.designation || '',
        qualification: applicantQualification?.qualification || '',
        experience: applicantQualification?.experience || '',
        isQualified: applicantQualification?.isQualified || false,
        qualificationDocs: applicantQualification?.qualificationDocs ?? ({} as Document),
      },
      chemistQualification:
        chemistQualification.length > 0
          ? chemistQualification
          : [
              {
                name: '',
                designation: '',
                qualification: '',
                experience: '',
                isQualified: false,
                chemistDocs: {
                  qualificationDoc: {} as Document,
                  photo: {} as Document,
                  aadhar: {} as Document,
                  bioData: {} as Document,
                },
              },
            ],
            responsiblePersonQualification: responsiblePersonQualification.length > 0 
            ? responsiblePersonQualification
            : [
                {
                  name: '',
                  designation: '',
                  qualification: '',
                  experience: '',
                  qualificationDocs: {} as Document,
                },
              ],
    },
  });

  useEffect(() => {
    const defaultValues = {
      applicantQualification: applicantQualification,
      chemistQualification: chemistQualification,
      responsiblePersonQualification: responsiblePersonQualification,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [
    applicantQualification,
    chemistQualification,
    responsiblePersonQualification,
    reset,
    control._defaultValues,
  ]);

  const handleStepThree = (
    data:
      | PesticidesBothFormData
      | PesticidesLeaveLicenseFormData
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | BioPesticidesFormData,
  ) => {
    console.log('step data', JSON.stringify(data));
    nextStep(data);
  };
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const handleStepThreePrevious = () => prevStep();
  const handleValidation = (errors: unknown) =>
    console.log('Validation Errors:', JSON.stringify(errors));

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'chemistQualification',
  });

  const handleDocumentUpload = async (field: keyof ChemistDocs, file: Upload, index?: number) => {
    if (!file || !pesticidesData?.id || index === undefined) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData?.id, file);
      if (res && res[field]) {
        const newDoc = res[field].map((doc: Document) => ({
          name: doc.name,
          id: doc.id,
          url: doc.url,
          label: doc.label,
        }))[0];
        setValue(`chemistQualification.${index}.chemistDocs.${field}`, newDoc, {
          shouldValidate: true,
        });
        clearErrors(`chemistQualification.${index}.chemistDocs.${field}`);
      }
    } catch (error) {
      console.error('Error uploading document:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof ChemistDocs, fileName: string, index?: number) => {
    if (!fileName || index === undefined) return;

    try {
      showLoading();
      const chemistQualifications = watch('chemistQualification');
      const qualificationToUpdate = chemistQualifications[index];

      if (!qualificationToUpdate?.chemistDocs) {
        console.error('No ChemistDocs found for the given index');
        return;
      }
      const updatedChemistDocs = {
        ...qualificationToUpdate.chemistDocs,
        [field]: null,
      };
      const updatedQualifications = chemistQualifications.map((qualification, i) =>
        i === index
          ? {
              ...qualification,
              chemistDocs: updatedChemistDocs,
            }
          : qualification,
      );

      setValue('chemistQualification', updatedQualifications);

      const updatedApplication: any = {
        ...pesticidesData,
        formData: {
          ...pesticidesData?.formData,
          chemistQualification: chemistQualifications.map((qualification, i) =>
            i === index ? updatedQualifications : qualification,
          ),
        },
      };

      const fileUrl = qualificationToUpdate.chemistDocs[field]?.url;
      if (fileUrl && pesticidesData?.id) {
        await deleteUploadFile(fileUrl, pesticidesData?.id, updatedApplication);
      }
    } catch (error) {
      console.error('Error removing document:', error);
    } finally {
      hideLoading();
    }
  };

  const isLastChemistValid = () => {
    const chemistQualifications = watch('chemistQualification') || [];
    if (chemistQualifications.length === 0) return false;

    const lastChemist = chemistQualifications[chemistQualifications.length - 1];
    return (
      lastChemist.name?.trim() &&
      lastChemist.designation?.trim() &&
      lastChemist.qualification?.trim() &&
      lastChemist.experience?.trim() &&
      lastChemist.chemistDocs?.qualificationDoc &&
      lastChemist.chemistDocs?.photo &&
      lastChemist.chemistDocs?.aadhar &&
      lastChemist.chemistDocs?.bioData
    );
  };

  return (
    <View style={styles.formContainer}>
      {/* Applicant Qualification Section */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>Applicant qualification</Text>
        <Text style={styles.description}>
          Qualification of the Chemist technical Personnel under Employment of the Applicant
        </Text>
      </View>

      <View style={styles.topMargin}>
        <OLMSInputField
          label="Name of the Personnel"
          control={control}
          name="applicantQualification.name"
          errorMessage={errors.applicantQualification?.name?.message}
        />
        <OLMSInputField
          label="Designation"
          control={control}
          name="applicantQualification.designation"
          errorMessage={errors.applicantQualification?.designation?.message}
        />
        <OLMSInputField
          label="Qualification"
          control={control}
          name="applicantQualification.qualification"
          errorMessage={errors.applicantQualification?.qualification?.message}
        />
        <OLMSInputField
          label="Experience (in Years and Months)"
          control={control}
          name="applicantQualification.experience"
          errorMessage={errors.applicantQualification?.experience?.message}
        />

        <Text style={styles.qDescription}>
          Whether fulfilled minimum qualification as per the insecticide Rules, 1971
        </Text>

        <Controller
          control={control}
          name="applicantQualification.isQualified"
          render={({ field: { onChange, value } }) => (
            <View style={styles.radioButtonContainer}>
              <TouchableOpacity
                style={[
                  styles.radioButton,
                  value === false ? styles.selectedRadio : styles.unselectedRadio,
                ]}
                onPress={() => onChange(false)}>
                <View
                  style={[
                    styles.radioCircle,
                    value === false ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
                  ]}>
                  {value === false && <View style={styles.innerCircle} />}
                </View>
                <Text
                  style={[
                    styles.radioText,
                    value === false ? styles.selectedRadioText : styles.unSelectedRadioText,
                  ]}>
                  No
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.radioButton,
                  value === true ? styles.selectedRadio : styles.unselectedRadio,
                ]}
                onPress={() => onChange(true)}>
                <View
                  style={[
                    styles.radioCircle,
                    value === true ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
                  ]}>
                  {value === true && <View style={styles.innerCircle} />}
                </View>
                <Text
                  style={[
                    styles.radioText,
                    value === true ? styles.selectedRadioText : styles.unSelectedRadioText,
                  ]}>
                  Yes
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />
        <Text style={styles.uploadTitle}>Upload biodata & qualification certificate</Text>
        <OlmsPdfuploading
          title="Upload related documents"
          subTitle='Upload biodata & qualification certificate'
          description="Supported formats: .pdf"
          control={control}
          name="applicantQualification.qualificationDocs"
          label="applicationQualified"
          application={pesticidesData}
        />
      </View>

      {/* Chemist Qualification Section */}
      <View style={styles.chemistContainer}>
        <View style={styles.chemist}>
          <Text style={styles.title}>Chemist technical Personnel qualification</Text>
          <Text style={styles.astrick}>*</Text>
        </View>
        <Text style={styles.description}>
          Qualification of the Chemist technical Personnel under Employment of the Applicant
        </Text>

        <View style={styles.chemistBox}>
          {fields.map((field, index) => {
            return (
              <View
                key={field.id}
                style={[styles.chemistCard, index > 0 && styles.sectionWithRemove]}>
                <Text
                  style={{
                    textAlign: 'left',
                    fontSize: theme.fontSizes.olms_medium,
                    letterSpacing: 0,
                    color: theme.colors.olms_primary_black,
                    opacity: 1,
                    fontWeight: 'bold',
                  }}>
                  Chemist Details {index + 1}
                </Text>
                {index > 0 && (
                  <TouchableOpacity style={styles.removeButton} onPress={() => remove(index)}>
                    <Icon
                      name="trash"
                      size={18}
                      color={theme.colors.olms_error_red}
                      style={{ top: 20, right: 15, color: '#f76060' }}
                    />
                  </TouchableOpacity>
                )}

                <View style={styles.cardContent}>
                  <OLMSInputField
                    label="Name of the Personnel"
                    control={control}
                    name={`chemistQualification.${index}.name`}
                    errorMessage={errors.chemistQualification?.[index]?.name?.message}
                  />
                  <OLMSInputField
                    label="Designation"
                    control={control}
                    name={`chemistQualification.${index}.designation`}
                    errorMessage={errors.chemistQualification?.[index]?.designation?.message}
                  />
                  <OLMSInputField
                    label="Qualification"
                    control={control}
                    name={`chemistQualification.${index}.qualification`}
                    errorMessage={errors.chemistQualification?.[index]?.qualification?.message}
                  />
                  <OLMSInputField
                    label="Experience (in Years and Months)"
                    control={control}
                    name={`chemistQualification.${index}.experience`}
                    errorMessage={errors.chemistQualification?.[index]?.experience?.message}
                  />

                  <Text style={styles.qDescription}>
                    Whether fulfilled minimum qualification as per the insecticide Rules, 1971
                  </Text>

                  <Controller
                    control={control}
                    name={`chemistQualification.${index}.isQualified`}
                    render={({ field: { onChange, value } }) => (
                      <View style={styles.radioButtonContainer}>
                        <TouchableOpacity
                          style={[
                            styles.radioButton,
                            value === false ? styles.selectedRadio : styles.unselectedRadio,
                          ]}
                          onPress={() => onChange(false)}>
                          <View
                            style={[
                              styles.radioCircle,
                              value === false
                                ? styles.selectedRadioCircle
                                : styles.unSelectedRadioCircle,
                            ]}>
                            {value === false && <View style={styles.innerCircle} />}
                          </View>
                          <Text
                            style={[
                              styles.radioText,
                              value === false
                                ? styles.selectedRadioText
                                : styles.unSelectedRadioText,
                            ]}>
                            No
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.radioButton,
                            value === true ? styles.selectedRadio : styles.unselectedRadio,
                          ]}
                          onPress={() => onChange(true)}>
                          <View
                            style={[
                              styles.radioCircle,
                              value === true
                                ? styles.selectedRadioCircle
                                : styles.unSelectedRadioCircle,
                            ]}>
                            {value === true && <View style={styles.innerCircle} />}
                          </View>
                          <Text
                            style={[
                              styles.radioText,
                              value === true
                                ? styles.selectedRadioText
                                : styles.unSelectedRadioText,
                            ]}>
                            Yes
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  />

                  <Text style={styles.uploadTitle}>
                    Upload biodata, Aadhar card, Photo & latest qualification certificate
                  </Text>
                  <OLMSFileUploadItem
                    control={control}
                    name={`chemistQualification.${index}.chemistDocs.photo`}
                    label="photo"
                    text="Upload chemist photo"
                    handleSelectFile={(upload) => handleDocumentUpload('photo', upload, index)}
                    handleRemoveFile={(name) => handleRemove('photo', name, index)}
                    fileType="image"
                    errorMessage={errors.chemistQualification?.[index]?.chemistDocs?.photo?.message}
                  />
                  <OLMSFileUploadItem
                    control={control}
                    name={`chemistQualification.${index}.chemistDocs.aadhar`}
                    label="aadhar"
                    text="Upload Aadhar card"
                    handleSelectFile={(upload) => handleDocumentUpload('aadhar', upload, index)}
                    handleRemoveFile={(name) => handleRemove('aadhar', name, index)}
                    fileType="both"
                    errorMessage={
                      errors.chemistQualification?.[index]?.chemistDocs?.aadhar?.message
                    }
                  />
                  <OLMSFileUploadItem
                    control={control}
                    name={`chemistQualification.${index}.chemistDocs.bioData`}
                    label="bioData"
                    text="Upload biodata"
                    handleSelectFile={(upload) => handleDocumentUpload('bioData', upload, index)}
                    handleRemoveFile={(name) => handleRemove('bioData', name, index)}
                    errorMessage={
                      errors.chemistQualification?.[index]?.chemistDocs?.bioData?.message
                    }
                  />
                  <OLMSFileUploadItem
                    control={control}
                    name={`chemistQualification.${index}.chemistDocs.qualificationDoc`}
                    label="qualificationDoc"
                    text="Upload Latest Qualification certificate"
                    handleSelectFile={(upload) =>
                      handleDocumentUpload('qualificationDoc', upload, index)
                    }
                    handleRemoveFile={(name) => handleRemove('qualificationDoc', name, index)}
                    errorMessage={
                      errors.chemistQualification?.[index]?.chemistDocs?.qualificationDoc?.message
                    }
                  />
                </View>
              </View>
            );
          })}

          <View style={styles.addButtonContainer}>
            <OLMSButton
              title="+ Add Chemist"
              onPress={() =>
                append({
                  name: '',
                  fatherName: '',
                  designation: '',
                  qualification: '',
                  experience: '',
                  isQualified: false,
                  chemistDocs: {
                    qualificationDoc: {} as Document,
                    photo: {} as Document,
                    aadhar: {} as Document,
                    bioData: {} as Document,
                  },
                })
              }
              disabled={!isLastChemistValid()}
              buttonSizeStyle={styles.addButton}
              buttonStyle={styles.previewButton}
            />
          </View>
        </View>
      </View>

      {/* Responsiable person */}
      <View style={styles.responsibaleContainer}>
        <View style={styles.chemist}>
          <Text style={styles.title}>Responsible & legal person qualification</Text>
          <Text style={styles.astrick}>*</Text>
        </View>
        <Text style={styles.description}>
          Qualification of the Person responsible for Day-to-Day Administration under Employment of
          the Applicant
        </Text>
        <View style={styles.topMargin}>
          <OLMSInputField
            label="Name of the Personnel"
            control={control}
            name="responsiblePersonQualification.0.name"
            errorMessage={errors.responsiblePersonQualification?.[0]?.name?.message}
          />
          <OLMSInputField
            label="Designation"
            control={control}
            name="responsiblePersonQualification.0.designation"
            errorMessage={errors.responsiblePersonQualification?.[0]?.designation?.message}
          />
          <OLMSInputField
            label="Qualification"
            control={control}
            name="responsiblePersonQualification.0.qualification"
            errorMessage={errors.responsiblePersonQualification?.[0]?.qualification?.message}
          />
          <OLMSInputField
            label="Experience (in Years and Months)"
            control={control}
            name="responsiblePersonQualification.0.experience"
            errorMessage={errors.responsiblePersonQualification?.[0]?.experience?.message}
          />
          <OlmsPdfuploading
            title="Upload Authorization Letter"
            description="Supported formats: .pdf"
            control={control}
            name="responsiblePersonQualification.0.qualificationDocs"
            label="qualificationDocs"
            application={pesticidesData?.id}
            errorMessage={errors.responsiblePersonQualification?.[0]?.qualificationDocs?.message}
          />
        </View>
      </View>
      {/* Navigation Buttons */}
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepThreePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(
            (data) =>
              handleStepThree(
                data as
                  | BioPesticidesFormData
                  | PesticidesBothFormData
                  | PesticidesLeaveLicenseFormData
                  | PesticidesFormulationsFormData
                  | PesticidesTechnicalFormData,
              ),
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
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 100 : 120,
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
    marginTop: 20,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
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
  description: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    marginVertical: 6,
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
    marginVertical: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '40%',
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
  chemistContainer: {
    marginVertical: 30,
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
  addButton: {
    width: 170,
  },
  chemistSection: {
    marginBottom: 20,
    position: 'relative',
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
  cardContent: {
    marginTop: 15,
  },
  responsibaleContainer: {
    marginVertical: 10,
  },
});

export default StepThreeScreen;
