import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { theme } from '../../theme/core';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { Messages } from '../../../shared/utilities/messages';
import { z } from 'zod';
import {
  AadharNumberValidation,
  ageValidation,
  booleanValidation,
  emailValidation,
  EncryptedAadhaarValidation,
  fullnameValidation,
  gstNumberValidation,
  landlineNumberValidation,
  mobileNumberValidation,
  nameValidation,
  nameValidationWithChars,
  panNumberValidation,
  photoRequiredSchema,
} from '../../../shared/validation/validation-schema';
import { SeedsDistrictApplication } from '../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import OlmsFileUploader from '../../shared/components/OLMSFileUploader';
import { SeedsDistrictFormData } from '../../../shared/interfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNonNotifiedFormData } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateNonNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication';
import ChecklistModal, { LicenseType } from '../../home/ChecklistModal';
import { SeedsStateBothApplication } from '../../../shared/interfaces/seeds/state/both/seedsStateBothApplication.interface';
import { SeedsStateBothFormData } from '../../../shared/interfaces/seeds/state/both/seedsStateBothFormData.interface';
import OLMSCheckbox from '../../shared/components/OLMSCheckbox';
import { formStyles } from './formstyles';
import OLMSRadioGroup from '../../shared/components/OLMSRadioGroup';
import { Address } from '../../../shared/interfaces/address/address.interface';
import { patterns } from '../../../shared/utilities/regEx';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import { Document } from '../../../shared/interfaces/document/document.interface';
import OLMSAddressFieldComponent from '../../shared/components/OLMSAddressFieldComponent';
import upload from '../../shared/assets/upload.png';
import AadhaarInputField from '../../shared/components/AadhaarInputField';
import { decryptAadhaar, encryptAadhaar } from '../../../shared/utilities/crypto/aadhaarCryptoUtils';
interface Step {
  nextStep: (
    data:
      | Partial<SeedsDistrictFormData>
      | Partial<SeedsStateNotifiedFormData>
      | Partial<SeedsStateNonNotifiedFormData>
      | Partial<SeedsStateBothFormData>,
  ) => void;
  seedsApplication:
  | SeedsDistrictApplication
  | SeedsStateNotifiedApplication
  | SeedsStateNonNotifiedApplication
  | SeedsStateBothApplication;
  prevStep?: () => void;
  licenseType?: LicenseType;
  // isNotified?: boolean;
  isNotified?: string;
}


