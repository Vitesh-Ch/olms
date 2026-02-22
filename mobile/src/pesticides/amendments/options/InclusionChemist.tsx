import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { z } from 'zod';
import Icon from 'react-native-vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { nameValidation, singleFileValidationSchema } from '../../../../shared/validation/validation-schema';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { PesticidesBothApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { usePesticides } from '../../../composable/pesticides';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { ChemistDocs } from '../../../../shared/interfaces/pesticides/qualification.interface';
import { BioPesticideTypes } from '../../../../shared/interfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { BioPesticidesApplication } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
interface Step {
  application?: PesticidesBothApplication | PesticidesManufacturingApplication | BioPesticidesApplication;
  nextStep: (data: Partial<ManufacturingAmendmentType | BioPesticideTypes>) => void;
  prevStep: () => void;
}
const InclusionChemist: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const inclusionOfChemist = application?.amendmentData?.inclusionOfChemist;

  const ChemistDocsSchema = z.object({
    photo: singleFileValidationSchema(true, 'Chemist Photo is required'),
    aadhar: singleFileValidationSchema(true, 'Aadhar is required'),
    bioData: singleFileValidationSchema(true, 'Biodata is required'),
    affidavitChemist: singleFileValidationSchema(true, 'Affadvit Document is required'),
    authorizationLetter: singleFileValidationSchema(true, 'AuthorizationLetter is required'),
    qualificationDoc: singleFileValidationSchema(true, 'Qualification Document is required')
  });
  const chemistQualificationSchema = z.object({
    inclusionOfChemist: z.object({
      chemistDetails: z.array(
        z.object({
          name: nameValidation('Name is required'),
          designation: nameValidation('Designation is required'),
          qualification: nameValidation('Qualification is required'),
          experience: nameValidation('Experience is required'),
          isQualified: z.boolean(),
          chemistDocs: ChemistDocsSchema
        }),
      )
    })
  });


  const defaultValues: Partial<ManufacturingAmendmentType | BioPesticideTypes> = {
    inclusionOfChemist: {
      chemistDetails:
        inclusionOfChemist?.chemistDetails && inclusionOfChemist.chemistDetails.length > 0
          ? inclusionOfChemist.chemistDetails
          : [
            {
              name: '',
              designation: '',
              qualification: '',
              experience: '',
              isQualified: false,
              chemistDocs: {
                authorizationLetter: {} as Document,
                bioData: {} as Document,
                affidavitChemist: {} as Document,
                qualificationDoc: {} as Document,
                aadhar: {} as Document,
                photo: {} as Document,
              }
            },
          ],
      existingChemist: []
    },
  };
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    watch,
    setValue,
    reset,
    clearErrors,
  } = useForm({
    resolver: zodResolver(chemistQualificationSchema),
    mode: 'all',
    //
    defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [inclusionOfChemist, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'inclusionOfChemist.chemistDetails',
  });

  const handleDocumentUpload = async (
    field: keyof ChemistDocs,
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
          watch(`inclusionOfChemist.chemistDetails.${index}.chemistDocs.${field}`) || [];

        const updatedDocs = [
          ...(Array.isArray(existingDocs) ? existingDocs : []),
          ...(Array.isArray(newDocs) ? newDocs : []),
        ].filter(
          (doc, idx, self) =>
            idx === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(
          `inclusionOfChemist.chemistDetails.${index}.chemistDocs.${field}`,
          updatedDocs[0], // Assign the first document from the array or adjust logic as needed
          { shouldValidate: true },
        );
        clearErrors(`inclusionOfChemist.chemistDetails.${index}.chemistDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };


  const handleRemove = async (
    field: keyof ChemistDocs,
    fileName: string,
    index: number,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();

      const watchedValue = watch(`inclusionOfChemist.chemistDetails.${index}.chemistDocs.${field}`);
      const docs: Document[] = Array.isArray(watchedValue) ? watchedValue : [];

      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedDocs = docs.filter((doc) => doc.name !== fileName);

      if (docToRemove) {
        const updatedApplication: any = {
          ...application,
          amendmentData: {
            ...application.amendmentData,
            inclusionOfChemist: {
              ...application.amendmentData?.inclusionOfChemist,
              chemistDetails: application.amendmentData?.inclusionOfChemist?.chemistDetails?.map(
                (chemist: any, idx: number) =>
                  idx === index
                    ? {
                      ...chemist,
                      chemistDocs: {
                        ...chemist.chemistDocs,
                        [field]: updatedDocs,
                      },
                    }
                    : chemist
              ),
            },
          },
        };

        await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
      }

      setValue(
        `inclusionOfChemist.chemistDetails.${index}.chemistDocs.${field}`,
        updatedDocs[0] || ({} as Document), // Ensure a single Document object is passed
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleValidation = (errors: unknown) =>
    console.log('Validation Errors:', JSON.stringify(errors));
  const submitInclusionChemistChange = (data: Partial<ManufacturingAmendmentType>) => {
    console.log('Validated Data for Amendment step of FirmNameChange:', data);
    handleValidation(errors);
    nextStep(data);
  };
  const handlePrevious = () => {
    prevStep();
  };

  const rander = () => {
    return (
      <View>
        <View style={style.chemistBox}>
          {fields.map((field, index) => {
            return (
              <View
                key={field.id}
                style={[style.chemistCard, index > 0 && style.sectionWithRemove]}>
                <Text style={style.fieldsheader}>Chemist {index + 1}</Text>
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

                <View style={style.cardContent}>
                  <OLMSInputField
                    label="Name of the Personnel"
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.name`}
                    errorMessage={
                      errors.inclusionOfChemist?.chemistDetails?.[index]?.name
                        ?.message

                    }
                  />
                  <OLMSInputField
                    label="Designation"
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.designation`}
                    errorMessage={
                      errors?.inclusionOfChemist?.chemistDetails?.[index]?.designation?.message
                    }
                  />
                  <OLMSInputField
                    label="Qualification"
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.qualification`}
                    errorMessage={
                      errors.inclusionOfChemist?.chemistDetails?.[index]?.qualification?.message

                    }
                  />
                  <OLMSInputField
                    label="Experience (in Years and Months)"
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.experience`}
                    errorMessage={
                      errors.inclusionOfChemist?.chemistDetails?.[index]?.experience?.message
                    }
                  />

                  <Text style={style.qDescription}>
                    Whether fulfilled minimum qualification as per the insecticide Rules, 1971
                    <Text style={style.astrick}>*</Text>
                  </Text>

                  <Controller
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.isQualified`}
                    render={({ field: { onChange, value } }) => (
                      <View style={style.radioButtonContainer}>
                        <TouchableOpacity
                          style={[
                            style.radioButton,
                            value === false ? style.selectedRadio : style.unselectedRadio,
                          ]}
                          onPress={() => onChange(false)}>
                          <View
                            style={[
                              style.radioCircle,
                              value === false
                                ? style.selectedRadioCircle
                                : style.unSelectedRadioCircle,
                            ]}>
                            {value === false && <View style={style.innerCircle} />}
                          </View>
                          <Text
                            style={[
                              style.radioText,
                              value === false ? style.selectedRadioText : style.unSelectedRadioText,
                            ]}>
                            No
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[
                            style.radioButton,
                            value === true ? style.selectedRadio : style.unselectedRadio,
                          ]}
                          onPress={() => onChange(true)}>
                          <View
                            style={[
                              style.radioCircle,
                              value === true
                                ? style.selectedRadioCircle
                                : style.unSelectedRadioCircle,
                            ]}>
                            {value === true && <View style={style.innerCircle} />}
                          </View>
                          <Text
                            style={[
                              style.radioText,
                              value === true ? style.selectedRadioText : style.unSelectedRadioText,
                            ]}>
                            Yes
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  />

                  <Text style={style.uploadTitle}>
                    List of the required documents <Text style={style.requiredIcon}>*</Text>
                  </Text>

                  <OLMSFileUploadItem
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.photo`}
                    label="photo"
                    text="Upload chemist photo"
                    handleSelectFile={(upload) => handleDocumentUpload('photo', upload, index)}
                    handleRemoveFile={(name) => handleRemove('photo', name, index)}
                    fileType="image"
                    errorMessage={errors?.inclusionOfChemist?.chemistDetails?.[index]?.chemistDocs?.photo?.message}
                  />
                  <OLMSFileUploadItem
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.authorizationLetter`}
                    label="authorizationLetter"
                    text="Authorization letter"
                    handleSelectFile={(upload) =>
                      handleDocumentUpload(
                        'authorizationLetter',
                        upload,
                        index,
                      )
                    }
                    handleRemoveFile={(name) =>
                      handleRemove(
                        'authorizationLetter',
                        name,
                        index,
                      )
                    }
                    errorMessage={
                      errors?.inclusionOfChemist?.chemistDetails?.[index]?.chemistDocs?.authorizationLetter?.message
                    }
                  />

                  <OLMSFileUploadItem
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.bioData`}
                    label="bioData"
                    text="Bio-Data of Chemist"
                    handleSelectFile={(upload) =>
                      handleDocumentUpload(
                        'bioData',
                        upload,
                        index,
                      )
                    }
                    handleRemoveFile={(name) =>
                      handleRemove('bioData', name, index)
                    }
                    errorMessage={
                      errors?.inclusionOfChemist?.chemistDetails?.[index]?.chemistDocs?.bioData?.message
                    }
                  />
                  <OLMSFileUploadItem
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.affidavitChemist`}
                    label="affidavitChemist"
                    text="Affidavit of Expert staff (chemist) on NJS on worth of Rs. 20/-"
                    handleSelectFile={(upload) =>
                      handleDocumentUpload(
                        'affidavitChemist',
                        upload,
                        index,
                      )
                    }
                    handleRemoveFile={(name) =>
                      handleRemove('affidavitChemist', name, index)
                    }
                    errorMessage={
                      errors?.inclusionOfChemist?.chemistDetails?.[index]?.chemistDocs?.affidavitChemist?.message
                    }
                  />
                  <OLMSFileUploadItem
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.aadhar`}
                    label="aadhar"
                    text="Upload Aadhar card"
                    handleSelectFile={(upload) => handleDocumentUpload('aadhar', upload, index)}
                    handleRemoveFile={(name) => handleRemove('aadhar', name, index)}
                    fileType="both"
                    errorMessage={
                      errors?.inclusionOfChemist?.chemistDetails?.[index]?.chemistDocs?.aadhar?.message
                    }
                  />
                  <OLMSFileUploadItem
                    control={control}
                    name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.qualificationDoc`}
                    label="qualificationDoc"
                    text="Upload Latest Qualification certificate"
                    handleSelectFile={(upload) => handleDocumentUpload('qualificationDoc', upload, index)}
                    handleRemoveFile={(name) => handleRemove('qualificationDoc', name, index)}
                    fileType="both"
                    errorMessage={
                      errors?.inclusionOfChemist?.chemistDetails?.[index]?.chemistDocs?.qualificationDoc?.message
                    }
                  />
                </View>
                <View style={style.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Chemist"
                    onPress={() =>
                      append({
                        name: '',
                        designation: '',
                        qualification: '',
                        experience: '',
                        isQualified: false,
                        chemistDocs: {
                          authorizationLetter: {} as Document,
                          bioData: {} as Document,
                          affidavitChemist: {} as Document,
                          qualificationDoc: {} as Document,
                          aadhar: {} as Document,
                          photo: {} as Document,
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
    );
  };

  return (
    <View>
      <View style={style.textView}>
        <Text style={style.fieldsheader}>Details of Chemist</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <Text style={style.description}>
        Qualification of the chemist technical Personal under Employement of the Applicant
      </Text>
      <View>
        <View style={style.chemistBox}>{rander()}</View>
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
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitInclusionChemistChange, handleValidation)}
          // disabled={false}
          rightIcon="chevron-forward"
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
    marginTop: 5,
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
    marginBottom: 20,
    marginTop: 20,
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

export default InclusionChemist;



