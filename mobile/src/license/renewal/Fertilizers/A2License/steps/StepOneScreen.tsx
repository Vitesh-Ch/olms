/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { ManufacturingA2LicenseRenewalApplication, ManufacturingA2RenewalFormData } from '../../../../../../shared/interfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { Address } from 'react-native-maps';
import { FertilizersManufacturingA2LicenseFormData } from '../../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersRetailFormData } from '../../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { Messages } from '../../../../../../shared/utilities/messages';
import { fullnameValidation, ageValidation, mobileNumberValidation, emailValidation, AadharNumberValidation, panNumberValidation, newGSTNumberValidation, ImageSchemaMobile, addressValidation, EncryptedAadhaarValidation } from '../../../../../../shared/validation/validation-schema';
import { useSeeds } from '../../../../../composable/seeds';
import ChecklistModal, { LicenseType } from '../../../../../home/ChecklistModal';
import OLMSAddressField from '../../../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../../../shared/components/OLMSButton';
import OLMSFButton from '../../../../../shared/components/OLMSFButton';
import OlmsFileUploader from '../../../../../shared/components/OLMSFileUploader';
import OLMSInputField from '../../../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../../../shared/components/OLMSLoading';
import { theme } from '../../../../../theme/core';
import upload from '../../../../../shared/assets/upload.png';


interface Step {
  nextStep: (
    data: Partial<ManufacturingA2RenewalFormData>,
  ) => void;
  fertilizersData: ManufacturingA2LicenseRenewalApplication;
  isMarketing?: boolean;
  licenseType?: LicenseType;
}

const StepOneScreen: React.FC<Step> = ({
  nextStep,
  fertilizersData,
  licenseType,
}) => {
  const applicantDetails = fertilizersData?.renewalFormData?.applicantDetails ?? {};
  // const applicantAddress = fertilizersData?.renewalFormData?.applicantAddress ?? {};
  const [checklistVisible, setChecklistVisible] = useState(false);
  const applicantSchema = z.object({
    fullName: fullnameValidation(),
    fatherName: fullnameValidation(),
    age: ageValidation(),
    mobileNumber: mobileNumberValidation(),
    alternateMobileNumber: mobileNumberValidation(),
    emailID: emailValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    panNumber: panNumberValidation(),
    gstNumber: newGSTNumberValidation(true),
    photo: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Photo is required',
      }),
  });

  const stepOneValidation = z.object({
    applicantDetails: applicantSchema,
    applicantAddress: addressValidation(true),
  });
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = useSeeds();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(stepOneValidation),
    mode: 'all',
    defaultValues: {
      applicantDetails: {
        fullName: applicantDetails.fullName || '',
        fatherName: applicantDetails.fatherName || '',
        age: applicantDetails.age || '',
        mobileNumber: applicantDetails.mobileNumber || '',
        alternateMobileNumber: applicantDetails.alternateMobileNumber || '',
        emailID: applicantDetails.emailID || '',
        aadharNumber: applicantDetails.aadharNumber || '',
        panNumber: applicantDetails.panNumber || '',
        gstNumber: applicantDetails.gstNumber || '',
        photo: applicantDetails?.photo,
      },
      // applicantAddress: {
      //   doorNo: applicantAddress.doorNo || '',
      //   location: applicantAddress.location || '',
      //   district: applicantAddress.district || '',
      //   subDivision: applicantAddress.subDivision || '',
      //   mmc: applicantAddress.mmc || '',
      //   vtc: applicantAddress.vtc || '',
      //   pinCode: applicantAddress.pinCode || '',
      //   coordinates: applicantAddress.coordinates || '',
      // },
    },
  });

  useEffect(() => {
    const defaultValues = {
      applicantDetails: {
        fullName: applicantDetails.fullName || '',
        fatherName: applicantDetails.fatherName || '',
        age: applicantDetails.age || '',
        mobileNumber: applicantDetails.mobileNumber || '',
        alternateMobileNumber: applicantDetails.alternateMobileNumber || '',
        emailID: applicantDetails.emailID || '',
        aadharNumber: applicantDetails.aadharNumber || '',
        panNumber: applicantDetails.panNumber || '',
        gstNumber: applicantDetails.gstNumber || '',
        photo: applicantDetails?.photo,
      },
      // applicantAddress: {
      //   doorNo: applicantAddress.doorNo || '',
      //   location: applicantAddress.location || '',
      //   district: applicantAddress.district || '',
      //   subDivision: applicantAddress.subDivision || '',
      //   mmc: applicantAddress.mmc || '',
      //   vtc: applicantAddress.vtc || '',
      //   pinCode: applicantAddress.pinCode || '',
      //   coordinates: applicantAddress.coordinates || '',
      // },
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [applicantDetails,
    // applicantAddress,
    reset, control._defaultValues]);

  const openCheckList = () => {
    setChecklistVisible(true);
  };

  const handleStepOne = (
    data: Partial<FertilizersManufacturingA2LicenseFormData | FertilizersRetailFormData>,
  ) => {
    nextStep(data);
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const handleImageDelete = (url: string, label: string) => {
    if (!url || !fertilizersData?.id) return;
    showLoading();
    try {
      const id = fertilizersData?.id;
      const application: any = {
        ...fertilizersData,
        renewalFormData: {
          ...fertilizersData.renewalFormData,
          applicantDetails: {
            ...fertilizersData.renewalFormData.applicantDetails,
            [label]: {} as Document,
          },
        },
      };
      deleteUploadFile(url, id, application);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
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
          label="Alternate Mobile Number"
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
        <OLMSInputField
          label={Messages.DisplayMessages.aadhar_no}
          keyboardType="numeric"
          maxlength={12}
          control={control}
          name="applicantDetails.aadharNumber"
          errorMessage={errors.applicantDetails?.aadharNumber?.message}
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
        title="Upload applicant photo"
        subTitle="Passport size photo is preferable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="applicantDetails.photo"
        errorMessage={errors.applicantDetails?.photo?.message}
        label="photo"
        id={fertilizersData?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
      />
      {/* <View style={{ marginTop: 20 }}>
        <OLMSAddressField
          control={control}
          namePrefix={'applicantAddress'}
          title="Address of the Applicant"
          errors={errors.applicantAddress}
          setValue={setValue}
          onAddressSelect={(address: Address) => {
            setValue(`applicantAddress.coordinates`, address.coordinates || '');
            trigger(`applicantAddress.coordinates`);
          }}
          isGeo={true}
        />
      </View> */}
      <ChecklistModal
        onClose={() => setChecklistVisible(false)}
        visible={checklistVisible}
        licenseType={licenseType || LicenseType.FERTILIZER_MANUFACTURING_A2}
      />
      <View style={styles.buttonContainer}>
        <OLMSFButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(
            (data) => handleStepOne(data),
            handleValidation,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          isValid={isValid}
        />
      </View>
    </View>
  );
};

export default StepOneScreen;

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
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
});