const StepOne: React.FC<Step> = ({ nextStep, seedsApplication, licenseType, isNotified }) => {
  const applicantDetails = seedsApplication?.formData?.applicantDetails ?? {};
  const postalAddressDetails = seedsApplication?.formData?.postalAddress ?? ({} as Address);
  const permanentAddressDetails = seedsApplication?.formData?.permanentAddress ?? ({} as Address);
  const [checklistVisible, setChecklistVisible] = useState(false);
  const [isSameAddress, setIsSameAddress] = useState(false);

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = useSeeds();
  let decryptedAadhaar = '' as any;
  try {
    decryptedAadhaar = applicantDetails.aadharNumber
      ? decryptAadhaar(applicantDetails.aadharNumber || '')
      : '';
  } catch (error) {
    console.error('Error decrypting Aadhaar:', error);
  }
  const _defaultValues:
    | Partial<SeedsDistrictFormData>
    | Partial<SeedsStateNotifiedFormData>
    | Partial<SeedsStateNonNotifiedFormData>
    | Partial<SeedsStateBothFormData> = {
    applicantDetails: {
      fullName: applicantDetails.fullName || '',
      fatherName: applicantDetails.fatherName || '',
      age: applicantDetails.age,
      mobileNumber: applicantDetails.mobileNumber || '',
      aadharNumber: decryptedAadhaar || '',
      companyName: applicantDetails.companyName || '',
      gstNumber: applicantDetails.gstNumber || '',
      landLineNumber: applicantDetails.landLineNumber || '',
      panNumber: applicantDetails.panNumber || '',
      emailID: applicantDetails.emailID || '',
      photo: applicantDetails?.photo ?? undefined,
      addressProof: applicantDetails?.addressProof,
    },
    postalAddress: {
      ...(postalAddressDetails ?? {}),
      doorNo: postalAddressDetails?.doorNo || '',
      location: postalAddressDetails?.location || '',
      vtc: postalAddressDetails?.vtc || '',
      mmc: postalAddressDetails?.mmc || '',
      district: postalAddressDetails?.district || '',
      subDivision: postalAddressDetails?.subDivision || '',
      pinCode: postalAddressDetails?.pinCode || '',
      state: !postalAddressDetails?.isOutsideAp
        ? 'Andhra Pradesh'
        : postalAddressDetails?.state || '',
      isOutsideAp: postalAddressDetails?.isOutsideAp ?? false,
    },
    permanentAddress: {
      ...(permanentAddressDetails ?? {}),
      doorNo: permanentAddressDetails?.doorNo || '',
      location: permanentAddressDetails?.location || '',
      vtc: permanentAddressDetails?.vtc || '',
      mmc: permanentAddressDetails?.mmc || '',
      district: permanentAddressDetails?.district || '',
      subDivision: permanentAddressDetails?.subDivision || '',
      pinCode: permanentAddressDetails?.pinCode || '',
      state: !permanentAddressDetails?.isOutsideAp
        ? 'Andhra Pradesh'
        : permanentAddressDetails?.state || '',
      isOutsideAp: permanentAddressDetails?.isOutsideAp ?? false,
    },
  };

  const addressValidation = z.object({
    doorNo: nameValidationWithChars('Door Number'),
    location: nameValidationWithChars('Street / Area / Location'),
    vtc: nameValidation('Village / Town / City'),
    mmc: nameValidation('Mandal / Muncipality'),
    district: nameValidation('District'),
    subDivision: nameValidation('SubDivision'),
    pinCode: z
      .string({ required_error: Messages.ErrorMessages.address.pincode.required })
      .min(1, { message: Messages.ErrorMessages.address.pincode.required })
      .length(6, { message: Messages.ErrorMessages.address.pincode.length })
      .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid }),
    isOutsideAp: booleanValidation('This field'),
    state: nameValidation('State'),
  });

  const applicantSchema = z.object({
    fullName: fullnameValidation(),
    fatherName: nameValidation(`Father's name`),
    age: ageValidation(),
    landLineNumber: landlineNumberValidation(),
    mobileNumber: mobileNumberValidation(),
    emailID: emailValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    panNumber: panNumberValidation(),
    gstNumber: gstNumberValidation(false),
    photo: photoRequiredSchema,
    addressProof: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Address proof is required',
      }),
  }).refine((data) => data.photo != null, {
    path: ['photo'],
    message: 'Applicant photo is required',
  });

  const stepOneValidation = z.object({
    applicantDetails: applicantSchema,
    postalAddress: addressValidation,
    permanentAddress: addressValidation,
  });

  const {
    control,
    handleSubmit,
    formState: { errors , isSubmitting},
    trigger,
    reset,
    setValue,
    getValues,

  } = useForm({
    resolver: zodResolver(stepOneValidation),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  const postalAddress = useWatch({ control, name: 'postalAddress' });
  const permanentAddress = useWatch({ control, name: 'permanentAddress' });

  const isPostalAddressFilled = useMemo(() => {
    return (
      postalAddress?.district?.trim() &&
      postalAddress?.subDivision?.trim() &&
      postalAddress?.doorNo?.trim() &&
      postalAddress?.vtc?.trim() &&
      postalAddress?.mmc?.trim() &&
      postalAddress?.location?.trim() &&
      postalAddress?.pinCode?.trim() &&
      postalAddress?.isOutsideAp !== undefined
    );
  }, [postalAddress]);

  const areRadioButtonsSame = useMemo(() => {
    return postalAddress?.isOutsideAp === permanentAddress?.isOutsideAp;
  }, [postalAddress?.isOutsideAp, permanentAddress?.isOutsideAp]);

  const isCheckboxEnabled = useMemo(() => {
    return isPostalAddressFilled && areRadioButtonsSame;
  }, [isPostalAddressFilled, areRadioButtonsSame]);

  const isPostalAndPermanentAddressSame = useMemo(() => {
    const hasValidData = !!(
      postalAddress?.district &&
      postalAddress?.subDivision &&
      postalAddress?.doorNo &&
      postalAddress?.vtc &&
      postalAddress?.mmc &&
      postalAddress?.location &&
      postalAddress?.pinCode &&
      permanentAddress?.district &&
      permanentAddress?.subDivision &&
      permanentAddress?.doorNo &&
      permanentAddress?.vtc &&
      permanentAddress?.mmc &&
      permanentAddress?.location &&
      permanentAddress?.pinCode
    );

    return (
      hasValidData &&
      postalAddress.district === permanentAddress?.district &&
      postalAddress.subDivision === permanentAddress?.subDivision &&
      postalAddress.doorNo === permanentAddress?.doorNo &&
      postalAddress.vtc === permanentAddress?.vtc &&
      postalAddress.mmc === permanentAddress?.mmc &&
      postalAddress.location === permanentAddress?.location &&
      postalAddress.pinCode === permanentAddress?.pinCode &&
      postalAddress.isOutsideAp === permanentAddress?.isOutsideAp
    );
  }, [postalAddress, permanentAddress]);

  useEffect(() => {
    setIsSameAddress(isPostalAndPermanentAddressSame);
  }, [isPostalAndPermanentAddressSame]);

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [
    applicantDetails,
    postalAddressDetails,
    permanentAddressDetails,
    reset,
    control._defaultValues,
  ]);

  const openCheckList = () => {
    setChecklistVisible(true);
  };

  const handleCheckbox = (value: boolean) => {
    if (value) {
      const postalAddress = getValues('postalAddress');
      setValue('permanentAddress', postalAddress, { shouldValidate: true });
    } else {
      setValue(
        'permanentAddress',
        {
          doorNo: '',
          location: '',
          district: '',
          subDivision: '',
          mmc: '',
          vtc: '',
          pinCode: '',
          isOutsideAp: false,
        },
        { shouldValidate: true },
      );
    }
    setIsSameAddress(value);
  };

  const handleImageDelete = async (url: string, label: string) => {
    if (!url || !seedsApplication?.id) return;
    showLoading();
    try {
      const id = seedsApplication?.id;
      const application: any = {
        ...seedsApplication,
        formData: {
          ...seedsApplication.formData,
          applicantDetails: {
            ...seedsApplication.formData.applicantDetails,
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

  const handleStepOne = (
    data:
      | Partial<SeedsDistrictFormData>
      | Partial<SeedsStateNotifiedFormData>
      | Partial<SeedsStateNonNotifiedFormData>
      | Partial<SeedsStateBothFormData>,
  ) => {
    const aadhaarValue = data.applicantDetails?.aadharNumber || '';
    const encryptedAadhaar = aadhaarValue ? encryptAadhaar(aadhaarValue) : '';

    const applicationData = {
      ...data,
      applicantDetails: {
        ...data.applicantDetails,
        fullName: data.applicantDetails?.fullName || '',
        fatherName: data.applicantDetails?.fatherName || '',
        age: data.applicantDetails?.age,
        mobileNumber: data.applicantDetails?.mobileNumber || '',
        aadharNumber: encryptedAadhaar || '',
        companyName: seedsApplication?.formData?.applicantDetails?.companyName || '',
        gstNumber: data.applicantDetails?.gstNumber || '',
        landLineNumber: data.applicantDetails?.landLineNumber || '',
        panNumber: data.applicantDetails?.panNumber || '',
        emailID: data.applicantDetails?.emailID || '',
        photo: data.applicantDetails?.photo ? data.applicantDetails?.photo : undefined,
        addressProof: data.applicantDetails?.addressProof
          ? data.applicantDetails?.addressProof
          : undefined,
      },
    };
    nextStep(applicationData);
  };

  const handleValidation = (errors: unknown) => {
    console.log('errors for step one', JSON.stringify(errors));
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
        />
        <OLMSInputField
          label={Messages.DisplayMessages.fathers_name}
          control={control}
          name="applicantDetails.fatherName"
          errorMessage={errors.applicantDetails?.fatherName?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.age_of_applicant}
          keyboardType="numeric"
          control={control}
          name="applicantDetails.age"
          errorMessage={errors.applicantDetails?.age?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.land_line_no}
          keyboardType="numeric"
          maxlength={11}
          control={control}
          name="applicantDetails.landLineNumber"
          errorMessage={errors.applicantDetails?.landLineNumber?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.mobile_number}
          keyboardType="numeric"
          maxlength={10}
          control={control}
          name="applicantDetails.mobileNumber"
          errorMessage={errors.applicantDetails?.mobileNumber?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.email_id}
          control={control}
          name="applicantDetails.emailID"
          errorMessage={errors.applicantDetails?.emailID?.message}
        />
        <AadhaarInputField
          label={Messages.DisplayMessages.aadhar_no}
          control={control}
          name="applicantDetails.aadharNumber"
          errorMessage={errors.applicantDetails?.aadharNumber?.message}
          editable={true}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.pan_no}
          maxlength={10}
          control={control}
          name="applicantDetails.panNumber"
          errorMessage={errors.applicantDetails?.panNumber?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.gst_no}
          control={control}
          name="applicantDetails.gstNumber"
          maxlength={15}
          errorMessage={errors.applicantDetails?.gstNumber?.message}
        />
      </View>

      <OlmsFileUploader
        imageSource={upload}
        title="Upload Applicant Photo"
        subTitle="passport size photo is preferrable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="applicantDetails.photo"
        errorMessage={errors.applicantDetails?.photo?.message}
        label="photo"
        id={seedsApplication?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
      />

      <OlmsPdfuploading
        title="Upload Address proof"
        description="Supported formats: .pdf"
        control={control}
        name="applicantDetails.addressProof"
        errorMessage={errors.applicantDetails?.addressProof?.message}
        label="convictedDocs"
        application={seedsApplication}
      />

      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>
          {Messages.DisplayMessages.postal_address_of_applicant}
        </Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>

      <OLMSRadioGroup
        control={control}
        name="postalAddress.isOutsideAp"
        errorMessage={errors.postalAddress?.isOutsideAp?.message}
        falseLabelText="Inside AP"
        trueLabelText="Outside AP"
      />
      <OLMSAddressField
        control={control}
        namePrefix="postalAddress"
        errors={errors.postalAddress}
        setValue={setValue}
        isState
      />
{/* 
      <OLMSAddressFieldComponent
        control={control}
        namePrefix="postalAddress"
        errors={errors.postalAddress}
        setValue={setValue}
        isState
      /> */}

      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>
          {Messages.DisplayMessages.permanent_address_of_applicant}
        </Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>

      <OLMSRadioGroup
        control={control}
        name="permanentAddress.isOutsideAp"
        errorMessage={errors.postalAddress?.isOutsideAp?.message}
        falseLabelText="Inside AP"
        trueLabelText="Outside AP"
      />
      <OLMSCheckbox
        text="Same as Postal Address"
        checked={isSameAddress}
        disabled={!isCheckboxEnabled}
        onChange={handleCheckbox}
      />

      <OLMSAddressFieldComponent
        control={control}
        namePrefix="permanentAddress"
        errors={errors.permanentAddress}
        setValue={setValue}
        isState
      />

      <ChecklistModal
        onClose={() => setChecklistVisible(false)}
        visible={checklistVisible}
        licenseType={licenseType || LicenseType.SEED_DISTRICT_NEW}
        isNotified={isNotified}
      />

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepOne, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
          disabled={isSubmitting}
        />
      </View>
    </View>
  );
};

export default StepOne;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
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
  buttonSize: {
    width: Platform.OS === 'android' ? 150 : 160,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '500',
  },

  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  input: {
    borderColor: theme.colors.olms_success_green,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    height: Platform.OS === 'android' ? 45 : 40,
    marginBlockStart: 7,
    width: 350,
    backgroundColor: theme.colors.olms_primary_white,
    color: theme.colors.olms_primary_black,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
  },
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bottomSheet: { justifyContent: 'flex-end', margin: 0 },
  sheetContent: {
    backgroundColor: 'white',
    padding: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', color: '#008F83' },
  option: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  optionText: { fontSize: 16, marginLeft: 10 },
  icon: { width: 35, height: 30, marginLeft: 5 },
  galleryicon: { width: 45, height: 35, marginBottom: 10 },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
});
