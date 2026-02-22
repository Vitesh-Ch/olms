import React, { useState, useEffect, useMemo } from 'react';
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
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { FertilizersRetailFormData } from '../../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { PersonResponsibleDetails } from '../../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { usePreview } from '../../../../../composable/Pdf';
import { responsiblePerson } from '../../../../../../shared/validation/validation-schema';
import { confirmDelete } from '../../../../../shared/utilities/confirm-delete';
import { theme } from '../../../../../theme/core';
import OLMSInputField from '../../../../../shared/components/OLMSInputField';
import OLMSAddressField from '../../../../../shared/components/OLMSAddressField';
import OLMSCheckbox from '../../../../../shared/components/OLMSCheckbox';
import OLMSSelectField from '../../../../../shared/components/OLMSSelectField';
import OLMSButton from '../../../../../shared/components/OLMSButton';
import PreviewCheck from '../../../../../shared/components/OLMSPreviewCheck';
import { Messages } from '../../../../../../shared/utilities/messages';
import OLMSFButton from '../../../../../shared/components/OLMSFButton';
import { states } from '../../../../../../shared/locations/states.json';
import { FertilizersRenewalData } from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizersRetailRenewalApplication, FertilizersRetailRenewalFormData } from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';

interface StepProps {
  nextStep: (data: FertilizersRetailRenewalFormData) => void;
  prevStep: () => void;
  fertilizersData?: FertilizersRetailRenewalApplication;
}

