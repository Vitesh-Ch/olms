import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../../../theme/core';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import { FertilizersManufacturingA2LicenseFormData } from '../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { LegacyFertilizerDetails } from '../../../../../shared/interfaces/legacy/legacy.interface';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../../composable/seeds';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { patterns } from '../../../../../shared/utilities/regEx';
import { nameValidation, fullnameValidation, ageValidation, mobileNumberValidation, emailValidation, AadharNumberValidation, panNumberValidation, gstNumberValidation, photoRequiredSchema } from '../../../../../shared/validation/validation-schema';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import ChecklistModal, { LicenseType } from '../../../../home/ChecklistModal';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { decryptAadhaar, encryptAadhaar } from '../../../../../shared/utilities/crypto/aadhaarCryptoUtils';
import AadhaarInputField from '../../../../shared/components/AadhaarInputField';
import { Document } from '../../../../../shared/interfaces/document/document.interface';

interface A2StepOneProps {
  fertilizersApplication: LegacyFertilizerDetails;
  nextStep: (data: Partial<FertilizersManufacturingA2LicenseFormData>) => void;
  prevStep: () => void;
}

const A2StepOne: React.FC<A2StepOneProps> = ({ fertilizersApplication, nextStep, prevStep }) => {
  const applicantDetails = fertilizersApplication?.formData?.applicantDetails ?? {};
  const applicantAddressDetails = (fertilizersApplication?.formData as FertilizersManufacturingA2LicenseFormData)?.applicantAddress ?? ({} as Address);
  const [checklistVisible, setChecklistVisible] = useState(false);
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = useSeeds();
  
  let decryptedAadhaar = '' as any;
  try {
    decryptedAadhaar = applicantDetails.aadharNumber
      ? decryptAadhaar(applicantDetails.aadharNumber || '')
      : '';
    console.log("decryptedAadhaar", decryptedAadhaar)
  } catch (error) {
    console.error('Error decrypting Aadhaar:', error);
  }

  const _defaultValues: Partial<FertilizersManufacturingA2LicenseFormData> = {
    applicantDetails: {
      fullName: applicantDetails.fullName || '',
      fatherName: applicantDetails.fatherName || '',
      age: applicantDetails.age,
      mobileNumber: applicantDetails.mobileNumber || '',
      alternateMobileNumber: applicantDetails.alternateMobileNumber || '',
      aadharNumber: decryptedAadhaar || '',
      gstNumber: applicantDetails.gstNumber || undefined,
      panNumber: applicantDetails.panNumber || undefined,
      emailID: applicantDetails.emailID || '',
      designation: applicantDetails.designation || '',
      photo: applicantDetails?.photo,
    },
    applicantAddress: {
      ...(applicantAddressDetails ?? {}),
      doorNo: applicantAddressDetails?.doorNo || '',
      location: applicantAddressDetails?.location || '',
      vtc: applicantAddressDetails?.vtc || '',
      mmc: applicantAddressDetails?.mmc || '',
      district: applicantAddressDetails?.district || '',
      subDivision: applicantAddressDetails?.subDivision || '',
      pinCode: applicantAddressDetails?.pinCode || '',
      coordinates: applicantAddressDetails?.coordinates || '',
    },
  };

  const addressValidation = z.object({
    doorNo: nameValidation('Door Number'),
    location: nameValidation('Street / Area / Location'),
    vtc: nameValidation('Village / Town / City'),
    mmc: nameValidation('Mandal / Muncipality'),
    district: nameValidation('District'),
    subDivision: nameValidation('Subdivision'),
    pinCode: z
      .string({ required_error: Messages.ErrorMessages.address.pincode.required })
      .min(1, { message: Messages.ErrorMessages.address.pincode.required })
      .length(6, { message: Messages.ErrorMessages.address.pincode.length })
      .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid }),
    coordinates:
      z
        .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
        .trim()
        .min(1, {
          message: Messages.ErrorMessages.address.coordinates.required,
        })
  });

  const applicantSchema = z.object({
    fullName: fullnameValidation(),
    fatherName: nameValidation(`Father's name`),
    age: ageValidation(),
    mobileNumber: mobileNumberValidation(),
    alternateMobileNumber: mobileNumberValidation(),
    emailID: emailValidation(),
    aadharNumber: AadharNumberValidation(),
    panNumber: panNumberValidation(false),
    gstNumber: gstNumberValidation(false),
    designation: nameValidation('Designation'),
    photo: photoRequiredSchema,
  });

  const stepOneValidation = z.object({
    applicantDetails: applicantSchema,
    applicantAddress: addressValidation,
  });

  const openCheckList = () => {
    setChecklistVisible(true);
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    trigger,
  } = useForm({
    resolver: zodResolver(stepOneValidation),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [
    applicantDetails,
    applicantAddressDetails,
    reset,
    control._defaultValues,
  ]);

  const handleImageDelete = async (url: string, label: string) => {
    if (!url || !fertilizersApplication?.id) return;
    showLoading();
    try {
      const id = fertilizersApplication?.id;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

  const handleStepOne = (
    data: Partial<FertilizersManufacturingA2LicenseFormData>,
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
        alternateMobileNumber: data.applicantDetails?.alternateMobileNumber || '',
        aadharNumber: encryptedAadhaar || '',
        gstNumber: data.applicantDetails?.gstNumber || undefined,
        panNumber: data.applicantDetails?.panNumber || undefined,
        emailID: data.applicantDetails?.emailID || '',
        designation: data.applicantDetails?.designation || '',
        photo: data.applicantDetails?.photo ? data.applicantDetails?.photo : undefined,
      },
      applicantAddress: {
        ...data.applicantAddress,
        doorNo: data.applicantAddress?.doorNo || '',
        location: data.applicantAddress?.location || '',
        vtc: data.applicantAddress?.vtc || '',
        mmc: data.applicantAddress?.mmc || '',
        subDivision: data.applicantAddress?.subDivision || '',
        district: data.applicantAddress?.district || '',
        pinCode: data.applicantAddress?.pinCode || '',
        coordinates: data.applicantAddress?.coordinates || '',
      },
    };

    nextStep(applicationData);
    console.log('A2 step one data', JSON.stringify(applicationData));
  };

  const handleValidation = (errors: unknown) => {
    console.log('errors for A2 step one', JSON.stringify(errors));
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
          label={Messages.DisplayMessages.mobile_number}
          keyboardType="numeric"
          maxlength={10}
          control={control}
          name="applicantDetails.mobileNumber"
          errorMessage={errors.applicantDetails?.mobileNumber?.message}
        />
        <OLMSInputField
          label={'Alternate Mobile Number'}
          keyboardType="numeric"
          maxlength={10}
          control={control}
          name="applicantDetails.alternateMobileNumber"
          errorMessage={errors.applicantDetails?.alternateMobileNumber?.message}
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
          label={Messages.DisplayMessages.pan_no_optional}
          maxlength={10}
          control={control}
          name="applicantDetails.panNumber"
          errorMessage={errors.applicantDetails?.panNumber?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.gst_no_optional}
          control={control}
          name="applicantDetails.gstNumber"
          maxlength={15}
          errorMessage={errors.applicantDetails?.gstNumber?.message}
        />
        <OLMSInputField
          label={'Designation'}
          control={control}
          name="applicantDetails.designation"
          errorMessage={errors.applicantDetails?.designation?.message}
        />
      </View>
      <OlmsFileUploader
        title="Upload Applicant Photo"
        subTitle="passport size photo is preferrable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="applicantDetails.photo"
        errorMessage={errors.applicantDetails?.photo?.message}
        label="photo"
        id={fertilizersApplication?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
      />
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>{'Address of Applicant'}</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <OLMSAddressField
        control={control}
        namePrefix="applicantAddress"
        errors={errors.applicantAddress}
        setValue={setValue}
        onAddressSelect={(data) => {
          setValue(`applicantAddress.coordinates`, data?.coordinates);
          trigger(`applicantAddress.coordinates`);
        }}
        isGeo={true}
      />
      <ChecklistModal
        onClose={() => setChecklistVisible(false)}
        visible={checklistVisible}
        licenseType={LicenseType.FERTILIZER_MANUFACTURING}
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

export default A2StepOne;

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
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10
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
  buttonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 10,
    marginBottom: 10
  },
});
