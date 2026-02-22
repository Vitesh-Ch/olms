import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { z } from 'zod';
import Icon from 'react-native-vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { nameValidation, singleFileValidationSchema } from '../../../../shared/validation/validation-schema';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { usePesticides } from '../../../composable/pesticides';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { RequiredDocsForMarketer } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation';

interface Step {
  application: PesticidesManufacturingApplication;
  nextStep: (data: Partial<ManufacturingAmendmentType>) => void;
  prevStep: () => void;
}

const InclusionOfMarket: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const inclusionOfMarketerLicense = application?.amendmentData?.inclusionOfMarketerLicense;

  const chemistQualificationSchema = z.object({
    nameOfMarketer: nameValidation('Name of Marketer'),
    requiredDocs: z.object({
      copyOfManufacturing: singleFileValidationSchema(true, 'Copy of Manufacturing is required'),
      marketingAgreement: singleFileValidationSchema(true, 'Marketing Agreement is required'),
    }),
  });

  const defaultValues: Partial<ManufacturingAmendmentType> = {
    inclusionOfMarketerLicense: {
      proposedMarketerDetails: [{
        nameOfMarketer: inclusionOfMarketerLicense?.proposedMarketerDetails?.[0]?.nameOfMarketer||'',
        requiredDocs: {
          copyOfManufacturing:  inclusionOfMarketerLicense?.proposedMarketerDetails?.[0]?.requiredDocs?.copyOfManufacturing||{} as Document,
          marketingAgreement:inclusionOfMarketerLicense?.proposedMarketerDetails?.[0]?.requiredDocs?.marketingAgreement|| {} as Document,
        }
      }]

    }
  };

  const Validation = z.object({
    inclusionOfMarketerLicense: z.object({
      proposedMarketerDetails: z.array(chemistQualificationSchema),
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
  }, [inclusionOfMarketerLicense, control, reset]);


  const { fields, append, remove } = useFieldArray({
    control,
    name: 'inclusionOfMarketerLicense.proposedMarketerDetails',
  });


  const handleDocumentUpload = async (field: keyof RequiredDocsForMarketer, file: Upload, index: number) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.requiredDocs.${field}`) || [];
        const updatedDocs = [
          ...(Array.isArray(existingDocs) ? existingDocs : []),
          ...(Array.isArray(newDocs) ? newDocs : []),
        ].filter(
          (doc, idx, self) =>
            idx === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.requiredDocs.${field}`, updatedDocs[0], {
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

  const handleRemove = async (field: keyof RequiredDocsForMarketer, fileName: string, index: number) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const watchedValue = watch(`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.requiredDocs.${field}`) || [];
      const docs: Document[] = Array.isArray(watchedValue) ? watchedValue : [];

      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedDocs = docs.filter((doc) => doc.name !== fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.inclusionOfMarketerLicense?.proposedMarketerDetails?.[index]?.requiredDocs,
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
        `inclusionOfMarketerLicense.proposedMarketerDetails.${index}.requiredDocs.${field}`,
        updatedDocs[0] || ({} as Document),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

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
        <Text style={style.title}>Details of Marketer</Text>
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
                <Text style={style.qDescription}>Marketer {index + 1}</Text>

                <OLMSInputField
                  label="Name of the Marketer"
                  control={control}
                  name={`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.nameOfMarketer`}
                  errorMessage={errors?.inclusionOfMarketerLicense?.proposedMarketerDetails?.[index]?.nameOfMarketer?.message}
                />

                <View style={style.cardContent}>
                  <Text style={style.uploadTitle}>
                    List of the required Documents <Text style={style.astrick}>*</Text>
                  </Text>
                  <OLMSFileUploadItem
                    control={control}
                    name={`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.requiredDocs.copyOfManufacturing`}
                    label="copyOfManufacturing"
                    text="copy of Manufacturing"
                    handleSelectFile={(upload) =>
                      handleDocumentUpload(
                        'copyOfManufacturing' as keyof RequiredDocsForMarketer,
                        upload,
                        index
                      )
                    }
                    handleRemoveFile={(name) =>
                      handleRemove('copyOfManufacturing' as keyof RequiredDocsForMarketer, name, index)
                    }
                    errorMessage={
                      errors.inclusionOfMarketerLicense?.proposedMarketerDetails?.[index]?.requiredDocs?.copyOfManufacturing?.message
                    }
                  />
                  <OLMSFileUploadItem
                    control={control}
                    name={`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.requiredDocs.marketingAgreement`}
                    label="marketingAgreement"
                    text="Marketing agreement between two firm with annexure"
                    handleSelectFile={(upload) =>
                      handleDocumentUpload(
                        'marketingAgreement' as keyof RequiredDocsForMarketer,
                        upload,
                        index
                      )
                    }
                    handleRemoveFile={(name) =>
                      handleRemove('marketingAgreement' as keyof RequiredDocsForMarketer, name, index)
                    }
                    errorMessage={
                      errors.inclusionOfMarketerLicense?.proposedMarketerDetails?.[index]?.requiredDocs?.marketingAgreement?.message
                    }
                  />
                </View>

                <View style={style.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Maketer"
                    onPress={() =>
                      append({
                        nameOfMarketer: '',
                        requiredDocs: {
                          copyOfManufacturing: {} as Document,
                          marketingAgreement: {} as Document,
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
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitInclusionChemistChange)}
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
    backgroundColor: theme.colors.olms_light_gray_4,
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
});

export default InclusionOfMarket;
