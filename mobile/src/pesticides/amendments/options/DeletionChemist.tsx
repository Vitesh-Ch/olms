import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { z } from 'zod';
import Icon from 'react-native-vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { RequiredDocsForChemist } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { usePesticides } from '../../../composable/pesticides';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { PesticidesFormulationsFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { PesticidesBothFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesTechnicalFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { PesticidesLeaveLicenseFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { BioPesticidesFormData } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { ChemistDocs } from '../../../../shared/interfaces/pesticides/qualification.interface';
import { nameValidation, singleFileValidationSchema } from '../../../../shared/validation/validation-schema';

interface Step {
  application: PesticidesManufacturingApplication;
  nextStep: (data: Partial<ManufacturingAmendmentType>) => void;
  prevStep: () => void;
}

const DeletionOftheChemist: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const deletionOfChemist = application?.amendmentData?.deletionOfChemist;
  const chemistData = (application.formData as (PesticidesBothFormData
    | PesticidesFormulationsFormData
    | PesticidesTechnicalFormData
    | PesticidesLeaveLicenseFormData
    | BioPesticidesFormData))
    ?.chemistQualification;

  const chemistQualificationSchema = z.object({
    deletionOfChemist: z.object({
      existingChemist: z.array(
        z.object({
          name: nameValidation('Name is required').optional(),
          designation: nameValidation('Designation is required').optional(),
          qualification: nameValidation('Qualification is required').optional(),
          experience: nameValidation('Experience is required').optional(),
          isQualified: z.boolean().optional(),
          chemistDocs: z.object({
            photo: singleFileValidationSchema(true, 'Chemist Photo is required'),
            aadhar: singleFileValidationSchema(true, 'Aadhar is required'),
            bioData: singleFileValidationSchema(true, 'Biodata is required'),
            affidavitChemist: singleFileValidationSchema(true, 'Affadvit Document is required'),
            authorizationLetter: singleFileValidationSchema(true, 'AuthorizationLetter is required'),
            qualificationDoc: singleFileValidationSchema(true, 'Qualification Document is required')
          })
        })
      ),
    })
  });

  const defaultValues: Partial<ManufacturingAmendmentType> = {
    deletionOfChemist: {
      existingChemist:
        deletionOfChemist?.existingChemist && deletionOfChemist?.existingChemist?.length > 0
          ? deletionOfChemist?.existingChemist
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
      chemistDetails: []
    },
  };
  const [hasSingleChemist, setHasSingleChemist] = useState(false);
  useEffect(() => {
    // Check if there's only one storage address
    if (chemistData &&
      ((Array.isArray(chemistData) && chemistData.length === 1) ||
        (!Array.isArray(chemistData) && chemistData))) {
      setHasSingleChemist(true);
    } else {
      setHasSingleChemist(false);
    }
  }, [chemistData]);


  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    watch,
    setValue,
    reset,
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
  }, [deletionOfChemist, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'deletionOfChemist.existingChemist',
  });

  const handleDocumentUpload = async (field: keyof ChemistDocs, file: Upload, index: any) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`deletionOfChemist.existingChemist.${index}.chemistDocs.${field}`) || [];
        const updatedDocs = [
          ...(Array.isArray(existingDocs) ? existingDocs : []),
          ...(Array.isArray(newDocs) ? newDocs : []),
        ].filter(
          (doc, idx, self) =>
            idx === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`deletionOfChemist.existingChemist.${index}.chemistDocs.${field}`, updatedDocs[0], {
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
    field: keyof ChemistDocs,
    fileName: string,
    index: number,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();

      const watchedValue = watch(`deletionOfChemist.existingChemist.${index}.chemistDocs.${field}`);
      const docs: Document[] = Array.isArray(watchedValue) ? watchedValue : [];

      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedDocs = docs.filter((doc) => doc.name !== fileName);

      if (docToRemove) {
        const updatedApplication: any = {
          ...application,
          amendmentData: {
            ...application.amendmentData,
            deletionOfChemist: {
              ...application.amendmentData?.deletionOfChemist,
              chemistDetails: application.amendmentData?.deletionOfChemist?.existingChemist?.map(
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
        `deletionOfChemist.existingChemist.${index}.chemistDocs.${field}`,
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
    nextStep(data);
  };
  const handlePrevious = () => {
    prevStep();
  };

  return (
    <View>
      <View style={style.chemist}>
        {hasSingleChemist ? (
          <View style={style.warningContainer}>
            <Text style={style.warningText}>
              This license has only one chemist and cannot be deleted
            </Text>
          </View>
        ) : (
          <View>
            <View>
              <Text style={style.title}>
                Details of chemist <Text style={style.astrick}>*</Text>
              </Text>
              <Text style={style.description}>
                Qualification of the chemist technical Personal under Employement of the Application
              </Text>
              <View style={style.chemistBox}>
                {fields.map((field, index) => {
                  const name = watch(`deletionOfChemist.existingChemist.${index}.name`);
                  const designation = watch(
                    `deletionOfChemist.existingChemist.${index}.designation`,
                  );
                  const qualification = watch(
                    `deletionOfChemist.existingChemist.${index}.qualification`,
                  );
                  const experience = watch(`deletionOfChemist.existingChemist.${index}.experience`);
                  const isQualified = watch(
                    `deletionOfChemist.existingChemist.${index}.isQualified`,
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
                      <Text style={style.qDescription}>Chemist {index + 1}</Text>
                      <OLMSSelectField
                        control={control}
                        label="Name of the Personnel"
                        data={
                          chemistData?.map((chemist) => ({
                            label: chemist.name,
                            value: chemist.name,
                          })) || []
                        }
                        name={`deletionOfChemist.existingChemist.${index}.name`}
                        // errorMessage={errors.deletionOfChemist?.existingChemist?.[index]?.chemistDetails?.[0]?.name?.message}
                        onSelect={(selectedValue) => {
                          const selectedChemist = chemistData?.find(
                            (c) => c.name === selectedValue,
                          );
                          if (selectedChemist) {
                            setValue(
                              `deletionOfChemist.existingChemist.${index}.name`,
                              selectedChemist.name,
                            );
                            setValue(
                              `deletionOfChemist.existingChemist.${index}.designation`,
                              selectedChemist.designation,
                            );
                            setValue(
                              `deletionOfChemist.existingChemist.${index}.qualification`,
                              selectedChemist.qualification,
                            );
                            setValue(
                              `deletionOfChemist.existingChemist.${index}.experience`,
                              selectedChemist.experience,
                            );
                            setValue(
                              `deletionOfChemist.existingChemist.${index}.isQualified`,
                              selectedChemist.isQualified,
                            );
                          }
                        }}
                      />

                      <View>
                        <Text style={style.sectionTitle}>Name of the Chemist:</Text>
                        <Text style={style.sectionData}>{name}</Text>
                        <Text style={style.sectionTitle}>Designation</Text>
                        <Text style={style.sectionData}>{designation}</Text>
                        <Text style={style.sectionTitle}>Qualification</Text>
                        <Text style={style.sectionData}>{qualification}</Text>
                        <Text style={style.sectionTitle}>Experience (in Years and Months)</Text>
                        <Text style={style.sectionData}>{experience}</Text>
                        <Text style={style.sectionTitle}>
                          Whether fulffilled the qualification as per the Insecticide Rules, 1971:
                        </Text>
                        <Text style={style.sectionData}>{isQualified ? 'Yes' : 'No'}</Text>
                      </View>
                      <View style={style.cardContent}>
                        <Text style={style.uploadTitle}>
                          List Of required Documents <Text style={style.astrick}>*</Text>
                        </Text>
                        <OLMSFileUploadItem
                          control={control}
                          name={`deletionOfChemist.existingChemist.${index}.chemistDocs.photo`}
                          label="photo"
                          text="Upload chemist photo"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload('photo', upload, index)
                          }
                          handleRemoveFile={(name) => handleRemove('photo', name, index)}
                          fileType="image"
                          errorMessage={
                            errors?.deletionOfChemist?.existingChemist?.[index]?.chemistDocs?.photo
                              ?.message
                          }
                        />
                        <OLMSFileUploadItem
                          control={control}
                          name={`deletionOfChemist.existingChemist.${index}.chemistDocs.authorizationLetter`}
                          label="authorizationLetter"
                          text="Authorization letter"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload('authorizationLetter', upload, index)
                          }
                          handleRemoveFile={(name) =>
                            handleRemove('authorizationLetter', name, index)
                          }
                          errorMessage={
                            errors?.deletionOfChemist?.existingChemist?.[index]?.chemistDocs
                              ?.authorizationLetter?.message
                          }
                        />
                        <OLMSFileUploadItem
                          control={control}
                          name={`deletionOfChemist.existingChemist.${index}.chemistDocs.bioData`}
                          label="bioData"
                          text="Bio-Data of Chemist"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload('bioData', upload, index)
                          }
                          handleRemoveFile={(name) => handleRemove('bioData', name, index)}
                          errorMessage={
                            errors?.deletionOfChemist?.existingChemist?.[index]?.chemistDocs
                              ?.bioData?.message
                          }
                        />

                        <OLMSFileUploadItem
                          control={control}
                          name={`deletionOfChemist.existingChemist.${index}.chemistDocs.qualificationDoc`}
                          label="qualificationDoc"
                          text="Upload Latest Qualification certificate"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload('qualificationDoc', upload, index)
                          }
                          handleRemoveFile={(name) => handleRemove('qualificationDoc', name, index)}
                          fileType="both"
                          errorMessage={
                            errors?.deletionOfChemist?.existingChemist?.[index]?.chemistDocs
                              ?.qualificationDoc?.message
                          }
                        />
                        <OLMSFileUploadItem
                          control={control}
                          name={`deletionOfChemist.existingChemist.${index}.chemistDocs.affidavitChemist`}
                          label="affidavitChemist"
                          text="Affidavit of Expert staff (chemist) on NJS on worth of Rs. 20/-"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload('affidavitChemist', upload, index)
                          }
                          handleRemoveFile={(name) => handleRemove('affidavitChemist', name, index)}
                          errorMessage={
                            errors?.deletionOfChemist?.existingChemist?.[index]?.chemistDocs
                              ?.affidavitChemist?.message
                          }
                        />
                        <OLMSFileUploadItem
                          control={control}
                          name={`deletionOfChemist.existingChemist.${index}.chemistDocs.aadhar`}
                          label="aadhar"
                          text="Upload Aadhar card"
                          handleSelectFile={(upload) =>
                            handleDocumentUpload('aadhar', upload, index)
                          }
                          handleRemoveFile={(name) => handleRemove('aadhar', name, index)}
                          fileType="both"
                          errorMessage={
                            errors?.deletionOfChemist?.existingChemist?.[index]?.chemistDocs?.aadhar
                              ?.message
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
        )}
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
    padding: 10,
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

export default DeletionOftheChemist;
