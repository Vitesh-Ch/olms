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
import { useForm, useFieldArray, Controller, useWatch } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { PersonResponsibleDetails } from '../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { Messages } from '../../../../shared/utilities/messages';

import { usePreview } from '../../../composable/Pdf';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import PreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { theme } from '../../../theme/core';
import OLMSCheckbox from '../../../shared/components/OLMSCheckbox';
import { ageValidation, fullnameValidation, mobileNumberValidation, nameValidation, responsiblePerson } from '../../../../shared/validation/validation-schema';
import { otherStates } from '../../../../shared/locations/statesWithoutAP.json';
import { FertilizersRetailFormData, RetailLicenseType } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerRetailApplication } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { z } from 'zod';
import { Applicant } from '../../../../shared/interfaces/applicant/Applicant.interface';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import OLMSRadioGroup from '../../../shared/components/OLMSRadioGroup';
import { LegacyFertilizerDetails } from '../../../../shared/interfaces/legacy/legacy.interface';

interface StepProps {
  nextStep: (data: FertilizersRetailFormData) => void;
  prevStep: () => void;
  fertilizersData?: FertilizerRetailApplication| LegacyFertilizerDetails;
  isLegacy?: boolean;
}

const RetailStepFour: React.FC<StepProps> = ({ nextStep, prevStep, fertilizersData, isLegacy = false }) => {
  const [pdfBytes, setPdfBytes] = useState<{ [key: number]: Uint8Array | null }>({});
  const { FertilizersResponsiblePersonPreview } = usePreview();
  const [pdfBase64s, setPdfBase64s] = useState<string[]>([]);
  const outsideAPData = otherStates.map((state) => ({
    label: state.label,
    value: state.value,
  }));

  // Helper function to safely access form data based on isLegacy flag
  const getFormData = () => {
    return isLegacy 
      ? (fertilizersData?.formData as any)
      : fertilizersData?.formData;
  };

  const getDefaultValues = () => {
    const formData = getFormData();
    
    const persons = formData?.responsiblePerson || {};
    console.log('persons: ', persons);
    const applicationDetails = formData?.applicantDetails || {} as Applicant;
    const applicantAddress = formData?.applicantAddress || {} as Address;
    const retailLicenseType = formData?.retailLicenseType;
    const certificate = formData?.responsiblePerson?.[0]?.toApplyCertificate;

    const isPrefillLicenseType =
      retailLicenseType === RetailLicenseType.PRIVATE_RETAIL ||
      retailLicenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY;

    const personsArray = Object.values(persons) as PersonResponsibleDetails[];
    if (personsArray.length === 0) {
      return {
        responsiblePerson: [
          {
            personResponsibleDetails: {
              name: isPrefillLicenseType ? applicationDetails.fullName || '' : '',
              fatherName: isPrefillLicenseType ? applicationDetails.fatherName || '' : '',
              age: isPrefillLicenseType ? applicationDetails.age || undefined : undefined,
              mobileNumber: isPrefillLicenseType ? applicationDetails.mobileNumber || '' : '',
              designation:'',
              qualification:'',
              email: isPrefillLicenseType ? applicationDetails.emailID || '' : '',
            },
            presentAddressOfResponsiblePerson: {
              doorNo: isPrefillLicenseType ? applicantAddress.doorNo || '' : '',
              location: isPrefillLicenseType ? applicantAddress.location || '' : '',
              vtc: isPrefillLicenseType ? applicantAddress.vtc || '' : '',
              mmc: isPrefillLicenseType ? applicantAddress.mmc || '' : '',
              subDivision: isPrefillLicenseType ? applicantAddress.subDivision || '' : '',
              district: isPrefillLicenseType ? applicantAddress.district || '' : '',
              state: isPrefillLicenseType ? applicantAddress.state || 'Andhra Pradesh' : 'Andhra Pradesh',
              pinCode: isPrefillLicenseType ? applicantAddress.pinCode || '' : '',
              coordinates: isPrefillLicenseType ? applicantAddress.coordinates || '' : '',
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
              coordinates: '',
              isOutsideAp: false,
            },
            isSameAddress: false,
            toApplyCertificate: undefined,
          },

        ],
      };
    }
    return {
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
          coordinates: person.presentAddressOfResponsiblePerson?.coordinates || '',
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
        toApplyCertificate: person.toApplyCertificate || false,
      })),
    };
  };

  const _defaultValues: Partial<FertilizersRetailFormData> = getDefaultValues();
  const addressSchema = z.object({
    doorNo: z.string().min(1, 'Door No is required'),
    location: z.string().min(1, 'Location is required'),
    vtc: z.string().min(1, 'City/Village is required'),
    mmc: z.string().min(1, 'Mandal is required'),
    subDivision: z.string().min(1, 'Sub Division is required'),
    district: z.string().min(1, 'District is required'),
    state: z.string().min(1, 'State is required'),
    pinCode: z.string().min(6, 'Pincode must be 6 digits').max(6, 'Pincode must be 6 digits'),
    jurisdiction: z.number().optional(),
    coordinates: z.string().optional(),
    isOutsideAp: z.boolean().optional(),
  }).refine(
    (data) => {
      // If isOutsideAp is true, coordinates can be empty or undefined
      if (data.isOutsideAp) {
        return true;
      }
      // If isOutsideAp is false, coordinates must be non-empty
      return data.coordinates && data.coordinates.trim() !== '';
    },
    {
      message: 'Coordinates are required when address is within AP',
      path: ['coordinates'], // Specify the field to attach the error to
    }
  );

  const chemistQualificationSchema = z.object({
    name: fullnameValidation(),
    fatherName: nameValidation("Father's name"),
    age: ageValidation(),
    mobileNumber: mobileNumberValidation().optional(),
    designation: nameValidation('Designation'),
    qualification: nameValidation('Qualification'),
    experience: z.string().min(1, 'Experience is required').optional(),
    isQualified: z.boolean().optional(),
    email: z.string().email().optional(),
  });
  const personResponsibleDetailsSchema = z.object({
    personResponsibleDetails: chemistQualificationSchema,
    presentAddressOfResponsiblePerson: addressSchema,
    permanentAddressOfresponsiblePersons: addressSchema,
    toApplyCertificate: z.boolean().optional(),
  }).superRefine((data, ctx) => {
    const formData = getFormData();
    
    if (formData?.retailLicenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY) {
      if (data.toApplyCertificate === false) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Can't apply without the certificate",
          path: ['toApplyCertificate'],
        });
      }
    }
  });

  const personResponsibleValidation = z.object({
    responsiblePerson: z.array(personResponsibleDetailsSchema),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
    getValues,
    trigger,
  } = useForm({
    resolver: zodResolver(personResponsibleValidation),
    defaultValues: _defaultValues,
    mode: 'all',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'responsiblePerson',
  });

  const toApplyFor = (index: number) => useWatch({
    control,
    name: `responsiblePerson.${index}.toApplyCertificate`,
  });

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
      const newPdfBytes = { ...pdfBytes };
      delete newPdfBytes[index];
      setPdfBytes(newPdfBytes);
      remove(index);
    }
  };

  const handleSameAddressToggle = (index: number) => {
    const presentAddress = getValues(
      `responsiblePerson.${index}.presentAddressOfResponsiblePerson`,
    );
    setValue(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons`, presentAddress, { shouldValidate: true });
  };

  const handleOutsideAPToggle = (index: number, value: boolean) => {
    setValue(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`, value);
  };

  const isPersonValid = (index: number): boolean => {
    const person = getValues(`responsiblePerson.${index}`);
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
      !!person.presentAddressOfResponsiblePerson?.subDivision?.trim() &&
      !!person.presentAddressOfResponsiblePerson?.district?.trim() &&
      person.presentAddressOfResponsiblePerson?.pinCode?.trim()?.length === 6 &&
      !!person.permanentAddressOfresponsiblePersons?.doorNo?.trim() &&
      !!person.permanentAddressOfresponsiblePersons?.vtc?.trim() &&
      !!person.permanentAddressOfresponsiblePersons?.mmc?.trim() &&
      !!person.permanentAddressOfresponsiblePersons?.subDivision?.trim() &&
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
      const personData = getValues(`responsiblePerson.${index}`);

      const res = await FertilizersResponsiblePersonPreview(personData);
      setPdfBytes(prev => ({
        ...prev,
        [index]: res,
      }));
    } catch (error) {
      console.error('Error generating preview:', error);
      Alert.alert('Error generating preview');
    }
  };

  const generateFileName = (index: number) => {
    const person = getValues(`responsiblePerson.${index}`);
    return `ResponsiblePerson_${person.personResponsibleDetails?.name || `Person_${index + 1}`}.pdf`;
  };


  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors, null, 2));
  };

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
            {(getFormData()?.retailLicenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY) && (
              <View style={styles.headingTextContainer}>
                <View style={styles.textView}>
                  <Text style={styles.text}>
                    To apply for a Private retail License, you must possess a Bachelor of Science in Agriculture or Chemistry or Diploma in Agriculture Science from a recognised University. Continue?
                  </Text>
                </View>
                <OLMSRadioGroup
                  control={control}
                  name={`responsiblePerson.${index}.toApplyCertificate`}
                  errorMessage={errors?.responsiblePerson?.[index]?.toApplyCertificate?.message}
                  falseLabelText="No"
                  trueLabelText="Yes"
                />
              </View>
            )}
            <OLMSInputField
              label="Full name of Person responsible"
              control={control}
              name={`responsiblePerson.${index}.personResponsibleDetails.name`}
              errorMessage={
                errors.responsiblePerson?.[index]?.personResponsibleDetails?.name?.message
              }
            />

            <OLMSInputField
              label="Person responsible’s father’s name"
              control={control}
              name={`responsiblePerson.${index}.personResponsibleDetails.fatherName`}
              errorMessage={
                errors.responsiblePerson?.[index]?.personResponsibleDetails?.fatherName?.message
              }
            />

            <OLMSInputField
              label="Person responsible’s age"
              control={control}
              name={`responsiblePerson.${index}.personResponsibleDetails.age`}
              keyboardType="numeric"
              errorMessage={
                errors.responsiblePerson?.[index]?.personResponsibleDetails?.age?.message
              }
            />

            <OLMSInputField
              label="Qualification"
              control={control}
              name={`responsiblePerson.${index}.personResponsibleDetails.qualification`}
              errorMessage={
                errors.responsiblePerson?.[index]?.personResponsibleDetails?.qualification?.message
              }
            />

            <OLMSInputField
              label="Designation"
              control={control}
              name={`responsiblePerson.${index}.personResponsibleDetails.designation`}
              errorMessage={
                errors.responsiblePerson?.[index]?.personResponsibleDetails?.designation?.message
              }
            />

            <OLMSInputField
              label="Mobile Number"
              control={control}
              maxlength={10}
              name={`responsiblePerson.${index}.personResponsibleDetails.mobileNumber`}
              keyboardType="phone-pad"
              errorMessage={
                errors.responsiblePerson?.[index]?.personResponsibleDetails?.mobileNumber?.message
              }
            />

            <OLMSInputField
              label="Email"
              control={control}
              name={`responsiblePerson.${index}.personResponsibleDetails.email`}
              keyboardType="email-address"
              errorMessage={
                errors.responsiblePerson?.[index]?.personResponsibleDetails?.email?.message
              }
            />
            <OLMSAddressField
              control={control}
              namePrefix={`responsiblePerson.${index}.presentAddressOfResponsiblePerson`}
              errors={errors.responsiblePerson?.[index]?.presentAddressOfResponsiblePerson}
              isState={true}
              onAddressSelect={(data) => {
                setValue(
                  `responsiblePerson.${index}.presentAddressOfResponsiblePerson.coordinates`,
                  data?.coordinates,
                );
                trigger(`responsiblePerson.${index}.presentAddressOfResponsiblePerson.coordinates`);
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
            <View style={styles.sameAddressButtonActive}>
              <TouchableOpacity onPress={() => handleSameAddressToggle(index)}>
                <Text style={[styles.sameAddressButton]}>
                  Same as Present Address
                </Text>
              </TouchableOpacity>
            </View>
            <OLMSCheckbox
              text="Address is outside of AP State"
              checked={
                watch(
                  `responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`,
                ) ?? false
              }
              onChange={(checked: boolean) => handleOutsideAPToggle(index, checked)}
            />
            {watch(
              `responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`,
            ) ? (
              <>
                <OLMSInputField
                  label="Door No"
                  control={control}
                  name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.doorNo`}
                  errorMessage={
                    errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.doorNo
                      ?.message
                  }
                />
                <OLMSInputField
                  label="Location"
                  control={control}
                  name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.location`}
                  errorMessage={
                    errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons
                      ?.location?.message
                  }
                />
                <OLMSInputField
                  label="City/Village"
                  control={control}
                  name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.vtc`}
                  errorMessage={
                    errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.vtc
                      ?.message
                  }
                />
                <OLMSInputField
                  label="Mandal"
                  control={control}
                  name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.mmc`}
                  errorMessage={
                    errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.mmc
                      ?.message
                  }
                />
                <OLMSInputField
                  label="District"
                  control={control}
                  name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.district`}
                  errorMessage={
                    errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons
                      ?.district?.message
                  }
                />
                <OLMSInputField
                  label="Sub Division"
                  control={control}
                  name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.subDivision`}
                  errorMessage={
                    errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons
                      ?.subDivision?.message
                  }
                />
                <OLMSSelectField
                  label="State"
                  data={outsideAPData}
                  control={control}
                  name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.state`}
                  errorMessage={
                    errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.state
                      ?.message
                  }
                />
                <OLMSInputField
                  label="Pincode"
                  control={control}
                  maxlength={6}
                  name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.pinCode`}
                  keyboardType="numeric"
                  errorMessage={
                    errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.pinCode
                      ?.message
                  }
                />
              </>
            ) : (
              <OLMSAddressField
                control={control}
                namePrefix={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons`}
                errors={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons}
                isState={false}
                onAddressSelect={(data) => {
                  setValue(
                    `responsiblePerson.${index}.permanentAddressOfresponsiblePersons.coordinates`,
                    data?.coordinates,
                  );
                  trigger(
                    `responsiblePerson.${index}.permanentAddressOfresponsiblePersons.coordinates`,
                  );
                }}
                isGeo={true}
              />
            )}
            {
              index === fields.length - 1 && getFormData()?.retailLicenseType !== RetailLicenseType.PRIVATE_RETAIL && (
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
          {fields.map((_, index) => {
            return (
              isPersonValid(index) && (
                <PreviewCheck
                  key={index}
                  text={`Download Document for Person ${index + 1}`}
                  onPress={() => handlePreview(index)}
                  pdfBytes={pdfBytes[index]}
                  fileName={generateFileName(index)}
                />
              )
            );
          })}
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
            onPress={handleSubmit(handleNext, handleValidation)}
            rightIcon="chevron-forward"
            buttonSizeStyle={styles.buttonSize}
            buttonStyle={styles.buttonText}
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
    marginTop: 5,
  },
  subHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 15,
    marginTop: 10,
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
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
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
  sameAddressButtonContainer: {
    marginVertical: 10,
    flexDirection: 'row',

  },
  sameAddressButton: {
    color: '#fff',
  },
  sameAddressButtonActive: {
    backgroundColor: '#2F4859',
    width: 200,
    height: 41,
    borderRadius: 5,
    padding: 10,
    color: '#fff',
  },
  headingTextContainer: {
    flexDirection: 'column',
    marginBottom: 10,
    marginTop: 10,
  },
  text: {
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 20,
    gap: 5,
    marginTop: 10,
  },
  errorText: {
    color: 'red',
    fontSize: theme.fontSizes.olms_small,
    marginBottom: 5,
  },
});

export default RetailStepFour;
