import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import {
  CancelLicenseReqDocs,
  DistrictAmendmentType,
  RequiredDocsForInclusionOfStorageUnit,
  RequiredDocsForProcessingUnit,
  StateAmendmentType,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { useSeeds } from '../../../composable/seeds';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import { formStyles } from '../../steps/formstyles';
import {
  AmendmentType,
  FormDataType,
  SeedsStateApplicationType,
} from '../../../../shared/interfaces/seeds/seedsTypes';
import { SeedsDistrictApplication } from '../../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { z } from 'zod';
import { addressValidation, dateValidation } from '../../../../shared/validation/validation-schema';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { InclusionOfProcessingUnitDocs } from '../../../../shared/utilities/document-preview/seeds-amendments';
import { ProcessingType } from '../../../../shared/interfaces/additionalInterfaces/seedsShared.interface';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';

interface Step {
  application: SeedsStateApplicationType | SeedsDistrictApplication;
  nextStep: (data: Partial<DistrictAmendmentType>) => void;
  prevStep: () => void;
}

const InclusionProcessingUnit: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const amendmentApplication = application?.amendmentData as StateAmendmentType;

  const _defaultValues: Partial<StateAmendmentType> = {
    inclusionOfProcessingUnit: {
        addresses: amendmentApplication?.inclusionOfProcessingUnit?.addresses || [
        {
          address: {
            doorNo: '',
            location: '',
            district: '',
            mmc: '',
            vtc: '',
            pinCode: '',
            coordinates: '',
            subDivision: '',
            state: 'Andhra Pradesh',
            isOutsideAp: false,
          },
          processingTypeDetails: {
            type: undefined,
            apsscaNumber: '',
            validityDate: undefined,
          },
        },
      ],
      requiredDocs:
        amendmentApplication?.inclusionOfProcessingUnit?.requiredDocs || ({} as RequiredDocsForProcessingUnit),
    },
  };

  const ProcessingUnitInclusionSchema = z.object({
    inclusionOfProcessingUnit: z.object({
      addresses: z.array(z.object({
        address: addressValidation(),
        processingTypeDetails: z.object({
          type: z.nativeEnum(ProcessingType).optional(),
          apsscaNumber: z.string().optional(),
          validityDate: dateValidation('Validity').optional(),
        }),
      })),
      requiredDocs: z.object(
        Object.fromEntries(
          Object.keys(InclusionOfProcessingUnitDocs).map((key) => [
            key,
            key === 'otherRelevantDocuments'
              ? z.array(DocumentSchemaMobile).optional()
              : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
          ]),
        ),
      ),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    setValue,
    reset,
    watch,
    trigger,
  } = useForm({
    resolver: zodResolver(ProcessingUnitInclusionSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues, { keepErrors: true, keepDirty: true });
    }
  }, [amendmentApplication, _defaultValues, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'inclusionOfProcessingUnit.addresses',
  });

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForProcessingUnit,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
        const existingDocs = watch(`inclusionOfProcessingUnit.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfProcessingUnit.requiredDocs.${field}`, updatedDocs, {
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
    field: keyof RequiredDocsForProcessingUnit,
    fileName: string,
  ) => {
    try {
      showLoading();
      const docs = watch(`inclusionOfProcessingUnit.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      if (docToRemove) await deleteUploadFile(docToRemove.url, application.applicantId);

      setValue(
        `inclusionOfProcessingUnit.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const renderProcessingAddress = () =>
    fields.map((field, index) => {
      const isOutsideAp = watch(`inclusionOfProcessingUnit.addresses.${index}.address.isOutsideAp`);
      const processingType = watch(`inclusionOfProcessingUnit.addresses.${index}.processingTypeDetails.type`);
      
      return (
        <View key={field.id} style={style.insideAddress}>
          <View style={style.removeContainer}>
            <Text style={style.cardHeader}>New Processing unit {index + 1}</Text>
            {fields.length > 1 && (
              <View style={style.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() => remove(index)}
                />
              </View>
            )}
          </View>

          {/* Inside AP / Outside AP Radio Button */}
          <View style={style.radioContainer}>
            <Text style={style.radioLabel}>Location</Text>
            <View style={style.radioButtonContainer}>
              <Controller
                control={control}
                name={`inclusionOfProcessingUnit.addresses.${index}.address.isOutsideAp`}
                render={({ field: { onChange, value } }) => (
                  <>
                    <TouchableOpacity
                      style={[
                        style.radioButton,
                        value === false ? style.selectedRadio : style.unselectedRadio,
                      ]}
                      onPress={() => onChange(false)}
                    >
                      <View
                        style={[
                          style.radioCircle,
                          value === false ? style.selectedRadioCircle : style.unSelectedRadioCircle,
                        ]}
                      >
                        {value === false && <View style={style.innerCircle} />}
                      </View>
                      <Text
                        style={[
                          style.radioText,
                          value === false ? style.selectedRadioText : style.unSelectedRadioText,
                        ]}
                      >
                        Inside AP
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        style.radioButton,
                        value === true ? style.selectedRadio : style.unselectedRadio,
                      ]}
                      onPress={() => onChange(true)}
                    >
                      <View
                        style={[
                          style.radioCircle,
                          value === true ? style.selectedRadioCircle : style.unSelectedRadioCircle,
                        ]}
                      >
                        {value === true && <View style={style.innerCircle} />}
                      </View>
                      <Text
                        style={[
                          style.radioText,
                          value === true ? style.selectedRadioText : style.unSelectedRadioText,
                        ]}
                      >
                        Outside AP
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              />
            </View>
          </View>

          {/* Address Fields */}
          <OLMSAddressField
            control={control}
            namePrefix={`inclusionOfProcessingUnit.addresses.${index}.address`}
            errors={errors.inclusionOfProcessingUnit?.addresses?.[index]?.address}
            onAddressSelect={(data) => {
              setValue(
                `inclusionOfProcessingUnit.addresses.${index}.address.coordinates`,
                data?.coordinates,
              );
              trigger(`inclusionOfProcessingUnit.addresses.${index}.address.coordinates`);
            }}
            isGeo={true}
            isState={true}
          />

          {/* Processing Type Radio Button - Only show for Inside AP */}
          {isOutsideAp === false && (
            <View style={style.radioContainer}>
              <Text style={style.radioLabel}>Processing Type</Text>
              <View style={style.radioButtonContainer}>
                <Controller
                  control={control}
                  name={`inclusionOfProcessingUnit.addresses.${index}.processingTypeDetails.type`}
                  render={({ field: { onChange, value } }) => (
                    <>
                      <TouchableOpacity
                        style={[
                          style.radioButton,
                          value === ProcessingType.OWN ? style.selectedRadio : style.unselectedRadio,
                        ]}
                        onPress={() => onChange(ProcessingType.OWN)}
                      >
                        <View
                          style={[
                            style.radioCircle,
                            value === ProcessingType.OWN ? style.selectedRadioCircle : style.unSelectedRadioCircle,
                          ]}
                        >
                          {value === ProcessingType.OWN && <View style={style.innerCircle} />}
                        </View>
                        <Text
                          style={[
                            style.radioText,
                            value === ProcessingType.OWN ? style.selectedRadioText : style.unSelectedRadioText,
                          ]}
                        >
                          Own
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          style.radioButton,
                          value === ProcessingType.CUSTOM ? style.selectedRadio : style.unselectedRadio,
                        ]}
                        onPress={() => onChange(ProcessingType.CUSTOM)}
                      >
                        <View
                          style={[
                            style.radioCircle,
                            value === ProcessingType.CUSTOM ? style.selectedRadioCircle : style.unSelectedRadioCircle,
                          ]}
                        >
                          {value === ProcessingType.CUSTOM && <View style={style.innerCircle} />}
                        </View>
                        <Text
                          style={[
                            style.radioText,
                            value === ProcessingType.CUSTOM ? style.selectedRadioText : style.unSelectedRadioText,
                          ]}
                        >
                          Custom
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}
                />
              </View>
            </View>
          )}

          {/* APSSCA Number and Validity Date - Only show when processing type is selected */}
          {processingType !== undefined && (
            <View style={style.processingDetailsContainer}>
              <View style={style.inputRow}>
                <View style={style.inputHalf}>
                  <OLMSInputField
                    label="APSSCA Number"
                    control={control}
                    name={`inclusionOfProcessingUnit.addresses.${index}.processingTypeDetails.apsscaNumber`}
                    //placeholder="APSSCA Number"
                    errorMessage={errors.inclusionOfProcessingUnit?.addresses?.[index]?.processingTypeDetails?.apsscaNumber?.message}
                  />
                </View>
                <View style={style.inputHalf}>
                  <OLMSDatePicker
                    label="Date of Validity"
                    control={control}
                    name={`inclusionOfProcessingUnit.addresses.${index}.processingTypeDetails.validityDate`}
                    errorMessage={errors.inclusionOfProcessingUnit?.addresses?.[index]?.processingTypeDetails?.validityDate?.message}
                  />
                </View>
              </View>
            </View>
          )}

          {index === fields.length - 1 && (
            <View style={style.addButtonContainer}>
              <OLMSButton
                title="+ Add New"
                onPress={() =>
                  append({
                    address: {
                      doorNo: '',
                      location: '',
                      district: '',
                      mmc: '',
                      vtc: '',
                      pinCode: '',
                      coordinates: '',
                      subDivision: '',
                      state: 'Andhra Pradesh',
                      isOutsideAp: false,
                    },
                    processingTypeDetails: {
                      type: undefined,
                      apsscaNumber: '',
                      validityDate: undefined,
                    },
                  })
                }
                buttonSizeStyle={style.addButton}
                buttonStyle={style.previewButton}
              />
            </View>
          )}
        </View>
      );
    });

  const renderDocumentBox = () => (
    <View>
      {Object.entries(InclusionOfProcessingUnitDocs).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`inclusionOfProcessingUnit.requiredDocs.${key as keyof RequiredDocsForProcessingUnit}`}
            label={key}
            handleSelectFile={(upload) =>
              handleDocumentUpload(key as keyof RequiredDocsForProcessingUnit, upload)
            }
            handleRemoveFile={(name) =>
              handleRemove(key as keyof RequiredDocsForProcessingUnit, name)
            }
            errorMessage={
              errors.inclusionOfProcessingUnit?.requiredDocs?.[
                key as keyof RequiredDocsForProcessingUnit
              ]?.message
            }
          />
        </View>
      ))}
    </View>
  );

  const handlePrevious = () => {
    prevStep();
  };

  const handleNext = (data: Partial<DistrictAmendmentType>) => {
    nextStep(data);
  };

  return (
    <>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.storageUnits.title}
        </Text>
        <Text style={{ color: 'red' }}>*</Text>
      </View>
      {renderProcessingAddress()}
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>Inclusion of Processing Unit</Text>
      {renderDocumentBox()}
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleNext)}
          rightIcon="chevron-forward"
        //   disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </>
  );
};

const style = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  insideAddress: {
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addButton: {
    width: 150,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  radioContainer: {
    marginBottom: 15,
  },
  radioLabel: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_dark_teal,
    marginBottom: 8,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    backgroundColor: theme.colors.olms_primary_white,
    flex: 1,
    marginHorizontal: 4,
  },
  selectedRadio: {
    borderColor: theme.colors.olms_primary,
    backgroundColor: theme.colors.olms_light_gray_4,
  },
  unselectedRadio: {
    borderColor: theme.colors.olms_light_gray,
    backgroundColor: theme.colors.olms_primary_white,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRadioCircle: {
    borderColor: theme.colors.olms_primary,
    backgroundColor: theme.colors.olms_primary,
  },
  unSelectedRadioCircle: {
    borderColor: theme.colors.olms_light_gray,
    backgroundColor: theme.colors.olms_primary_white,
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.olms_primary_white,
  },
  radioText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '500',
  },
  selectedRadioText: {
    color: theme.colors.olms_primary,
  },
  unSelectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
  processingDetailsContainer: {
    marginTop: 15,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputHalf: {
    flex: 1,
    marginHorizontal: 4,
  },
});

export default InclusionProcessingUnit;
