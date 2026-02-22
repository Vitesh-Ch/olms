import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { FieldErrors, useFieldArray, useForm } from 'react-hook-form';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { Person } from '../../../../shared/interfaces/person/person.interface';
import {
  CancelLicenseReqDocs,
  ResponsiblePersonChangeDocs,
  StateAmendmentType,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { ResponsiblePersonType } from '../../../../shared/utilities/enum/responsiblePersonType';
import { Messages } from '../../../../shared/utilities/messages';
import { useSeeds } from '../../../composable/seeds';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import { styles } from '../../../theme/stylesheet';
import { formStyles } from '../../steps/formstyles';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import {
  SeedsStateApplicationType,
} from '../../../../shared/interfaces/seeds/seedsTypes';
import { z } from 'zod';
import { DocumentSchemaMobile, step3ValidationSchema } from '../../../../shared/validation/schemas';
import { nameValidation, ageValidation, emailValidation, addressValidation, mobileNumberValidation, EncryptedAadhaarValidation } from '../../../../shared/validation/validation-schema';
import { ChangeOfPersonResponsibleDocs } from '../../../../shared/utilities/document-preview/seeds-amendments';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { getDistrictName, getMandalName, getVillageName } from '../../../shared/utilities/formDataAddress';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OTPModal from '../../../shared/modal/OTPModal';
import NumberModal from '../../../shared/modal/PhoneNumberModal';
import { showSuccessToast } from '../../../shared/utilities/toasts';


interface ChangeResponsiblePersonAmendment {
  application: SeedsStateApplicationType;
  nextStep: (data: Partial<StateAmendmentType>) => void;
  prevStep: () => void;
}

// Extended address interface to match the structure used in ChangeFirmNameAddress.tsx
interface ExtendedAddress {
  coordinates?: string;
  doorNo?: string;
  location?: string;
  vtc?: string;
  mmc?: string;
  district?: string;
  pinCode?: string;
}

const ChangeOfResponsiblePerson: React.FC<ChangeResponsiblePersonAmendment> = ({
  application,
  nextStep,
  prevStep,
}) => {
  const changeResponsiblePerson = application?.amendmentData?.changeOfPersonResponsible;
  const responsiblePersonData = application?.formData?.responsiblePersons ?? [];


  const convertToPersonArray = (data: any[]): Person[] => {
    if (!data) return [];
    if (Array.isArray(data)) {
      return data.map(person => ({
        ...person,
        residentialAddress: typeof person.residentialAddress === 'string' 
          ? person.residentialAddress 
          : '', // Convert Address object to string for Person interface
      }));
    }
    return Object.values(data);
  };

  const [selectedOption, setSelectedOption] = useState<'legalAndDayToDay' | 'both'>();
  const [copyFromResidentialToPostal, setCopyFromResidentialToPostal] = useState<(boolean | undefined)[]>([]);
  const [hasDisable, setHasDisable] = useState(false);
  const [originalNewPersons, setOriginalNewPersons] = useState<any[]>([]);
  const [originalOption, setOriginalOption] = useState<'legalAndDayToDay' | 'both' | undefined>(undefined);
  
  // OTP verification state
  const [numberModal, setNumberModal] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [number, setNumber] = useState('');
  const [index, setIndex] = useState<number | null>(null);
  const [selectedResposnsiblePerson, setSelectedResposnsiblePerson] = useState<string | undefined>();

  // Address fields configuration for consistent display
  const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
    { key: "coordinates", label: "Coordinates" },
    { key: "doorNo", label: "Door No" },
    { key: "location", label: "Street/Area/Location" },
    { key: "vtc", label: "Village/Town/City" },
    { key: "mmc", label: "Mandal" },
    { key: "district", label: "District" },
    { key: "pinCode", label: "Pincode" },
  ];

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  // Mobile number validation
  const isValidMobileNumber = (mobileNumber: string) => {
    const regex = /^[6789]\d{9}$/;
    return regex.test(mobileNumber);
  };

  // OTP verification handlers - matching web implementation
  const handleVerifyOtp = (personIndex: number) => {
    const mobileNumber = watch(`changeOfPersonResponsible.newPerson.${personIndex}.mobileNumber`);
    const personName = watch(`changeOfPersonResponsible.newPerson.${personIndex}.name`);
    
    if (!mobileNumber || !isValidMobileNumber(mobileNumber)) {
      Alert.alert('Error', 'Please enter a valid mobile number first');
      return;
    }
    
    setNumber(mobileNumber);
    setIndex(personIndex);
    setSelectedResposnsiblePerson(personName);
    setNumberModal(true);
  };

  const handleVerificationSuccess = async () => {
    if (number && application?.id && index !== null) {
      try {
        // In mobile, we'll simulate the verification success
        // The actual API call would be handled by the OTP modal
        setValue(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`, true);
        trigger(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`);
        setOtpModal(false);
        setIndex(null);
        setNumber('');
        setSelectedResposnsiblePerson(undefined);
        showSuccessToast('Mobile number verified successfully!!');
      } catch (error) {
        console.error('Verification error:', error);
        Alert.alert('Error', 'Failed to verify mobile number');
      }
    }
  };

  const handleOpenOtpModal = () => {
    setNumberModal(false);
    setOtpModal(true);
  };

  // Helper function to render address fields with proper utility function mapping
  const renderAddressFields = (address: ExtendedAddress) => {
    return addressFields.map(({ key, label }) => {
      const value = address[key];
      if (!value) return null;

      let displayValue = String(value);

      // Apply utility functions for proper display names
      if (key === "district") {
        displayValue = getDistrictName(value ?? "") || displayValue;
      } else if (key === "mmc") {
        displayValue = getMandalName(address.district ?? "", value ?? "") || displayValue;
      } else if (key === "vtc") {
        displayValue = getVillageName(
          address.district ?? "",
          address.mmc ?? "",
          value ?? ""
        ) || displayValue;
      }

      return (
        <View key={key} style={personStyles.addressFieldContainer}>
          <Text style={personStyles.addressLabel}>{label}</Text>
          <Text style={personStyles.addressValue}>{displayValue}</Text>
        </View>
      );
    }).filter(Boolean);
  };

  const defaultValues: Partial<StateAmendmentType> = {
    changeOfPersonResponsible: {
      oldPerson:
        changeResponsiblePerson &&
          convertToPersonArray(responsiblePersonData).length > 0
          ? convertToPersonArray(responsiblePersonData)
          : [
            {
              age: '',
              aadharNumber: '',
              designation: '',
              fatherName: '', 
              mobileNumber: '',
              name: '',
              postalAddress: {
                district: '',
                doorNo: '',
                location: '',
                mmc: '',
                vtc: '',
                pinCode: '',
                isOutsideAp: false,
                state: 'Andhra Pradesh',
              } as Address,
              residentialAddress: '',
              isMobileNumberVerified: false,
              responsibleFor: ResponsiblePersonType.LEGAL_MATTERS,
            },
          ],
      newPerson:
        changeResponsiblePerson &&
          convertToPersonArray(changeResponsiblePerson?.newPerson).length > 0
          ? convertToPersonArray(changeResponsiblePerson.newPerson)
          : [
            {
              age: '',
              aadharNumber: '',
              designation: '',
              fatherName: '',
              mobileNumber: '',
              name: '',
              postalAddress: {
                district: '',
                doorNo: '',
                location: '',
                mmc: '',
                vtc: '',
                pinCode: '',
                isOutsideAp: false,
                state: 'Andhra Pradesh',
              } as Address,
              residentialAddress: '',
              isMobileNumberVerified: false,
              responsibleFor: ResponsiblePersonType.LEGAL_MATTERS,
            },
          ],
      requiredDocs:
        changeResponsiblePerson && changeResponsiblePerson.requiredDocs
          ? changeResponsiblePerson.requiredDocs
          : {
            requestLetter: [] as Document[],
            originalSeedLicense: [] as Document[],
            bioDataPerson: [] as Document[],
            nomination: [] as Document[],
            nonConvitionCertificate: [] as Document[],
            latestFormD: [] as Document[],
            otherRelevantDocuments: [] as Document[],
          },
    },
  };

  // Enhanced validation schema for responsible person change amendment
  // This schema includes all necessary fields for responsible person validation:
  // - Basic personal details (name, age, father's name, designation)
  // - Contact information (email - optional, mobile number - required)
  // - Mobile number verification status (required for new persons)
  // - Aadhaar number with encryption validation
  // - Address validation for both residential and postal addresses
  // - Responsible person role validation
  const changeResponsiblePersonValidationSchema = z.object({
    name: nameValidation('Name'),
    age: ageValidation(),
    fatherName: nameValidation('Father\'s name'),
    designation: nameValidation('Designation'),
    emailId: emailValidation().optional(), // Email is optional but should be valid if provided
    mobileNumber: mobileNumberValidation(),
    isMobileNumberVerified: z.boolean().optional(), // Mobile verification status
    aadharNumber: EncryptedAadhaarValidation(),
    responsibleFor: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .min(1, 'Responsible person is required'),
    residentialAddress: addressValidation(false, true, false, true, false, true),
    postalAddress: addressValidation(false, true, false, true, false, true),
  });

  const changeFirmSaleAddressSchema = z.object({
    changeOfPersonResponsible: z.object({
      oldPerson: z.array(changeResponsiblePersonValidationSchema).optional(),
      newPerson: z.array(changeResponsiblePersonValidationSchema).superRefine((persons, ctx) => {
        // Custom validation: Ensure all new persons have verified mobile numbers
        // This is critical for responsible person amendments as unverified mobile numbers
        // could lead to communication issues and compliance problems
        persons.forEach((person, index) => {
          if (person.mobileNumber && !person.isMobileNumberVerified) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Mobile number verification is required for all new responsible persons',
              path: [index, 'isMobileNumberVerified'],
            });
          }
        });
      }),
      requiredDocs: z.object(
        Object.fromEntries(
          Object.keys(ChangeOfPersonResponsibleDocs).map((key) => [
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
    reset,
    setValue,
    watch,
    trigger,
  } = useForm({
    resolver: zodResolver(changeFirmSaleAddressSchema),
    mode: 'all',
    defaultValues
  });


  const oldResponsiblePersons =  watch('changeOfPersonResponsible.oldPerson')
   

  const newResponsiblePersons =  watch('changeOfPersonResponsible.newPerson')


  const personRoles = [
    { label: 'Legal matters', value: ResponsiblePersonType.LEGAL_MATTERS },
    { label: 'Day to Day activities', value: ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES },
    { label: 'Both', value: ResponsiblePersonType.BOTH },
  ];

  const getOldAvailableOptions = (currentIndex: number) => {
    const selectedTypes = oldResponsiblePersons
      ?.map((person, idx) => (idx !== currentIndex ? person?.responsibleFor : undefined))
      .filter((type): type is ResponsiblePersonType => type !== undefined);
    return personRoles.filter((option) => !(selectedTypes || []).includes(option.value));
  };
  const getNewAvailableOptions = (currentIndex: number) => {
    const selectedTypes = newResponsiblePersons
      ?.map((person, idx) => (idx !== currentIndex ? person?.responsibleFor : undefined))
      .filter((type): type is ResponsiblePersonType => type !== undefined);
    return personRoles.filter((option) => !(selectedTypes || []).includes(option.value));
  };

  const handleSelectOption = (option: 'legalAndDayToDay' | 'both') => {
    if (option !== selectedOption) {
      setSelectedOption(option);

      const getDefaultValues = (type: ResponsiblePersonType) => ({
        age: '',
        aadharNumber: '',
        designation: '',
        fatherName: '',
        emailId: '',
        mobileNumber: '',
        name: '',
        postalAddress: {
          district: '',
          doorNo: '',
          location: '',
          mmc: '',
          vtc: '',
          pinCode: '',
          isOutsideAp: false,
          state: 'Andhra Pradesh',
        } as Address,
        residentialAddress: '', // Changed to string to match Person interface
        isMobileNumberVerified: false,
        responsibleFor: type,
      });

      if (option === originalOption && originalNewPersons.length > 0) {
        newFieldsReplace(originalNewPersons);
      } else {
        const newValues =
          option === 'legalAndDayToDay'
            ? [
                getDefaultValues(ResponsiblePersonType.LEGAL_MATTERS),
                getDefaultValues(ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES),
              ]
            : [getDefaultValues(ResponsiblePersonType.BOTH)];
        newFieldsReplace(newValues);
      }
    }
  };

  const handleCopyAddress = (index: number, checked: boolean) => {
    if (checked) {
      const residentialAddress = watch(`changeOfPersonResponsible.newPerson.${index}.residentialAddress`);
      setValue(`changeOfPersonResponsible.newPerson.${index}.postalAddress`, { ...(residentialAddress as Address) }, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setCopyFromResidentialToPostal((prev) => {
        const newState = [...prev];
        newState[index] = true;
        return newState;
      });
    } else {
      setValue(
        `changeOfPersonResponsible.newPerson.${index}.postalAddress`,
        {
          doorNo: '',
          location: '',
          vtc: '',
          mmc: '',
          district: '',
          pinCode: '',
          coordinates: '',
          subDivision: '',
          state: 'Andhra Pradesh',
          isOutsideAp: undefined,
        },
        { shouldValidate: true, shouldDirty: true }
      );
      setCopyFromResidentialToPostal((prev) => {
        const newState = [...prev];
        newState[index] = false;
        return newState;
      });
      trigger(`changeOfPersonResponsible.newPerson.${index}.postalAddress`);
    }
  };

  const handleVerifyPhoneNumber = (personIndex: number) => {
    handleVerifyOtp(personIndex);
  };

  const handleDocumentUpload = async (field: keyof ResponsiblePersonChangeDocs, file: Upload) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url,label }));
        const existingDocs = watch(`changeOfPersonResponsible.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`changeOfPersonResponsible.requiredDocs.${field}`, updatedDocs, {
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
    field: keyof ResponsiblePersonChangeDocs,
    fileName: string,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();
 
      const watchedValue = watch(`changeOfPersonResponsible.requiredDocs.${field}`);
      const docs: Document[] = Array.isArray(watchedValue) ? watchedValue : [];
 
      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedDocs = docs.filter((doc) => doc.name !== fileName);
 
      if (docToRemove) {
        const updatedApplication: any = {
          ...application,
          amendmentData: {
            ...application.amendmentData,
            changeOfPersonResponsible: {
              ...application.amendmentData?.changeOfPersonResponsible,
              chemistDetails: application.amendmentData?.changeOfPersonResponsible?.requiredDocs
            
            },
          },
        };
 
        await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
      }
 
      setValue(
        `changeOfPersonResponsible.requiredDocs.${field}`,
        updatedDocs,
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };
  const { fields: oldFields } = useFieldArray({
    control,
    name: 'changeOfPersonResponsible.oldPerson',
  });

  const { fields: newFields, replace: newFieldsReplace } = useFieldArray({
    control,
    name: 'changeOfPersonResponsible.newPerson',
  });

  // Initialize oldPerson data from application formData
  useEffect(() => {
    if (application?.formData?.responsiblePersons) {
      const personsArray = Array.isArray(application.formData.responsiblePersons)
        ? application.formData.responsiblePersons
        : [];
      
      // Reset form with oldPerson data
      reset({
        ...defaultValues,
        changeOfPersonResponsible: {
          ...defaultValues.changeOfPersonResponsible,
          oldPerson: personsArray.length ? convertToPersonArray(personsArray) : [
            {
              age: '',
              aadharNumber: '',
              designation: '',
              fatherName: '',
              emailId: '',
              mobileNumber: '',
              name: '',
              postalAddress: {
                district: '',
                doorNo: '',
                location: '',
                mmc: '',
                vtc: '',
                pinCode: '',
                isOutsideAp: false,
                state: 'Andhra Pradesh',
              } as Address,
              residentialAddress: '',
              isMobileNumberVerified: false,
              responsibleFor: ResponsiblePersonType.LEGAL_MATTERS,
            },
          ],
        },
      });
    }
  }, [application?.formData, reset]);

  // Initialize amendment data if it exists
  useEffect(() => {
    const requiredDocs = application?.amendmentData?.changeOfPersonResponsible?.requiredDocs;
    if (requiredDocs) {
      reset({
        ...defaultValues,
        changeOfPersonResponsible: {
          ...defaultValues.changeOfPersonResponsible,
          requiredDocs: requiredDocs,
        },
      });
    }
  }, [application?.amendmentData, reset]);

  // Determine if we should disable fields (legacy vs regular data)
  useEffect(() => {
    const check = 'age' in (application?.formData?.responsiblePersons?.[0] || {});
    setHasDisable(check);
  }, [application]);

  // Initialize copy state when fields change - matching web implementation
  useEffect(() => {
    const initialCopyState = new Array(newFields.length).fill(undefined);

    newFields.forEach((_, index) => {
      const residentialAddress = watch(`changeOfPersonResponsible.newPerson.${index}.residentialAddress`);
      const postalAddress = watch(`changeOfPersonResponsible.newPerson.${index}.postalAddress`);
      
      // Check if both addresses are valid objects with required fields
      // Note: residentialAddress is a string in Person interface, so we need to handle it differently
      const isStateFieldsValid = 
        residentialAddress && typeof residentialAddress === 'object' &&
        (residentialAddress as any)?.doorNo && (residentialAddress as any)?.location &&
        (residentialAddress as any)?.vtc && (residentialAddress as any)?.mmc && (residentialAddress as any)?.district &&
        (residentialAddress as any)?.pinCode;
      const isPostalStateFieldsValid = 
        postalAddress?.doorNo && postalAddress?.location && postalAddress?.vtc &&
        postalAddress?.mmc && postalAddress?.district && postalAddress?.pinCode;

      const isStateValid =
        residentialAddress !== undefined &&
        residentialAddress !== null &&
        postalAddress !== undefined &&
        postalAddress !== null &&
        isStateFieldsValid && 
        isPostalStateFieldsValid;

      if (isStateValid) {
        const isRestEqual = JSON.stringify(residentialAddress) === JSON.stringify(postalAddress);
        if (isRestEqual && isStateValid) {
          initialCopyState[index] = true;
        }
      }
    });

    setCopyFromResidentialToPostal(initialCopyState);
  }, [newFields.length, watch]);

  // Initialize from existing amendment data
  useEffect(() => {
    if (application?.amendmentData?.changeOfPersonResponsible?.newPerson) {
      const newPersons = application.amendmentData.changeOfPersonResponsible.newPerson;
      if (newPersons.length > 0) {
        let initialOption: 'legalAndDayToDay' | 'both' | undefined;
        if (
          newPersons.length === 2 &&
          newPersons.some((p) => p.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS) &&
          newPersons.some((p) => p.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES)
        ) {
          initialOption = 'legalAndDayToDay';
        } else if (newPersons.length === 1 && newPersons[0].responsibleFor === ResponsiblePersonType.BOTH) {
          initialOption = 'both';
        }

        setSelectedOption(initialOption);
        setOriginalOption(initialOption);
        setOriginalNewPersons(newPersons);
        newFieldsReplace(newPersons);
      }
    }
  }, [application?.amendmentData, newFieldsReplace]);

  const renderOldLegacyPersons = () => {
  
    return oldFields.map((field, index) => (
      <View key={field.id} style={personStyles.insideAddress}>
        <View style={personStyles.removeContainer}>
          <Text style={personStyles.cardHeader}>
            {Messages.DisplayMessages.ammendments.changeResponsiblePerson.title1} {index + 1}
          </Text>
        </View>
        
        <OLMSInputField
          label={Messages.DisplayMessages.person_name}
          control={control}
          name={`changeOfPersonResponsible.oldPerson.${index}.name`}
          disabled={true}
          errorMessage={errors.changeOfPersonResponsible?.oldPerson?.[index]?.name?.message}
        />

        <OLMSInputField
          label={Messages.DisplayMessages.fathers_name}
          control={control}
          name={`changeOfPersonResponsible.oldPerson.${index}.fatherName`}
          disabled={true}
          errorMessage={errors.changeOfPersonResponsible?.oldPerson?.[index]?.fatherName?.message}
        />

        <OLMSInputField
          label={Messages.DisplayMessages.phone_number}
          control={control}
          maxlength={10}
          name={`changeOfPersonResponsible.oldPerson.${index}.mobileNumber`}
          disabled={true}
          errorMessage={errors.changeOfPersonResponsible?.oldPerson?.[index]?.mobileNumber?.message}
          keyboardType="number-pad"
        />

        <View style={personStyles.legacyAddressContainer}>
          <Text style={personStyles.sectionTitle}>Postal Address</Text>
          <View style={personStyles.legacyAddressContent}>
            {responsiblePersonData[index]?.postalAddress && (
              renderAddressFields(responsiblePersonData[index].postalAddress as ExtendedAddress)
            )}
          </View>
        </View>
      </View>
    ));
  };

  const renderNewPersons = () => {
    return newFields.map((field, index) => (
      <View key={field.id} style={personStyles.insideAddress}>
        <View style={personStyles.removeContainer}>
          <Text style={personStyles.cardHeader}>
            {Messages.DisplayMessages.ammendments.changeResponsiblePerson.title2} {index + 1}
          </Text>
        </View>
        <OLMSSelectField
          label="Responsible person for"
          data={getNewAvailableOptions(index)}
          control={control}
          name={`changeOfPersonResponsible.newPerson.${index}.responsibleFor`}
          isDisabled={selectedOption === 'legalAndDayToDay'}
          errorMessage={
            errors.changeOfPersonResponsible?.newPerson?.[index]?.responsibleFor?.message
          }
        />
        <OLMSInputField
          label={Messages.DisplayMessages.person_name}
          control={control}
          name={`changeOfPersonResponsible.newPerson.${index}.name`}
          errorMessage={errors.changeOfPersonResponsible?.newPerson?.[index]?.name?.message}
        />

        <OLMSInputField
          label={Messages.DisplayMessages.fathers_name}
          control={control}
          name={`changeOfPersonResponsible.newPerson.${index}.fatherName`}
          errorMessage={errors.changeOfPersonResponsible?.newPerson?.[index]?.fatherName?.message}
        />

        <OLMSInputField
          label={Messages.DisplayMessages.age}
          control={control}
          name={`changeOfPersonResponsible.newPerson.${index}.age`}
          errorMessage={errors.changeOfPersonResponsible?.newPerson?.[index]?.age?.message}
          keyboardType="number-pad"
        />

        <OLMSInputField
          label={Messages.DisplayMessages.designation}
          control={control}
          name={`changeOfPersonResponsible.newPerson.${index}.designation`}
          errorMessage={errors.changeOfPersonResponsible?.newPerson?.[index]?.designation?.message}
        />
        
        <OLMSInputField
          label="Email Id"
          control={control}
          name={`changeOfPersonResponsible.newPerson.${index}.emailId`}
          keyboardType="email-address"
          errorMessage={errors.changeOfPersonResponsible?.newPerson?.[index]?.emailId?.message}
        />
        
        <View style={{ flex: 3 }}>
          <OLMSInputField
            label={Messages.DisplayMessages.phone_number}
            control={control}
            maxlength={10}
            name={`changeOfPersonResponsible.newPerson.${index}.mobileNumber`}
            errorMessage={
              errors.changeOfPersonResponsible?.newPerson?.[index]?.mobileNumber?.message || 
              (!watch(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`) && 
               watch(`changeOfPersonResponsible.newPerson.${index}.mobileNumber`) && 
               isValidMobileNumber(watch(`changeOfPersonResponsible.newPerson.${index}.mobileNumber`) || '') 
               ? "Mobile number not verified" : undefined)
            }
            keyboardType="number-pad"
            disabled={watch(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`)}
          />
        </View>
        
        <View style={personStyles.verifyButtonContainer}>
          <TouchableOpacity
            style={[
              personStyles.verifyButton,
              {
                backgroundColor: watch(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`) 
                  ? theme.colors.olms_success_green 
                  : theme.colors.olms_dark_teal,
                opacity: (watch(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`) || 
                  !watch(`changeOfPersonResponsible.newPerson.${index}.mobileNumber`) || 
                  !isValidMobileNumber(watch(`changeOfPersonResponsible.newPerson.${index}.mobileNumber`) || '')) ? 0.6 : 1
              }
            ]}
            onPress={() => {
              handleVerifyPhoneNumber(index);
            }}
            disabled={
              watch(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`) || 
              !watch(`changeOfPersonResponsible.newPerson.${index}.mobileNumber`) || 
              !isValidMobileNumber(watch(`changeOfPersonResponsible.newPerson.${index}.mobileNumber`) || '')
            }
          >
            <Text style={personStyles.verifyButtonText}>
              {watch(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`) 
                ? "Verified" 
                : "Verify"}
            </Text>
          </TouchableOpacity>
          
          {watch(`changeOfPersonResponsible.newPerson.${index}.mobileNumber`) &&
            (watch(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`) === undefined || 
             watch(`changeOfPersonResponsible.newPerson.${index}.isMobileNumberVerified`) === false) && (
            <Text style={personStyles.verificationRequiredText}>
              Mobile number verification is required
            </Text>
          )}
        </View>

        <OLMSInputField
          label={Messages.DisplayMessages.aadhaar_number}
          control={control}
          maxlength={12}
          name={`changeOfPersonResponsible.newPerson.${index}.aadharNumber`}
          errorMessage={
            errors.changeOfPersonResponsible?.newPerson?.[index]?.aadharNumber?.message
          }
        />
        <Text style={personStyles.sectionTitle}>Residential Address</Text>

        <OLMSAddressField
          control={control}
          namePrefix={`changeOfPersonResponsible.newPerson.${index}.residentialAddress`}
          errors={  
            errors.changeOfPersonResponsible?.newPerson?.[index]?.residentialAddress as FieldErrors<Partial<StateAmendmentType>>
          }
        />
        
        <View style={personStyles.checkboxContainer}>
          <TouchableOpacity
            style={personStyles.checkboxWrapper}
            onPress={() => handleCopyAddress(index, !copyFromResidentialToPostal[index])}
          >
            <View style={[
              personStyles.checkbox,
              copyFromResidentialToPostal[index] && personStyles.checkboxChecked
            ]}>
              {copyFromResidentialToPostal[index] && (
                <Text style={personStyles.checkboxCheckmark}>✓</Text>
              )}
            </View>
            <Text style={personStyles.checkboxLabel}>Same as Residential Address</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={personStyles.sectionTitle}>Postal Address</Text>

        <OLMSAddressField
          control={control}
          namePrefix={`changeOfPersonResponsible.newPerson.${index}.postalAddress`}
          errors={
            errors.changeOfPersonResponsible?.newPerson?.[index]?.postalAddress as FieldErrors<Partial<StateAmendmentType>>
          }
        />

      </View>
    ));
  };

  const submitChangeResponsiblePerson = (data: Partial<StateAmendmentType>) => {
    // Validate that all required fields are present before proceeding
    // This includes mobile number verification for all new responsible persons
    const newPersons = data.changeOfPersonResponsible?.newPerson || [];
    const hasUnverifiedMobile = newPersons.some(person => 
      person.mobileNumber && !person.isMobileNumberVerified
    );
    
    if (hasUnverifiedMobile) {
      Alert.alert(
        'Mobile Verification Required',
        'Please verify all mobile numbers before proceeding.',
        [{ text: 'OK' }]
      );
      return;
    }
    
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
   
    
    // Additional validation checks for better user experience
    const newPersons = watch('changeOfPersonResponsible.newPerson') || [];
    const hasUnverifiedMobile = newPersons.some((person, index) => {
      return person.mobileNumber && !person.isMobileNumberVerified;
    });
    
    if (hasUnverifiedMobile) {
      console.warn('Some mobile numbers are not verified');
    }
  };

  return (
    <>
      <View style={personStyles.headingTextContainer}>
        <Text style={personStyles.headingText}>
          {Messages.DisplayMessages.ammendments.changeResponsiblePerson.title1}
        </Text>
      </View>
      
      <View style={personStyles.addressContainer}>
        {hasDisable ? (
          // Render regular person data display
          <>
            <Text style={personStyles.sectionTitle}>Responsible Persons</Text>
            
            {responsiblePersonData.map((person, index) => (
              <View key={index} style={{ marginBottom: 24, paddingHorizontal: 5 }}>
                <Text style={personStyles.personCardTitle}>Person {index + 1}</Text>
                
                <View style={{ marginBottom: 12 }}>
                  <Text style={personStyles.fieldLabel}>Name</Text>
                  <Text style={personStyles.fieldValue}>{person.name || 'N/A'}</Text>
                </View>
                
                <View style={{ marginBottom: 12 }}>
                  <Text style={personStyles.fieldLabel}>Father's Name</Text>
                  <Text style={personStyles.fieldValue}>{person.fatherName || 'N/A'}</Text>
                </View>
                
                <View style={{ marginBottom: 12 }}>
                  <Text style={personStyles.fieldLabel}>Designation</Text>
                  <Text style={personStyles.fieldValue}>{person.designation || 'N/A'}</Text>
                </View>
                
                <View style={{ marginBottom: 12 }}>
                  <Text style={personStyles.fieldLabel}>Responsible For</Text>
                  <Text style={personStyles.fieldValue}>
                    {person.responsibleFor 
                      ? personRoles.find(role => role.value === person.responsibleFor)?.label 
                      : 'N/A'}
                  </Text>
                </View>
                
                <View style={{ marginBottom: 12 }}>
                  <Text style={personStyles.fieldLabel}>Mobile Number</Text>
                  <Text style={personStyles.fieldValue}>{person.mobileNumber || 'N/A'}</Text>
                </View>
                
                <View style={{ marginBottom: 12 }}>
                  <Text style={personStyles.fieldLabel}>Aadhaar Number</Text>
                  <Text style={personStyles.fieldValue}>{person.aadharNumber || 'N/A'}</Text>
                </View>
                
                {person.residentialAddress && (
                  <View style={{ marginBottom: 16 }}>
                    <Text style={personStyles.sectionTitle}>Residential Address</Text>
                    {renderAddressFields(person.residentialAddress as ExtendedAddress)}
                  </View>
                )}
                
                {person.postalAddress && (
                  <View style={{ marginBottom: 16 }}>
                    <Text style={personStyles.sectionTitle}>Postal Address</Text>
                    {renderAddressFields(person.postalAddress as ExtendedAddress)}
                  </View>
                )}
              </View>
            ))}
          </>
        ) : (
          // Render legacy person forms
          renderOldLegacyPersons()
        )}
      </View>


        
      <View style={personStyles.headingTextContainer}>
        <Text style={personStyles.headingText}>
          {Messages.DisplayMessages.ammendments.changeResponsiblePerson.title2}
        </Text>
      </View>

      {/* Controlled Radio Buttons */}
      <View style={styles.radioButtonContainer}>
        <TouchableOpacity
          style={[
            styles.radioButton,
            selectedOption === 'legalAndDayToDay' ? styles.selectedRadio : styles.unselectedRadio,
          ]}
          onPress={() => {
            handleSelectOption('legalAndDayToDay');
          }}>
          <View
            style={[
              styles.radioCircle,
              selectedOption === 'legalAndDayToDay'
                ? styles.selectedRadioCircle
                : styles.unSelectedRadioCircle,
            ]}>
            {selectedOption === 'legalAndDayToDay' && <View style={styles.innerCircle} />}
          </View>
          <Text
            style={[
              styles.radioText,
              selectedOption === 'legalAndDayToDay'
                ? styles.selectedRadioText
                : styles.unSelectedRadioText,
              {
                fontFamily: theme.fonts.olms_medium,
                fontSize: theme.fontSizes.olms_medium,
                letterSpacing: 0.2,
                lineHeight: 20,
              }
            ]}>
            Legal & Day To Day
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.radioButton,
            selectedOption === 'both' ? styles.selectedRadio : styles.unselectedRadio,
          ]}
          onPress={() => {
            handleSelectOption('both');
          }}>
          <View
            style={[
              styles.radioCircle,
              selectedOption === 'both' ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
            ]}>
            {selectedOption === 'both' && <View style={styles.innerCircle} />}
          </View>
          <Text
            style={[
              styles.radioText,
              selectedOption === 'both' ? styles.selectedRadioText : styles.unSelectedRadioText,
              {
                fontFamily: theme.fonts.olms_medium,
                fontSize: theme.fontSizes.olms_medium,
                letterSpacing: 0.2,
                lineHeight: 20,
              }
            ]}>
            Both
          </Text>
        </TouchableOpacity>
      </View>

      <View style={personStyles.addressContainer}>{selectedOption && renderNewPersons()}</View>

      <View>
        {Object.entries(ChangeOfPersonResponsibleDocs).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`changeOfPersonResponsible.requiredDocs.${key as keyof ResponsiblePersonChangeDocs}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof ResponsiblePersonChangeDocs, upload)
              }
              handleRemoveFile={(name) =>
                handleRemove(key as keyof ResponsiblePersonChangeDocs, name)
              }
              errorMessage={
                errors.changeOfPersonResponsible?.requiredDocs?.[
                  key as keyof ResponsiblePersonChangeDocs
                ]?.message
              }
            />
          </View>
        ))}
      </View>

      <View style={personStyles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(submitChangeResponsiblePerson, handleValidation)}
          rightIcon="chevron-forward"
          //disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>

      {/* OTP Verification Modals */}
      <NumberModal
        onClose={() => setNumberModal(false)}
        onGetOtp={handleOpenOtpModal}
        ModalVisible={numberModal}
        mobileNumber={number}
        applicationId={application.id || ''}
        subTitle="We will send a One-Time Password (OTP) to your registered phone number to sign the application"
      />
      <OTPModal
        otpModal={otpModal}
        onClose={() => {
          setOtpModal(false);
          setIndex(null);
          setNumber('');
          setSelectedResposnsiblePerson(undefined);
        }}
        onConfirmation={() => {
          handleVerificationSuccess();
        }}
        number={number}
        isReports={false}
        applicationId={application.id || ''}
        isResponsiblePerson={true}
        responsiblePersonName={selectedResposnsiblePerson}
      />
    </>
  );
};

export default ChangeOfResponsiblePerson;

const personStyles = StyleSheet.create({
  headingTextContainer: {
    marginBottom: 15,
    marginTop: 20,
    paddingHorizontal: 5,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: '600',
    fontFamily: theme.fonts.olms_semibold,
    color: theme.colors.olms_dark_teal,
    letterSpacing: 0.5,
    lineHeight: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingHorizontal: 10,
  },
  addressContainer: { 
    backgroundColor: theme.colors.olms_white_smoke, 
    borderRadius: 12,
    marginVertical: 8,
    paddingVertical: 5,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    fontFamily: theme.fonts.olms_semibold,
    letterSpacing: 0.3,
    color: theme.colors.olms_primary_black,
    marginTop: 8,
    marginBottom: 5,
    lineHeight: 20,
  },
  insideAddress: {
    margin: 20,
    paddingVertical: 5,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: '600',
    fontSize: theme.fontSizes.olms_medium,
    fontFamily: theme.fonts.olms_semibold,
    marginTop: 12,
    marginBottom: 6,
    color: theme.colors.olms_dark_teal,
    letterSpacing: 0.2,
    lineHeight: 18,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,
    fontFamily: theme.fonts.olms_regular,
    fontWeight: '400',
    marginBottom: 12,
    color: theme.colors.olms_primary_black,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  // New styles for better typography
  personCardTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    fontFamily: theme.fonts.olms_semibold,
    color: theme.colors.olms_dark_teal,
    marginBottom: 8,
    letterSpacing: 0.3,
    lineHeight: 18,
  },
  fieldLabel: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '500',
    fontFamily: theme.fonts.olms_medium,
    color: theme.colors.olms_dark_teal,
    marginBottom: 4,
    letterSpacing: 0.2,
    lineHeight: 16,
  },
  fieldValue: {
    fontSize: theme.fontSizes.olms_medium,
    fontFamily: theme.fonts.olms_regular,
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  addressFieldContainer: {
    marginBottom: 8,
    paddingVertical: 2,
  },
  addressLabel: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '500',
    fontFamily: theme.fonts.olms_medium,
    color: theme.colors.olms_dark_teal,
    marginBottom: 3,
    letterSpacing: 0.2,
  },
  addressValue: {
    fontSize: theme.fontSizes.olms_medium,
    fontFamily: theme.fonts.olms_regular,
    color: theme.colors.olms_primary_black,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  // Checkbox styles
  checkboxContainer: {
    marginVertical: 12,
    paddingVertical: 8,
  },
  checkboxWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: theme.colors.olms_dark_teal,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.olms_primary_white,
  },
  checkboxChecked: {
    backgroundColor: theme.colors.olms_dark_teal,
  },
  checkboxCheckmark: {
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '600',
    fontFamily: theme.fonts.olms_semibold,
  },
  checkboxLabel: {
    fontSize: theme.fontSizes.olms_small,
    fontFamily: theme.fonts.olms_regular,
    color: theme.colors.olms_primary_black,
    letterSpacing: 0.1,
    flex: 1,
  },
  // Legacy address styles
  legacyAddressContainer: {
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 8,
    marginTop: 24,
    marginBottom: 64,
    padding: 24,
  },
  legacyAddressContent: {
    marginTop: 8,
  },
  // Button styles for verification
  verifyButtonContainer: {
    flex: 1,
    height: 50,
    justifyContent: 'center',
    paddingTop: 10,
    paddingLeft: 8,
  },
  verifyButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  verifyButtonText: {
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '600',
    fontFamily: theme.fonts.olms_semibold,
    letterSpacing: 0.3,
  },
  verificationRequiredText: {
    fontSize: theme.fontSizes.olms_x_small,
    fontWeight: '600',
    fontFamily: theme.fonts.olms_semibold,
    color: theme.colors.olms_error_red,
    marginTop: 4,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
});