const StepFour: React.FC<StepProps> = ({ nextStep, prevStep, fertilizersData }) => {
  const [pdfBytes, setPdfBytes] = useState<{ [key: number]: Uint8Array | null }>({});
  const [showModal, setShowModal] = useState(false);
  const [selectedPersonIndex, setSelectedPersonIndex] = useState<number | null>(null);
  const { FertilizersResponsiblePersonPreview } = usePreview();
  // const [sameAddressChecked, setSameAddressChecked] = useState<{ [key: number]: boolean }>({});
  // inside your component, above the return:
  const stateData = states.map((state) => ({
    label: state.label,
    value: state.value,
  }));

  // Replace the _defaultValues initialization with this:
  const getDefaultValues = () => {
    // Safely get the persons array or default to empty array
    const persons = fertilizersData?.renewalFormData?.praposedData?.responsiblePerson || {};

    // Convert the object to an array of values
    const personsArray = Object.values(persons) as PersonResponsibleDetails[];

    // If there are no persons in the application data, return one empty person
    if (personsArray.length === 0) {
      return {
        praposedData:{
          responsiblePerson: [
            {
              personResponsibleDetails: {
                name: '',
                fatherName: '',
                age: undefined,
                mobileNumber: '',
                designation: '',
                qualification: '',
                email: '',
              },
              presentAddressOfResponsiblePerson: {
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
              permanentAddressOfresponsiblePersons: {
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
        },
        
      };
    }
    return {
      praposedData: {
      responsiblePerson: personsArray.map((person) => ({
        personResponsibleDetails: {
          name: person.personResponsibleDetails?.name || '',
          fatherName: person.personResponsibleDetails?.fatherName || '',
          age: person.personResponsibleDetails?.age || undefined,
          mobileNumber: person.personResponsibleDetails?.mobileNumber || '',
          designation: person.personResponsibleDetails?.designation || '',
          qualification: person.personResponsibleDetails?.qualification || '',
          email: person.personResponsibleDetails?.email || '',
        },
        presentAddressOfResponsiblePerson: {
          doorNo: person.presentAddressOfResponsiblePerson?.doorNo || '',
          location: person.presentAddressOfResponsiblePerson?.location || '',
          vtc: person.presentAddressOfResponsiblePerson?.vtc || '',
          mmc: person.presentAddressOfResponsiblePerson?.mmc || '',
          subDivision: person.presentAddressOfResponsiblePerson?.subDivision || '',
          district: person.presentAddressOfResponsiblePerson?.district || '',
          state: person.presentAddressOfResponsiblePerson?.state || 'Andhra Pradesh',
          pinCode: person.presentAddressOfResponsiblePerson?.pinCode || '',
          jurisdiction: person.presentAddressOfResponsiblePerson?.jurisdiction || undefined,
          coordinates: person.presentAddressOfResponsiblePerson?.coordinates || '',
          isOutsideAp: person.presentAddressOfResponsiblePerson?.isOutsideAp || false,
        },
        permanentAddressOfresponsiblePersons: {
          doorNo: person.permanentAddressOfresponsiblePersons?.doorNo || '',
          location: person.permanentAddressOfresponsiblePersons?.location || '',
          vtc: person.permanentAddressOfresponsiblePersons?.vtc || '',
          mmc: person.permanentAddressOfresponsiblePersons?.mmc || '',
          subDivision: person.permanentAddressOfresponsiblePersons?.subDivision || '',
          district: person.permanentAddressOfresponsiblePersons?.district || '',
          state: person.permanentAddressOfresponsiblePersons?.state || 'Andhra Pradesh',
          pinCode: person.permanentAddressOfresponsiblePersons?.pinCode || '',
          jurisdiction: person.permanentAddressOfresponsiblePersons?.jurisdiction || undefined,
          coordinates: person.permanentAddressOfresponsiblePersons?.coordinates || '',
          isOutsideAp: person.permanentAddressOfresponsiblePersons?.isOutsideAp || false,
        },
        isSameAddress: person.isSameAddress || false,
      })),
    },
    };
  };

  const _defaultValues: Partial<FertilizersRetailRenewalFormData> = getDefaultValues();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
    getValues,
    trigger,
  } = useForm({
    resolver: zodResolver(responsiblePerson),
    defaultValues: _defaultValues,
    mode: 'all',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'praposedData.responsiblePerson',
  });

  const watchedValues = watch();

  const handleNext = (data: any) => {
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleAddPerson = () => {
    const allFieldsFilled = isPersonValid(fields.length - 1);
    if (fields.length > 0 && !allFieldsFilled) {
      Alert.alert('Please complete current person details before adding new');
      return;
    }
    append({
      personResponsibleDetails: {
        name: '',
        fatherName: '',
        age: undefined,
        mobileNumber: '',
        designation: '',
        qualification: '',
        email: '',
      },
      presentAddressOfResponsiblePerson: {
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
      permanentAddressOfresponsiblePersons: {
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
    });
  };

  const handleRemovePerson = (index: number) => {
    if (fields.length > 1) {
      // Remove the PDF data for this person if it exists
      const newPdfBytes = { ...pdfBytes };
      delete newPdfBytes[index];
      setPdfBytes(newPdfBytes);

      remove(index);
    }
  };

  const handleSameAddressToggle = (index: number) => {
    // flip the form boolean
    const current = getValues(`praposedData.responsiblePerson.${index}.isSameAddress`);
    const next = !current;
    setValue(`praposedData.responsiblePerson.${index}.isSameAddress`, next, { shouldValidate: true });

    if (next) {
      // copy present → permanent
      const present = getValues(`praposedData.responsiblePerson.${index}.presentAddressOfResponsiblePerson`);
      setValue(
        `praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons`,
        { ...present },
        { shouldValidate: true },
      );
    } else {
      // clear permanent
      setValue(
        `praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons`,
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
  };

  const handleOutsideAPToggle = (index: number, value: boolean) => {
    setValue(`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`, value);
  };

  const isPersonValid = (index: number): boolean => {
    const person = getValues(`praposedData.responsiblePerson.${index}`);
    if (!person) return false;

    return (
      !!person.personResponsibleDetails?.name?.trim() &&
      !!person.personResponsibleDetails?.fatherName?.trim() &&
      !!person.personResponsibleDetails?.age &&
      !!person.personResponsibleDetails?.qualification?.trim() &&
      !!person.personResponsibleDetails?.designation?.trim() &&
      person.personResponsibleDetails?.mobileNumber?.trim()?.length === 10 &&
      !!person.personResponsibleDetails?.email?.trim() &&
      !!person.presentAddressOfResponsiblePerson?.doorNo?.trim() &&
      !!person.presentAddressOfResponsiblePerson?.vtc?.trim() &&
      !!person.presentAddressOfResponsiblePerson?.mmc?.trim() &&
      !!person.presentAddressOfResponsiblePerson?.district?.trim() &&
      person.presentAddressOfResponsiblePerson?.pinCode?.trim()?.length === 6 &&
      !!person.permanentAddressOfresponsiblePersons?.doorNo?.trim() &&
      !!person.permanentAddressOfresponsiblePersons?.vtc?.trim() &&
      !!person.permanentAddressOfresponsiblePersons?.mmc?.trim() &&
      !!person.permanentAddressOfresponsiblePersons?.district?.trim() &&
      person.permanentAddressOfresponsiblePersons?.pinCode?.trim()?.length === 6
    );
  };

  const handlePreview = async (index: number) => {
    const isValid = isPersonValid(index);
    if (!isValid) {
      Alert.alert('Please fill all required fields for this person before preview');
      return;
    }
    try {
      const personData = getValues(`praposedData.responsiblePerson.${index}`);
      const res = await FertilizersResponsiblePersonPreview(personData);
      setPdfBytes((prev) => ({ ...prev, [index]: res }));
      setSelectedPersonIndex(index);
      setShowModal(true);
    } catch (error) {
      console.error('Error generating preview:', error);
      Alert.alert('Error generating preview');
    }
  };

  const generateFileName = (index: number) => {
    const person = getValues(`praposedData.responsiblePerson.${index}`);
    return `ResponsiblePerson_${person.personResponsibleDetails?.name || `Person_${index + 1}`}.pdf`;
  };

  const currentPdfBytes = useMemo<Uint8Array | undefined>(() => {
    if (selectedPersonIndex === null) return undefined;
    return pdfBytes[selectedPersonIndex] || undefined;
  }, [pdfBytes, selectedPersonIndex]);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.header}>
          Details of Person responsible for Legal matters as per FCO 1985
          <Text style={styles.requiredIcon}>*</Text>
        </Text>

        {fields.map((field, index) => (
          <View key={field.id} style={styles.personContainer}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.subHeader}>Person responsible {index + 1}</Text>

              {fields.length > 1 && (
                <TouchableOpacity
                  onPress={() =>
                    confirmDelete(`Are you sure you want to delete this person?`, () =>
                      handleRemovePerson(index),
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
              label="Full name of Person responsible"
              control={control}
              name={`praposedData.responsiblePerson.${index}.personResponsibleDetails.name`}
              errorMessage={
                errors.praposedData?.responsiblePerson?.[index]?.personResponsibleDetails?.name?.message
              }
            />

            <OLMSInputField
              label="Person responsible’s father’s name"
              control={control}
              name={`praposedData.responsiblePerson.${index}.personResponsibleDetails.fatherName`}
              errorMessage={
                errors.praposedData?.responsiblePerson?.[index]?.personResponsibleDetails?.fatherName?.message
              }
            />

            <OLMSInputField
              label="Person responsible’s age"
              control={control}
              name={`praposedData.responsiblePerson.${index}.personResponsibleDetails.age`}
              keyboardType="numeric"
              errorMessage={
                errors.praposedData?.responsiblePerson?.[index]?.personResponsibleDetails?.age?.message
              }
            />

            <OLMSInputField
              label="Qualification"
              control={control}
              name={`praposedData.responsiblePerson.${index}.personResponsibleDetails.qualification`}
              errorMessage={
                errors.praposedData?.responsiblePerson?.[index]?.personResponsibleDetails?.qualification?.message
              }
            />

            <OLMSInputField
              label="Designation"
              control={control}
              name={`praposedData.responsiblePerson.${index}.personResponsibleDetails.designation`}
              errorMessage={
                errors.praposedData?.responsiblePerson?.[index]?.personResponsibleDetails?.designation?.message
              }
            />

            <OLMSInputField
              label="Mobile Number"
              control={control}
              name={`praposedData.responsiblePerson.${index}.personResponsibleDetails.mobileNumber`}
              keyboardType="phone-pad"
              errorMessage={
                errors.praposedData?.responsiblePerson?.[index]?.personResponsibleDetails?.mobileNumber?.message
              }
            />

            <OLMSInputField
              label="Email"
              control={control}
              name={`praposedData.responsiblePerson.${index}.personResponsibleDetails.email`}
              keyboardType="email-address"
              errorMessage={
                errors.praposedData?.responsiblePerson?.[index]?.personResponsibleDetails?.email?.message
              }
            />
            <OLMSAddressField
              control={control}
              namePrefix={`praposedData.responsiblePerson.${index}.presentAddressOfResponsiblePerson`}
              errors={errors.praposedData?.responsiblePerson?.[index]?.presentAddressOfResponsiblePerson}
              isState={true}
              onAddressSelect={(data) => {
                setValue(
                  `praposedData.responsiblePerson.${index}.presentAddressOfResponsiblePerson.coordinates`,
                  data?.coordinates,
                );
                trigger(`praposedData.responsiblePerson.${index}.presentAddressOfResponsiblePerson.coordinates`);
              }}
              isGeo={true}
              title="Present address of Person responsible"
            />
            <View style={styles.textContainer}>
              <View style={styles.textView}>
                <Text style={styles.fieldsheader}>Permanent address of Person responsible </Text>
                <Text style={styles.requiredIcon}>*</Text>
              </View>
            </View>

            {/* <View style={styles.sameAddressButtonContainer}>
                            <OLMSButton
                                title="Same as Present Address"
                                onPress={() => handleSameAddressToggle(index)}
                                buttonStyle={styles.sameAddressButtonActive}
                            />
                        </View> */}
            <OLMSCheckbox
              text="Same as Present Address"
              checked={watch(`praposedData.responsiblePerson.${index}.isSameAddress`) ?? false}
              onChange={() => handleSameAddressToggle(index)}
            />
            {/* <View style={styles.checkboxContainer}>
                            <TouchableOpacity
                                style={styles.checkbox}
                                onPress={() => handleOutsideAPToggle(index, !watch(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`))}
                            >
                                <View style={[styles.checkboxBox, watch(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`) && styles.checkboxChecked]}>
                                    {watch(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`) && <Text style={styles.checkmark}>✓</Text>}
                                </View>
                                <Text style={styles.checkboxLabel}>Address is outside of AP State</Text>
                            </TouchableOpacity>
                        </View> */}
            <OLMSCheckbox
              text="Address is outside of AP State"
              checked={
                watch(
                  `praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`,
                ) ?? false
              }
              onChange={(checked: boolean) => handleOutsideAPToggle(index, checked)}
            />
            {watch(
              `praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`,
            ) ? (
              <>
                <OLMSInputField
                  label="Door No"
                  control={control}
                  name={`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.doorNo`}
                  errorMessage={
                    errors.praposedData?.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.doorNo
                      ?.message
                  }
                />
                <OLMSInputField
                  label="Location"
                  control={control}
                  name={`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.location`}
                  errorMessage={
                    errors.praposedData?.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons
                      ?.location?.message
                  }
                />
                <OLMSInputField
                  label="City/Village"
                  control={control}
                  name={`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.vtc`}
                  errorMessage={
                    errors.praposedData?.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.vtc
                      ?.message
                  }
                />
                <OLMSInputField
                  label="Mandal"
                  control={control}
                  name={`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.mmc`}
                  errorMessage={
                    errors.praposedData?.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.mmc
                      ?.message
                  }
                />
                <OLMSInputField
                  label="District"
                  control={control}
                  name={`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.district`}
                  errorMessage={
                    errors.praposedData?.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons
                      ?.district?.message
                  }
                />
                <OLMSSelectField
                  label="State"
                  data={stateData}
                  control={control}
                  name={`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.state`}
                  errorMessage={
                    errors.praposedData?.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.state
                      ?.message
                  }
                />
                <OLMSInputField
                  label="Pincode"
                  control={control}
                  name={`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.pinCode`}
                  keyboardType="numeric"
                  errorMessage={
                    errors.praposedData?.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.pinCode
                      ?.message
                  }
                />
              </>
            ) : (
              <OLMSAddressField
                control={control}
                namePrefix={`praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons`}
                errors={errors.praposedData?.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons}
                isState={false}
                onAddressSelect={(data) => {
                  setValue(
                    `praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.coordinates`,
                    data?.coordinates,
                  );
                  trigger(
                    `praposedData.responsiblePerson.${index}.permanentAddressOfresponsiblePersons.coordinates`,
                  );
                }}
                isGeo={true}
              />
            )}

            {index === fields.length - 1 && (
              <OLMSButton
                title="Add Person Responsible"
                onPress={handleAddPerson}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
                disabled={!isPersonValid(fields.length - 1)}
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
              isPersonValid(index) && (
                <PreviewCheck
                  key={index}
                  text={`Download Document for Person ${index + 1}`}
                  onPress={() => handlePreview(index)}
                  // pdfBytes={pdfBytes[index] || null}
                  pdfBytes={currentPdfBytes}
                  fileName={generateFileName(index)}
                  pdfBase64Input={undefined}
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
          {/* <OLMSButton
                        title={Messages.DisplayMessages.next}
                        onPress={handleSubmit(handleNext, (errors) => {
                            console.log('Validation errors:', errors);
                        })}
                        rightIcon="chevron-forward"
                        buttonSizeStyle={styles.buttonSize}
                        buttonStyle={[
                            styles.nextButton,
                            isValid ? styles.nextButtonValid1 : styles.nextButtonDisabled1,
                        ]}
                        
                    /> */}
          <OLMSFButton
            title={Messages.DisplayMessages.next}
            onPress={handleSubmit(handleNext, (errors) => {
              console.log('Validation errors:', errors);
            })}
            rightIcon="chevron-forward"
            buttonSizeStyle={styles.buttonSize}
            buttonStyle={styles.buttonText}
            // isValid={isValid}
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
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 20,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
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
  personContainer: {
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
  sameAddressButton: {
    backgroundColor: theme.colors.olms_light_gray_2,
    color: '#fff',
  },
  sameAddressButtonActive: {
    backgroundColor: theme.colors.olms_light_gray_2,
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
  fieldsheader: {
    fontSize: theme.fontSizes.olms_normal,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default StepFour;
