import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Address } from 'react-native-maps';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { z } from 'zod';
import { FertilizersManufacturingFLicenseFormData, FertilizersMixtureInfo } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizerManufacturingFLicenseRenewalFormData } from '../../../../../shared/interfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { Messages } from '../../../../../shared/utilities/messages';
import { patterns } from '../../../../../shared/utilities/regEx';
import { nameValidation, fullnameValidation, ageValidation, mobileNumberValidation, emailValidation, AadharNumberValidation, panNumberValidation, gstNumberValidation, imageSchema, EncryptedAadhaarValidation } from '../../../../../shared/validation/validation-schema';
import { useSeeds } from '../../../../composable/seeds';
import ChecklistModal, { LicenseType } from '../../../../home/ChecklistModal';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import OLMSCheckbox from '../../../../shared/components/OLMSCheckbox';
import { theme } from '../../../../theme/core';
import { FertilizersManufacturingFLicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';


interface StepOneProps {
  fertilizersApplication: FertilizersManufacturingFLicenseApplication;
  nextStep: (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => void;
  prevStep: () => void;
  licenseType?: LicenseType;
}

const StepOne: React.FC<StepOneProps> = ({ fertilizersApplication, nextStep, prevStep, licenseType }) => {
  const applicantDetails = fertilizersApplication?.formData?.applicantDetails ?? {};
  const existingApplicantAddress = fertilizersApplication?.formData?.applicantAddress ?? {};
  const existingPremisesAddress = fertilizersApplication?.formData?.premisesAddress ?? {};
  const existingStorageAddresses = Array.isArray(fertilizersApplication?.formData?.storageAddress)
    ? fertilizersApplication?.formData?.storageAddress
    : [];
  const proposedStorageAddress = fertilizersApplication?.renewalData?.renewalFormData?.praposedData?.storageAddress;
  console.log('applicant details exixting: ', existingApplicantAddress)

  const [checklistVisible, setChecklistVisible] = useState(false);
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = useSeeds();

  const emptyAddress = {
    doorNo: '',
    location: '',
    vtc: '',
    mmc: '',
    district: '',
    subDivision: '',
    pinCode: '',
    coordinates: '',
  };


  // Default values for form
  const _defaultValues: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {

    applicantDetails: {
      fullName: applicantDetails.fullName || '',
      fatherName: applicantDetails.fatherName || '',
      age: applicantDetails.age,
      mobileNumber: applicantDetails.mobileNumber || '',
      alternateMobileNumber: applicantDetails.alternateMobileNumber || '',
      aadharNumber: applicantDetails.aadharNumber || '',
      gstNumber: applicantDetails.gstNumber || '',
      panNumber: applicantDetails.panNumber || '',
      emailID: applicantDetails.emailID || '',
      photo: applicantDetails?.photo,
      designation: applicantDetails.designation || '',
    },
    isApplicantAddressChange: fertilizersApplication
      ?.renewalData
      ?.renewalFormData
      ?.isApplicantAddressChange || false,
    isPremisesAddressChange: fertilizersApplication
      ?.renewalData
      ?.renewalFormData
      ?.isPremisesAddressChange || false,

    isApplicantNewComer: fertilizersApplication?.formData?.isNewComer,
    isQualified: fertilizersApplication?.formData?.order1985,
    isManufacturer: fertilizersApplication?.renewalData?.renewalFormData?.isManufacturer,
    firmName: fertilizersApplication?.renewalData?.renewalFormData?.isManufacturer ? fertilizersApplication?.renewalData?.renewalFormData?.firmName
      : undefined,
    praposedData: {

      applicantAddress: fertilizersApplication?.renewalData?.renewalFormData?.isApplicantAddressChange
        ?
        {
          doorNo: existingApplicantAddress.doorNo || '',
          location: existingApplicantAddress.location || '',
          vtc: existingApplicantAddress.vtc || '',
          mmc: existingApplicantAddress.mmc || '',
          district: existingApplicantAddress.district || '',
          subDivision: existingApplicantAddress.subDivision || '',
          pinCode: existingApplicantAddress.pinCode || '',
          coordinates: existingApplicantAddress.coordinates || '',
        } : undefined,
      premisesAddress: fertilizersApplication?.renewalData?.renewalFormData?.isPremisesAddressChange
        ? {
          doorNo: existingPremisesAddress.doorNo || '',
          location: existingPremisesAddress.location || '',
          vtc: existingPremisesAddress.vtc || '',
          mmc: existingPremisesAddress.mmc || '',
          district: existingPremisesAddress.district || '',
          subDivision: existingPremisesAddress.subDivision || '',
          pinCode: existingPremisesAddress.pinCode || '',
          coordinates: existingPremisesAddress.coordinates || '',
        } : undefined,
      storageAddress:
        Array.isArray(proposedStorageAddress) && proposedStorageAddress.length > 0
          ?
          proposedStorageAddress : [{ ...emptyAddress }],
      fertilizersMixture: fertilizersApplication?.renewalData?.renewalFormData?.praposedData?.fertilizersMixture ?? {} as FertilizersMixtureInfo,
    },
    exsistingData: {
      fertilizersMixture: fertilizersApplication?.formData?.fertilizersMixture ?? {} as FertilizersMixtureInfo,
      applicantAddress: existingApplicantAddress,
      premisesAddress: existingPremisesAddress,
      storageAddress: fertilizersApplication?.formData?.storageAddress ?? [],

    },
  };



  // Validation schemas
  const addressValidation = z.object({
    doorNo: nameValidation('Door Number', undefined, true),
    location: nameValidation('Street / Area / Location'),
    vtc: nameValidation('Village / Town / City'),
    mmc: nameValidation('Mandal / Municipality'),
    district: nameValidation('District'),
    subDivision: nameValidation('Subdivision'),
    pinCode: z
      .string({ required_error: Messages.ErrorMessages.address.pincode.required })
      .min(1, { message: Messages.ErrorMessages.address.pincode.required })
      .length(6, { message: Messages.ErrorMessages.address.pincode.length })
      .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid }),
    coordinates: z
      .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
      .trim()
      .min(1, { message: Messages.ErrorMessages.address.coordinates.required }),
  });

  const applicantSchema = z.object({

    fullName: fullnameValidation(),
    fatherName: nameValidation(`Father's name`),
    age: ageValidation(),
    mobileNumber: mobileNumberValidation(),
    alternateMobileNumber: mobileNumberValidation().optional(),
    emailID: emailValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    panNumber: panNumberValidation(),
    gstNumber: gstNumberValidation(false).optional(),
    photo: imageSchema,
  });

  const stepOneValidation = z.object({
    // applicantDetails: applicantSchema,
    isApplicantAddressChange: z.boolean().optional(),
    isPremisesAddressChange: z.boolean().optional(),
    isManufacturer: z.boolean().optional(),
    firmName: z.string().optional(),
    praposedData: z.object({
      applicantAddress: addressValidation.optional(),
      premisesAddress: addressValidation.optional(),
      storageAddress: z.array(addressValidation).min(1, 'At least one storage address'),
    }),
  }).refine((vals) => {
    if (!vals.isApplicantAddressChange) return true;
    return addressValidation.safeParse(vals.praposedData.applicantAddress).success;
  }, {
    path: ['praposedData', 'applicantAddress'],
    message: 'Fill in all required fields of the Applicant Address.',
  })
    .refine((vals) => {
      if (!vals.isPremisesAddressChange) return true;
      return addressValidation.safeParse(vals.praposedData.premisesAddress).success;
    }, {
      path: ['praposedData', 'premisesAddress'],
      message: 'Fill in all required fields of the Premises Address.',
    })
    .refine((vals) => {
      if (!vals.isManufacturer) return true;
      const name = vals.firmName?.trim();
      if (!name) return false; // triggers "required"
      return name.length >= 10; // will trigger next error if too short
    }, {
      path: ['firmName'],
      message: 'Manufacturing Unit Name must be at least 10 characters'
    })

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    trigger,
    watch
  } = useForm({
    resolver: zodResolver(stepOneValidation),
    mode: 'all',
    defaultValues: _defaultValues,

  });

  const isApplicantAddressChangeRequested = watch('isApplicantAddressChange') ?? false;
  const isPremisesAddressChangeRequested = watch('isPremisesAddressChange') ?? false;
  const isManufacturingUnitChangeRequested = watch('isManufacturer') ?? false;

  useEffect(() => {
    if (isApplicantAddressChangeRequested) {
      setValue('praposedData.applicantAddress', existingApplicantAddress);
    } else {
      setValue('praposedData.applicantAddress', undefined);
    }
  }, [isApplicantAddressChangeRequested, setValue, existingApplicantAddress]);

  useEffect(() => {
    if (isPremisesAddressChangeRequested) {
      setValue('praposedData.premisesAddress', existingPremisesAddress);
    } else {
      setValue('praposedData.premisesAddress', undefined);
    }
  }, [isPremisesAddressChangeRequested, setValue, existingPremisesAddress]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'praposedData.storageAddress',
  });

  useEffect(() => {
    if (fields.length === 0) {
      append({ ...emptyAddress });
    }
  }, [fields.length, append]);

  useEffect(() => {
    reset(_defaultValues);
  }, [fertilizersApplication]);

  const openCheckList = () => {
    setChecklistVisible(true);
  };

  const handleImageDelete = async (url: string, label: string) => {
    if (!url || !fertilizersApplication?.id) return;
    showLoading();
    try {
      const id = fertilizersApplication?.id;
      const application: any = {
        ...fertilizersApplication,
        formData: {
          ...fertilizersApplication.formData,
          applicantDetails: {
            ...fertilizersApplication.formData.applicantDetails,
            [label]: {} as Document,
          },
        },
      };
      await deleteUploadFile(url, id, application);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handleStepOne = (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => {

    const renewalFormData: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {
      applicantDetails: {
        ...applicantDetails,
        fullName: applicantDetails.fullName || '',
        fatherName: applicantDetails.fatherName || '',
        age: applicantDetails.age,
        mobileNumber: applicantDetails.mobileNumber || '',
        alternateMobileNumber: applicantDetails.alternateMobileNumber || '',
        aadharNumber: applicantDetails.aadharNumber || '',
        gstNumber: applicantDetails.gstNumber || '',
        panNumber: applicantDetails.panNumber || '',
        emailID: applicantDetails.emailID || '',
        photo: data.applicantDetails?.photo || applicantDetails.photo,
        designation: applicantDetails?.designation || '',
      },
      isApplicantAddressChange: isApplicantAddressChangeRequested,
      isPremisesAddressChange: isPremisesAddressChangeRequested,
      isManufacturer: isManufacturingUnitChangeRequested,
      isQualified: data.isQualified || false,
      isApplicantNewComer: data.isApplicantNewComer || false,
      exsistingData: {
        fertilizersMixture:fertilizersApplication?.formData?.fertilizersMixture,
        applicantAddress: existingApplicantAddress,
        premisesAddress: existingPremisesAddress,
        storageAddress: existingStorageAddresses,
      },
      firmName: isManufacturingUnitChangeRequested ? data.firmName
        : undefined,
      praposedData: {
        applicantAddress: isApplicantAddressChangeRequested ? {
          doorNo: data.praposedData?.applicantAddress?.doorNo || '',
          location: data.praposedData?.applicantAddress?.location || '',
          vtc: data.praposedData?.applicantAddress?.vtc || '',
          mmc: data.praposedData?.applicantAddress?.mmc || '',
          district: data.praposedData?.applicantAddress?.district || '',
          subDivision: data.praposedData?.applicantAddress?.subDivision || '',
          pinCode: data.praposedData?.applicantAddress?.pinCode || '',
          coordinates: data.praposedData?.applicantAddress?.coordinates || '',
        } : undefined,
        premisesAddress: isPremisesAddressChangeRequested ? {
          doorNo: data.praposedData?.premisesAddress?.doorNo || '',
          location: data.praposedData?.premisesAddress?.location || '',
          vtc: data.praposedData?.premisesAddress?.vtc || '',
          mmc: data.praposedData?.premisesAddress?.mmc || '',
          district: data.praposedData?.premisesAddress?.district || '',
          subDivision: data.praposedData?.premisesAddress?.subDivision || '',
          pinCode: data.praposedData?.premisesAddress?.pinCode || '',
          coordinates: data.praposedData?.premisesAddress?.coordinates || '',
        } : undefined,
        storageAddress: data.praposedData?.storageAddress?.map(storage => ({
          doorNo: storage.doorNo || '',
          location: storage.location || '',
          vtc: storage.vtc || '',
          mmc: storage.mmc || '',
          district: storage.district || '',
          subDivision: storage.subDivision || '',
          pinCode: storage.pinCode || '',
          coordinates: storage.coordinates || '',
        })) || [],
        fertilizersMixture:data?.praposedData?.fertilizersMixture || {} as FertilizersMixtureInfo
      },
    };
    console.log("renewalFormData: ", renewalFormData?.applicantDetails?.designation)
    nextStep(renewalFormData);
  };

  const handleValidation = (errors: unknown) => {
    console.log('errors for step one', JSON.stringify(errors));
  };

  const handlePrevious = () => {
    prevStep();
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>{Messages.DisplayMessages.applicant_details}</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <OLMSButton
          title={Messages.DisplayMessages.view_check_list}
          onPress={openCheckList}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.buttonText}
        />
      </View>

      <View style={styles.topMargin}>
        <OLMSInputField
          label={Messages.DisplayMessages.full_name_of_applicant}
          control={control}
          name={'applicantDetails.fullName'}
          errorMessage={errors.applicantDetails?.fullName?.message}
          disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.fathers_name}
          control={control}
          name="applicantDetails.fatherName"
          errorMessage={errors.applicantDetails?.fatherName?.message}
          disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.age_of_applicant}
          keyboardType="numeric"
          control={control}
          name="applicantDetails.age"
          errorMessage={errors.applicantDetails?.age?.message}
          disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.mobile_number}
          keyboardType="numeric"
          maxlength={10}
          control={control}
          name="applicantDetails.mobileNumber"
          errorMessage={errors.applicantDetails?.mobileNumber?.message}
          disabled
        />
        <OLMSInputField
          label={'Alternate Mobile Number'}
          keyboardType="numeric"
          maxlength={10}
          control={control}
          name="applicantDetails.alternateMobileNumber"
          errorMessage={errors.applicantDetails?.alternateMobileNumber?.message}
          disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.email_id}
          control={control}
          name="applicantDetails.emailID"
          errorMessage={errors.applicantDetails?.emailID?.message}
          disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.aadhar_no}
          keyboardType="numeric"
          maxlength={12}
          control={control}
          name="applicantDetails.aadharNumber"
          errorMessage={errors.applicantDetails?.aadharNumber?.message}
          // disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.pan_no}
          maxlength={10}
          control={control}
          name="applicantDetails.panNumber"
          errorMessage={errors.applicantDetails?.panNumber?.message}
          disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.gst_no}
          control={control}
          name="applicantDetails.gstNumber"
          maxlength={15}
          errorMessage={errors.applicantDetails?.gstNumber?.message}
          disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.designation_of_applicant}
          control={control}
          name="applicantDetails.designation"
          errorMessage={errors.applicantDetails?.designation?.message}
          // disabled
        />
      </View>

      <OlmsFileUploader
        title="Upload Applicant Photo"
        subTitle="passport size photo is preferable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        editable={false}
        name="applicantDetails.photo"
        errorMessage={errors.applicantDetails?.photo?.message}
        label="photo"
        id={fertilizersApplication?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
      />

      {/* Existing Applicant Address Section (read-only) */}
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>Existing Address of Applicant</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <OLMSAddressField
        control={control}
        namePrefix="exsistingData.applicantAddress"
        setValue={setValue}
        isState={false}
        isGeo={true}
        isDisable={true}
      />

      {/* Applicant Address Change Checkbox */}
      <OLMSCheckbox
        text="Would you like to change the applicant address?"
        checked={isApplicantAddressChangeRequested}
        onChange={(checked: boolean) => setValue('isApplicantAddressChange', checked)}
      />

      {/* Proposed Applicant Address (editable when checkbox is checked) */}
      {isApplicantAddressChangeRequested && (
        <>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>Proposed Address of Applicant</Text>
            <Text style={styles.requiredIcon}>*</Text>
          </View>
          <OLMSAddressField
            control={control}
            namePrefix="praposedData.applicantAddress"
            errors={errors?.praposedData?.applicantAddress}
            setValue={setValue}
            onAddressSelect={(data) => {
              setValue(`praposedData.applicantAddress.coordinates`, data?.coordinates);
              trigger(`praposedData.applicantAddress.coordinates`);
            }}
            isGeo={true}
            isDisable={false}
          />
        </>
      )}

      {/* Order 1985 Qualification */}
      <View style={styles.headingTextContainer}>
        <View style={styles.textView}>
          <Text style={styles.text}>
            Does the applicant possess the qualification prescribed by the state government under sub-clause (1) of clause 14 of the Fertiliser (control) order 1985?
          </Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <Text>{control._defaultValues.isQualified ? 'Yes' : 'No'}</Text>
      </View>

      <View style={styles.headingTextContainer}>
        <View style={styles.textView}>
          <Text style={styles.text}>Is the applicant a new comer?</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <Text>{control._defaultValues.isApplicantNewComer ? 'Yes' : 'No'}</Text>
      </View>
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>Name of the Manufacturing Unit</Text>
      </View>
      <Text style={styles.textStyle} >{fertilizersApplication?.formData?.firmName ?? ''}</Text>
      <OLMSCheckbox
        text="Would you like to change Manufacturing Unit Name?"
        checked={isManufacturingUnitChangeRequested}
        onChange={(checked: boolean) => setValue('isManufacturer', checked)}
      />
      {isManufacturingUnitChangeRequested &&
        <OLMSInputField
          label={'Firm name'}
          control={control}
          name={'firmName'}
          errorMessage={errors.firmName?.message}
        />
      }

      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>Existing Premises Address</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>

      <OLMSAddressField
        control={control}
        namePrefix="exsistingData.premisesAddress"
        errors={errors?.exsistingData?.premisesAddress}
        setValue={setValue}
        isState={false}
        isDisable={true}
      />

      {/* Premises Address Change Checkbox */}
      <OLMSCheckbox
        text="Would you like to change the premises address?"
        checked={isPremisesAddressChangeRequested}
        onChange={(checked: boolean) => setValue('isPremisesAddressChange', checked)}
      />

      {/* Proposed Premises Address (editable when checkbox is checked) */}
      {isPremisesAddressChangeRequested && (
        <>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>Proposed Premises Address</Text>
            <Text style={styles.requiredIcon}>*</Text>
          </View>
          <OLMSAddressField
            control={control}
            namePrefix="praposedData.premisesAddress"
            errors={errors?.praposedData?.premisesAddress}
            setValue={setValue}
            isState={false}
            onAddressSelect={(data) => {
              setValue(`praposedData.premisesAddress.coordinates`, data?.coordinates);
              trigger(`praposedData.premisesAddress.coordinates`);
            }}
            isGeo={true}
            isDisable={false}
          />
        </>
      )}

      {/* Storage Address Section */}
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>Proposed Address of Storage</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>

      {fields.map((field, index) => (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Storage address {index + 1}</Text>
            {fields.length > 1 && (
              <TouchableOpacity onPress={() => remove(index)} style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                />
              </TouchableOpacity>
            )}
          </View>
          <OLMSAddressField
            control={control}
            namePrefix={`praposedData.storageAddress.${index}`}
            errors={errors?.praposedData?.storageAddress?.[index]}
            setValue={setValue}
            isState={false}
            onAddressSelect={(data) => {
              setValue(`praposedData.storageAddress.${index}.coordinates`, data?.coordinates);
              trigger(`praposedData.storageAddress.${index}.coordinates`);
            }}
            isGeo={true}
          />
          {index === fields.length - 1 && (
            <View style={styles.buttonContainer}>
              <OLMSButton
                title={'+ Add Storage'}
                onPress={() =>
                  append({
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    subDivision: '',
                    pinCode: '',
                    coordinates: '',
                  })
                }
                disabled={false}
                buttonSizeStyle={styles.nextButtonSize}
                buttonStyle={styles.nextButtonText}
              />
            </View>
          )}
        </View>
      ))}

      {/* Existing Storage Addresses (read-only) */}
      {/* {existingStorageAddresses.length > 0 && (
        <>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>Existing Address of Storage</Text>
            <Text style={styles.requiredIcon}>*</Text>
          </View>
          {existingStorageAddresses.map((address, index) => (
            <View key={`existing-storage-${index}`} style={styles.insideAddress}>
              <Text style={styles.cardHeader}>Existing Storage address {index + 1}</Text>
              <OLMSAddressField
                control={control}
                namePrefix={`existingStorageAddress.${index}`}
                errors={{}}
                setValue={() => { }}
                defaultValue={address}
                isState={false}
                isGeo={true}
                isDisable={true}
              />
            </View>
          ))}
        </>
      )} */}

      <ChecklistModal
        onClose={() => setChecklistVisible(false)}
        visible={checklistVisible}
        licenseType={LicenseType.FERTILIZER_MANUFACTURING_RENEWAL}
      />

      <View style={styles.buttonContainer}>
        <OLMSFButton
          title={'Next'}
          onPress={handleSubmit(handleStepOne, handleValidation)}
          disabled={false}
          buttonSizeStyle={styles.nextButtonSize1}
          buttonStyle={styles.nextButtonText}
          isValid={isValid}
        />
      </View>
    </View>
  );
};

export default StepOne;

const styles = StyleSheet.create({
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
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  topMargin: {
    marginTop: 10,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  textStyle: {
    marginVertical: 4,
    fontSize: theme.fontSizes.olms_medium,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 150 : 120,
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
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 5,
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
  text: {
    fontSize: 15,
    fontWeight: 'bold',
    lineHeight: 20,
    gap: 5,
  },
  headingTextContainer: {
    flexDirection: 'column',
    marginBottom: 10,
    marginTop: 20,
  },
  nextButtonSize: {
    justifyContent: 'center',
    width: Platform.OS === 'android' ? 110 : 130,
  },
  nextButtonSize1: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  insideAddress: {
    backgroundColor: theme.colors.olms_white_smoke,
    borderRadius: 10,
    padding: 10,
    width: '100%',
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    marginTop: 10,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeIcon: { flexDirection: 'row-reverse' },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  addButton: {
    width: '30%',
    height: Platform.OS === 'android' ? 50 : 70,
    backgroundColor: theme.colors.olms_success_green,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 0 : 100,
  },
  buttonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 10,
    marginBottom: 10,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 150 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
  },
});