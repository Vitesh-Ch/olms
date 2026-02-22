/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../shared/utilities/messages';
import {
  fullnameValidation,
  ageValidation,
  mobileNumberValidation,
  emailValidation,
  AadharNumberValidation,
  panNumberValidation,
  gstNumberValidation,
  addressValidation,
  ImageSchemaMobile,
} from '../../../shared/validation/validation-schema';
import OLMSButton from '../../shared/components/OLMSButton';
import OlmsFileUploader from '../../shared/components/OLMSFileUploader';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { theme } from '../../theme/core';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import upload from '../../shared/assets/upload.png';
import ChecklistModal, { LicenseType } from '../../home/ChecklistModal';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { PesticidesApplication } from '../../../shared/interfaces/seeds/seedsTypes';
import { PesticidesFumigationFormData } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { decryptAadhaar, encryptAadhaar } from '../../../shared/utilities/crypto/aadhaarCryptoUtils';
import AadhaarInputField from '../../shared/components/AadhaarInputField';

interface Step {
  nextStep: (data: Partial<PesticidesFumigationFormData>) => void;
  pesticidesData: PesticidesApplication;
  isMarketing?: boolean;
  licenseType?: LicenseType;
  isNotified?: boolean;
}

const PCOStepOne: React.FC<Step> = ({ nextStep, pesticidesData, licenseType }) => {
  const applicantDetails = pesticidesData?.formData?.applicantDetails ?? {};
  const applicantAddress = pesticidesData?.formData?.applicantAddress ?? {};
  const [checklistVisible, setChecklistVisible] = useState(false);
  let decryptedAadhaar = '' as any;
      try {
        decryptedAadhaar = applicantDetails.aadharNumber
          ? decryptAadhaar(applicantDetails.aadharNumber )
          : '';
      } catch (error) {
        console.error('Error decrypting Aadhaar:', error);
      }
  const applicantSchema = z.object({
    fullName: fullnameValidation(),
    mobileNumber: mobileNumberValidation(),
    age: ageValidation(),
    emailID: emailValidation(),
    aadharNumber: AadharNumberValidation(),
    panNumber: panNumberValidation(),
    gstNumber: gstNumberValidation(false),
    photo: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Photo is required',
      }),
    signature: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Signature is required',
      })
  });

  const stepOneValidation = z.object({
    applicantDetails: applicantSchema,
    applicantAddress: addressValidation(false,true,false,true,false,true),
  });
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = useSeeds();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(stepOneValidation),
    mode: 'all',
    defaultValues: {
      applicantDetails: {
        fullName: applicantDetails.fullName || '',
        age: applicantDetails.age || '',
        mobileNumber: applicantDetails.mobileNumber || '',
        aadharNumber: decryptedAadhaar|| '',
        gstNumber: applicantDetails.gstNumber || '',
        panNumber: applicantDetails.panNumber || '',
        emailID: applicantDetails.emailID || '',
        photo: applicantDetails?.photo,
        signature: applicantDetails?.signature,
      },
      applicantAddress: {
        doorNo: applicantAddress.doorNo || '',
        location: applicantAddress.location || '',
        district: applicantAddress.district || '',
        subDivision: applicantAddress.subDivision || '',
        mmc: applicantAddress.mmc || '',
        vtc: applicantAddress.vtc || '',
        pinCode: applicantAddress.pinCode || '',
        coordinates: applicantAddress.coordinates || '',
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      applicantDetails: {
        fullName: applicantDetails.fullName || '',
        age: applicantDetails.age || '',
        mobileNumber: applicantDetails.mobileNumber || '',
        aadharNumber: decryptedAadhaar || '',
        gstNumber: applicantDetails.gstNumber || '',
        panNumber: applicantDetails.panNumber || '',
        emailID: applicantDetails.emailID || '',
        photo: applicantDetails?.photo,
        signature: applicantDetails?.signature,
      },
      applicantAddress: {
        doorNo: applicantAddress.doorNo || '',
        location: applicantAddress.location || '',
        district: applicantAddress.district || '',
        subDivision: applicantAddress.subDivision || '',
        mmc: applicantAddress.mmc || '',
        vtc: applicantAddress.vtc || '',
        pinCode: applicantAddress.pinCode || '',
        coordinates: applicantAddress.coordinates || '',
      },
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [applicantDetails, applicantAddress, reset, control._defaultValues]);

  const openCheckList = () => {
    setChecklistVisible(true);
  };

  const handleStepOne = (data: Partial<PesticidesFumigationFormData>) => {
    const aadhaarValue = data.applicantDetails?.aadharNumber || '';
        const encryptedAadhaar = aadhaarValue ? encryptAadhaar(aadhaarValue) : '';
    
        const applicationData = {
          ...data,
          applicantDetails: {
            ...data.applicantDetails,
            fullName: data.applicantDetails?.fullName || '',
            fatherName: data.applicantDetails?.fatherName || '',
            age: data.applicantDetails?.age || undefined,
            mobileNumber: data.applicantDetails?.mobileNumber || '',
            alternateMobileNumber: data.applicantDetails?.alternateMobileNumber || '',
            aadharNumber: encryptedAadhaar || '',
            companyName: data.applicantDetails?.companyName || '',
            gstNumber: data.applicantDetails?.gstNumber || '',
            panNumber: data.applicantDetails?.panNumber || '',
            emailID: data.applicantDetails?.emailID || '',
            photo: data.applicantDetails?.photo ? data.applicantDetails?.photo : undefined,
            signature: data.applicantDetails?.signature ? data.applicantDetails?.signature : undefined,
          },
        };
    nextStep(applicationData);
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const handleImageDelete = (url: string, label: string) => {
    if (!url || !pesticidesData?.id) return;
    showLoading();
    try {
      const id = pesticidesData?.id;
      const application: any = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          applicantDetails: {
            ...pesticidesData.formData.applicantDetails,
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
          label={Messages.DisplayMessages.email_id}
          control={control}
          name="applicantDetails.emailID"
          errorMessage={errors.applicantDetails?.emailID?.message}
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
         <AadhaarInputField
          label={Messages.DisplayMessages.aadhar_no}
          control={control}
          name="applicantDetails.aadharNumber"
          errorMessage={
            typeof errors.applicantDetails?.aadharNumber === 'object' && errors.applicantDetails?.aadharNumber
              ? (errors.applicantDetails.aadharNumber as { message?: string }).message ?? undefined
              : undefined
          }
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
        title="Upload applicant photo"
        subTitle="Passport size photo is preferable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="applicantDetails.photo"
        errorMessage={errors.applicantDetails?.photo?.message}
        label="photo"
        id={pesticidesData?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
      />
      <OlmsFileUploader
        imageSource={upload}
        title="Upload applicant signature"
        subTitle="Passport size photo is preferable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="applicantDetails.signature"
        errorMessage={errors.applicantDetails?.signature?.message}
        label="photo"
        id={pesticidesData?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
      />
      <View style={{ marginTop: 20 }}>
        <OLMSAddressField
          control={control}
          namePrefix={'applicantAddress'}
          title="Address of the Applicant"
          errors={errors.applicantAddress}
        />
      </View>
      <ChecklistModal
        onClose={() => setChecklistVisible(false)}
        visible={checklistVisible}
        licenseType={licenseType || LicenseType.PESTICIDE_COMMERCIAL_PCO_FUMIGATION}
      />
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(
            (data) => handleStepOne(data as Partial<PesticidesFumigationFormData>),
            handleValidation,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
        />
      </View>
    </View>
  );
};

export default PCOStepOne;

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
    marginBottom: 20,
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
