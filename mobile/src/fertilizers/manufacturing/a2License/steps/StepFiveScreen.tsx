import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { DetailsOfChemist } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingA2LicenseFormData } from '../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { Messages } from '../../../../../shared/utilities/messages';
import { usePreview } from '../../../../composable/Pdf';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import PreviewCheck from '../../../../shared/components/OLMSPreviewCheck';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import { theme } from '../../../../theme/core';
import { chemistDetails } from '../../../../../shared/validation/validation-schema';
import OLMSCheckbox from '../../../../shared/components/OLMSCheckbox';
import { otherStates } from '../../../../../shared/locations/statesWithoutAP.json';
import OLMSAddressFieldComponent from '../../../../shared/components/OLMSAddressFieldComponent';
import { LegacyFertilizerDetails } from '../../../../../shared/interfaces/legacy/legacy.interface';

interface StepProps {
  nextStep: (data: FertilizersManufacturingA2LicenseFormData) => void;
  prevStep: () => void;
  fertilizersApplication?: FertilizerManufacturingA2LicenseApplication | LegacyFertilizerDetails; 
}

const StepFiveScreen: React.FC<StepProps> = ({ nextStep, prevStep, fertilizersApplication }) => {
  const [pdfBytes, setPdfBytes] = useState<{ [key: number]: Uint8Array | null }>({});
  const { FertilizersChemistPreview } = usePreview();

  const getDefaultValues = () => {
    // Safely get the persons array or default to empty array
    const persons = (fertilizersApplication?.formData as FertilizersManufacturingA2LicenseFormData)?.chemistDetails || {};

    // Convert the object to an array of values
    const personsArray = Object.values(persons) as DetailsOfChemist[];

    // If there are no persons in the application data, return one empty person
    if (personsArray.length === 0) {
      return {
        chemistDetails: [
          {
            detailsOfChemist: {
              name: '',
              fatherName: '',
              age: undefined,
              mobileNumber: '',
              designation: '',
              qualification: '',
              email: '',
            },
            presentChemistAddress: {
              doorNo: '',
              location: '',
              vtc: '',
              mmc: '',
              subDivision: '',
              district: '',
              state: 'Andhra Pradesh',
              pinCode: '',
              jurisdiction: undefined,
              coordinates: '',
              isOutsideAp: false,
            },
            permanentChemistAddress: {
              doorNo: '',
              location: '',
              vtc: '',
              mmc: '',
              subDivision: '',
              district: '',
              state: 'Andhra Pradesh',
              pinCode: '',
              jurisdiction: undefined,
              coordinates: '',
              isOutsideAp: false,
            },
            isSameAddress: false,
          },
        ],
      };
    }

    return {
      chemistDetails: personsArray.map((person) => ({
        detailsOfChemist: {
          name: person.detailsOfChemist?.name || '',
          fatherName: person.detailsOfChemist?.fatherName || '',
          age: person.detailsOfChemist?.age || undefined,
          mobileNumber: person.detailsOfChemist?.mobileNumber || '',
          designation: person.detailsOfChemist?.designation || '',
          qualification: person.detailsOfChemist?.qualification || '',
          email: person.detailsOfChemist?.email || '',
        },
        presentChemistAddress: {
          doorNo: person.presentChemistAddress?.doorNo || '',
          location: person.presentChemistAddress?.location || '',
          vtc: person.presentChemistAddress?.vtc || '',
          mmc: person.presentChemistAddress?.mmc || '',
          subDivision: person.presentChemistAddress?.subDivision || '',
          district: person.presentChemistAddress?.district || '',
          state: person.presentChemistAddress?.state || 'Andhra Pradesh',
          pinCode: person.presentChemistAddress?.pinCode || '',
          jurisdiction: person.presentChemistAddress?.jurisdiction || undefined,
          coordinates: person.presentChemistAddress?.coordinates || '',
          isOutsideAp: person.presentChemistAddress?.isOutsideAp || false,
        },
        permanentChemistAddress: {
          doorNo: person.permanentChemistAddress?.doorNo || '',
          location: person.permanentChemistAddress?.location || '',
          vtc: person.permanentChemistAddress?.vtc || '',
          mmc: person.permanentChemistAddress?.mmc || '',
          subDivision: person.permanentChemistAddress?.subDivision || '',
          district: person.permanentChemistAddress?.district || '',
          state: person.permanentChemistAddress?.state || 'Andhra Pradesh',
          pinCode: person.permanentChemistAddress?.pinCode || '',
          jurisdiction: person.permanentChemistAddress?.jurisdiction || undefined,
          coordinates: person.permanentChemistAddress?.coordinates || '',
          isOutsideAp: person.permanentChemistAddress?.isOutsideAp || false,
        },
        isSameAddress: person.isSameAddress || false,
      })),
    };
  };

  const _defaultValues: Partial<FertilizersManufacturingA2LicenseFormData> = getDefaultValues();
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
    getValues,
    trigger,
  } = useForm({
    resolver: zodResolver(chemistDetails),
    defaultValues: _defaultValues,
    mode: 'all',
  });

  // console.log("Form defaults:", _defaultValues.chemistDetails);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'chemistDetails',
  });

  const handleNext = (data: any) => {
    // console.log('Form data:', data);
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleAddChemist = () => {
    const allFieldsFilled = isChemistValid(fields.length - 1);
    if (fields.length > 0 && !allFieldsFilled) {
      Alert.alert('Please complete current chemist details before adding new');
      return;
    }
    append({
      detailsOfChemist: {
        name: '',
        fatherName: '',
        age: undefined,
        qualification: '',
        designation: '',
        mobileNumber: '',
        email: '',
      },
      presentChemistAddress: {
        doorNo: '',
        location: '',
        vtc: '',
        mmc: '',
        district: '',
        subDivision: '',
        state: 'Andhra Pradesh',
        pinCode: '',
        coordinates: '',
        isOutsideAp: false,
      },
      permanentChemistAddress: {
        doorNo: '',
        location: '',
        vtc: '',
        mmc: '',
        district: '',
        subDivision: '',
        state: 'Andhra Pradesh',
        pinCode: '',
        coordinates: '',
        isOutsideAp: false,
      },
      isSameAddress: false,
    });
  };

  const handleRemoveChemist = (index: number) => {
    if (fields.length > 1) {
      const newPdfBytes = { ...pdfBytes };
      delete newPdfBytes[index];
      setPdfBytes(newPdfBytes);

      remove(index);
    }
  };
  const handleOutsideAPToggle = (index: number, value: boolean) => {
    setValue(`chemistDetails.${index}.permanentChemistAddress.isOutsideAp`, value);
  };

  const isChemistValid = (index: number): boolean => {
    const chemist = getValues(`chemistDetails.${index}`);
    if (!chemist) return false;

    return (
      !!chemist.detailsOfChemist?.name?.trim() &&
      !!chemist.detailsOfChemist?.fatherName?.trim() &&
      !!chemist.detailsOfChemist?.age &&
      !!chemist.detailsOfChemist?.qualification?.trim() &&
      !!chemist.detailsOfChemist?.designation?.trim() &&
      chemist.detailsOfChemist?.mobileNumber?.trim()?.length === 10 &&
      !!chemist.detailsOfChemist?.email?.trim() &&
      !!chemist.presentChemistAddress?.doorNo?.trim() &&
      !!chemist.presentChemistAddress?.vtc?.trim() &&
      !!chemist.presentChemistAddress?.mmc?.trim() &&
      !!chemist.presentChemistAddress?.subDivision?.trim() &&
      !!chemist.presentChemistAddress?.district?.trim() &&
      chemist.presentChemistAddress?.pinCode?.trim()?.length === 6 &&
      !!chemist.permanentChemistAddress?.doorNo?.trim() &&
      !!chemist.permanentChemistAddress?.vtc?.trim() &&
      !!chemist.permanentChemistAddress?.subDivision?.trim() &&
      !!chemist.permanentChemistAddress?.mmc?.trim() &&
      !!chemist.permanentChemistAddress?.district?.trim() &&
      chemist.permanentChemistAddress?.pinCode?.trim()?.length === 6
    );
  };

  const handlePreview = async (index: number) => {
    const isValid = isChemistValid(index);
    if (!isValid) {
      Alert.alert('Please fill all required fields for this person before preview');
      return;
    }

    try {
      const personData = getValues(`chemistDetails.${index}`);
      if (personData) {
        const res = await FertilizersChemistPreview(personData);
        setPdfBytes((prev) => ({
          ...prev,
          [index]: res,
        }));
      }
    } catch (error) {
      console.error('Error generating preview:', error);
      Alert.alert('Error generating preview');
    }
  };

  const generateFileName = (index: number) => {
    const chemist = getValues(`chemistDetails.${index}`);
    return `Chemist_${chemist.detailsOfChemist?.name || `Chemist_${index + 1}`}.pdf`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        <View style={styles.textContainer}>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>Details of Chemist</Text>
            <Text style={styles.requiredIcon}>*</Text>
          </View>
        </View>

        {fields.map((field, index) => (
          <View key={field.id} style={styles.chemistContainer}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.subHeader}>Chemist detail {index + 1}</Text>

              {fields.length > 1 && index !== 0 && (
                <TouchableOpacity
                  onPress={() =>
                    confirmDelete(`Are you sure you want to delete this chemist?`, () =>
                      handleRemoveChemist(index),
                    )
                  }>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                  />
                </TouchableOpacity>
              )}
            </View>
            <OLMSInputField
              label="Full name of Chemist"
              control={control}
              name={`chemistDetails.${index}.detailsOfChemist.name`}
              errorMessage={errors.chemistDetails?.[index]?.detailsOfChemist?.name?.message}
            />

            <OLMSInputField
              label="Chemist’s father’s name"
              control={control}
              name={`chemistDetails.${index}.detailsOfChemist.fatherName`}
              errorMessage={errors.chemistDetails?.[index]?.detailsOfChemist?.fatherName?.message}
            />

            <OLMSInputField
              label="Chemist’s age"
              control={control}
              name={`chemistDetails.${index}.detailsOfChemist.age`}
              keyboardType="numeric"
              errorMessage={errors.chemistDetails?.[index]?.detailsOfChemist?.age?.message}
            />

            <OLMSInputField
              label="Qualification"
              control={control}
              name={`chemistDetails.${index}.detailsOfChemist.qualification`}
              errorMessage={errors.chemistDetails?.[index]?.detailsOfChemist?.qualification?.message}
            />

            <OLMSInputField
              label="Designation"
              control={control}
              name={`chemistDetails.${index}.detailsOfChemist.designation`}
              errorMessage={errors.chemistDetails?.[index]?.detailsOfChemist?.designation?.message}
            />

            <OLMSInputField
              label="Mobile Number"
              control={control}
              maxlength={10}
              name={`chemistDetails.${index}.detailsOfChemist.mobileNumber`}
              keyboardType="phone-pad"
              errorMessage={errors.chemistDetails?.[index]?.detailsOfChemist?.mobileNumber?.message}
            />

            <OLMSInputField
              label="Email"
              control={control}
              name={`chemistDetails.${index}.detailsOfChemist.email`}
              keyboardType="email-address"
              errorMessage={errors.chemistDetails?.[index]?.detailsOfChemist?.email?.message}
            />
            <OLMSAddressField
              control={control}
              namePrefix={`chemistDetails.${index}.presentChemistAddress`}
              errors={errors.chemistDetails?.[index]?.presentChemistAddress}
              isState={true}
              title="Present Address of Chemist"
              onAddressSelect={(data) => {
                setValue(
                  `chemistDetails.${index}.presentChemistAddress.coordinates`,
                  data?.coordinates,
                );
                trigger(`chemistDetails.${index}.presentChemistAddress.coordinates`);
              }}
              isGeo={true}
            />

            {/* <Text style={styles.sectionHeader}>Permanent Address of Chemist</Text> */}
            <View style={styles.textContainer}>
              <View style={styles.textView}>
                <Text style={styles.subtitle}>Permanent address of Person Chemist</Text>
                <Text style={styles.requiredIconCenter}>*</Text>
              </View>
            </View>

            <Controller
              name={`chemistDetails.${index}.isSameAddress`}
              control={control}
              render={({ field: { value, onChange } }) => (
                <OLMSCheckbox
                  text="Same as Present Address"
                  checked={value ?? false}
                  onChange={(checked) => {
                    onChange(checked);
                    if (checked) {
                      setValue(
                        `chemistDetails.${index}.permanentChemistAddress.isOutsideAp`,
                        false,
                        { shouldValidate: true },
                      );
                      // grab the present address object
                      const present = getValues(`chemistDetails.${index}.presentChemistAddress`);
                      // overwrite the permanent address to match
                      setValue(`chemistDetails.${index}.permanentChemistAddress`, present, {
                        shouldValidate: true,
                      });
                    } else {
                      // When unchecked: _clear_ the permanent address fields
                      setValue(
                        `chemistDetails.${index}.permanentChemistAddress`,
                        {
                          doorNo: '',
                          location: '',
                          vtc: '',
                          mmc: '',
                          subDivision: '',
                          district: '',
                          state: 'Andhra Pradesh',
                          pinCode: '',
                          jurisdiction: undefined,
                          coordinates: '',
                          isOutsideAp: false,
                        },
                        { shouldValidate: true },
                      );
                    }
                  }}
                />
              )}
            />
            <OLMSCheckbox
              text="Address is outside of AP State"
              checked={
                watch(`chemistDetails.${index}.permanentChemistAddress.isOutsideAp`) ?? false
              }
              onChange={(checked: boolean) => {
                if (checked) {
                  setValue(`chemistDetails.${index}.isSameAddress`, false, {
                    shouldValidate: true,
                  });
                  setValue(`chemistDetails.${index}.permanentChemistAddress.vtc`, '', {
                    shouldValidate: true,
                  });
                  setValue(`chemistDetails.${index}.permanentChemistAddress.mmc`, '', {
                    shouldValidate: true,
                  });
                  setValue(`chemistDetails.${index}.permanentChemistAddress.subDivision`, '', {
                    shouldValidate: true,
                  });
                  setValue(`chemistDetails.${index}.permanentChemistAddress.district`, '', {
                    shouldValidate: true,
                  });
                  setValue(`chemistDetails.${index}.permanentChemistAddress.state`, '', {
                    shouldValidate: true,
                  });
                  setValue(`chemistDetails.${index}.permanentChemistAddress.pinCode`, '', {
                    shouldValidate: true,
                  });
                }
                handleOutsideAPToggle(index, checked);
              }}
            />

            {watch(`chemistDetails.${index}.permanentChemistAddress.isOutsideAp`) ? (
              <>
                <OLMSAddressFieldComponent
                  control={control}
                  namePrefix={`chemistDetails.${index}.permanentChemistAddress`}
                  errors={errors.chemistDetails?.[index]?.permanentChemistAddress}
                  isState={true}
                  onAddressSelect={(data) => {
                    setValue(
                      `chemistDetails.${index}.permanentChemistAddress.coordinates`,
                      data?.coordinates,
                    );
                    trigger(`chemistDetails.${index}.permanentChemistAddress.coordinates`);
                  }}
                  isGeo={true}
                />
              </>
            ) : (
              <OLMSAddressFieldComponent
                control={control}
                namePrefix={`chemistDetails.${index}.permanentChemistAddress`}
                errors={errors.chemistDetails?.[index]?.permanentChemistAddress}
                isState={true}
                onAddressSelect={(data) => {
                  setValue(
                    `chemistDetails.${index}.permanentChemistAddress.coordinates`,
                    data?.coordinates,
                  );
                  trigger(`chemistDetails.${index}.permanentChemistAddress.coordinates`);
                }}
                isGeo={true}
              />
            )}

            {index === fields.length - 1 && (
              <OLMSButton
                title="Add Chemist"
                onPress={handleAddChemist}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
                disabled={!isChemistValid(fields.length - 1)}
              />
            )}
          </View>
        ))}

        <View style={styles.docsSection}>
          <Text style={styles.docsText}>
            Fill in the data, download the document, sign it, and upload it in the checklist
            section.
          </Text>
          {fields.map(
            (_, index) =>
              isChemistValid(index) && (
                <PreviewCheck
                  key={index}
                  text={`Download Document for Chemist ${index + 1}`}
                  onPress={() => handlePreview(index)}
                  pdfBytes={pdfBytes[index]}
                  fileName={generateFileName(index)}
                />
              ),
          )}
        </View>
        <View style={styles.buttonContainer}>
          <OLMSButton
            title={Messages.DisplayMessages.prev}
            onPress={handlePrevious}
            isPrev={true}
            leftIcon="chevron-back"
            buttonSizeStyle={styles.buttonSize}
            buttonStyle={styles.buttonText}
            linearColors={['#fff', '#fff']}
          />
          <OLMSFButton
            title={Messages.DisplayMessages.next}
            onPress={handleSubmit(handleNext, (errors) => {
              console.log('Validation errors:', errors);
            })}
            rightIcon="chevron-forward"
            buttonSizeStyle={styles.buttonSize}
            buttonStyle={styles.nextButton}
            isValid={isValid}
          />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formContainer: {
    padding: 20,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 20,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginLeft: 5,
    marginBottom: 25,
    flexDirection: 'row',
  },
  requiredIconCenter: {
    color: theme.colors.olms_error_red,
    flexDirection: 'row',
    marginLeft: 5,
    marginBottom: 5,
  },
  subHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 15,
    marginTop: 10,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 15,
    marginBottom: 10,
  },
  chemistContainer: {
    backgroundColor: theme.colors.olms_light_white,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 5,
    padding: 15,
    marginBottom: 20,
    position: 'relative',
  },
  sameAddressButtonContainer: {
    marginVertical: 10,
    flexDirection: 'row',
  },
  sameAddressButtonActive: {
    // backgroundColor: theme.colors.olms_light_gray_2,
    width: 200,
    height: 45,
    borderRadius: 5,
    color: '#fff',
  },
  checkboxContainer: {
    marginTop: 10,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: theme.colors.olms_primary_black,
    borderColor: theme.colors.olms_primary_black,
  },
  checkmark: {
    color: '#fff',
    fontSize: 12,
  },
  checkboxLabel: {
    fontSize: 14,
  },
  removeButton: {
    marginTop: 10,
  },
  docsSection: {
    marginTop: 20,
    marginBottom: 30,
  },
  docsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  buttonSize: {
    width: 120,
  },
  buttonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
  },
  nextButton: {
    // backgroundColor: theme.colors.olms_success_green,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
  },
  nextButtonDisabled: {
    backgroundColor: theme.colors.olms_error_red,
  },
  nextButtonValid: {
    backgroundColor: '#4CAF50',
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButton: {
    marginTop: 10,
    width: 250,
    marginLeft: 50,
  },
  addButtonActive: {
    // backgroundColor: theme.colors.olms_success_green,
    // color: theme.colors.olms_primary_white,
  },
  addButtonDisabled: {
    // backgroundColor: theme.colors.olms_light_gray,
    // color: theme.colors.olms_primary_black,
  },
  nextButtonValid1: {
    // backgroundColor: theme.colors.olms_success_green,
    color: theme.colors.olms_primary_white,
  },
  nextButtonDisabled1: {
    backgroundColor: theme.colors.olms_error_red,
    color: theme.colors.olms_primary_white,
    width: 100,
    height: 45,
    borderRadius: 5,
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
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 20,
  },
  subtitle: {
    fontSize: theme.fontSizes.olms_normal,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 5,
  },
});

export default StepFiveScreen;
