/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../shared/utilities/messages';
import {
  fullnameValidation,
  nameValidation,
  ageValidation,
  mobileNumberValidation,
  emailValidation,
  AadharNumberValidation,
  panNumberValidation,
  gstNumberValidation,
  addressValidation,
  companyNameValidation,
  ImageSchemaMobile,
  EncryptedAadhaarValidation,
} from '../../../shared/validation/validation-schema';
import OLMSButton from '../../shared/components/OLMSButton';
import OlmsFileUploader from '../../shared/components/OLMSFileUploader';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { theme } from '../../theme/core';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import upload from '../../shared/assets/upload.png';
import { PesticidesBothFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { ApPesticideMarketingOwnProductsFormData } from '../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { PesticideCoMarketingFormData } from '../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import ChecklistModal, { LicenseType } from '../../home/ChecklistModal';
import { PesticidesFormulationsFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesTechnicalFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { PesticidesNocFormBFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import { PesticidesLeaveLicenseFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { PesticidesApplication } from '../../../shared/interfaces/seeds/seedsTypes';
import { NonFumigationFormData } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { BioPesticidesFormData } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { InsecticideFormData } from '../../../shared/interfaces/pesticides/insecticide/insecticideFormData.interface';
import { decryptAadhaar, encryptAadhaar } from '../../../shared/utilities/crypto/aadhaarCryptoUtils';
import AadhaarInputField from '../../shared/components/AadhaarInputField';


interface Step {
  nextStep: (
    data: Partial<
      | PesticidesBothFormData
      | ApPesticideMarketingOwnProductsFormData
      | NonApPesticidesMarketingOwnProductsFormData
      | PesticideCoMarketingFormData
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | PesticidesNocFormBFormData
      | PesticidesLeaveLicenseFormData
      | NonFumigationFormData
      | BioPesticidesFormData
      | InsecticideFormData
    >,
  ) => void;
  pesticidesData: PesticidesApplication;
  isMarketing?: boolean;
  licenseType?: LicenseType;
  isNotified?: boolean;
}

const StepOneScreen: React.FC<Step> = ({
  nextStep,
  pesticidesData,
  isMarketing,
  licenseType,
  isNotified,
}) => {
  const applicantDetails = pesticidesData?.formData?.applicantDetails ?? {};
  const applicantAddress = pesticidesData?.formData?.applicantAddress ?? {};
  const [checklistVisible, setChecklistVisible] = useState(false);
  let decryptedAadhaar = '' as any;
    try {
      decryptedAadhaar = applicantDetails.aadharNumber
        ? decryptAadhaar(applicantDetails.aadharNumber || '')
        : '';
    } catch (error) {
      console.error('Error decrypting Aadhaar:', error);
    }
  const applicantSchema = z.object({
    fullName: fullnameValidation(),
    fatherName: nameValidation(`Father's name`),
    age: ageValidation(),
    mobileNumber: mobileNumberValidation(),
    emailID: emailValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    panNumber: panNumberValidation(),
    gstNumber: gstNumberValidation(false),
    companyName: companyNameValidation(),
    photo: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Photo is required',
      }),
    signature: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Signature proof is required',
      }),
  });

  const stepOneValidation = z.object({
    applicantDetails: isMarketing
      ? applicantSchema.extend({ alternateMobileNumber: mobileNumberValidation() })
      : applicantSchema,
    applicantAddress: addressValidation(false ,true, false, true, false, true),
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
        fatherName: applicantDetails.fatherName || '',
        age: applicantDetails.age || '',
        mobileNumber: applicantDetails.mobileNumber || '',
        alternateMobileNumber: applicantDetails.alternateMobileNumber || '',
        aadharNumber:  decryptedAadhaar|| '',
        gstNumber: applicantDetails.gstNumber || '',
        panNumber: applicantDetails.panNumber || '',
        emailID: applicantDetails.emailID || '',
        companyName: applicantDetails.companyName || '',
        photo: applicantDetails?.photo,
        signature: applicantDetails?.signature,
        ...(isMarketing && { alternateMobileNumber: '' }),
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
        fatherName: applicantDetails.fatherName || '',
        age: applicantDetails.age || '',
        mobileNumber: applicantDetails.mobileNumber || '',
        alternateMobileNumber: applicantDetails.alternateMobileNumber || '',
        aadharNumber: decryptedAadhaar|| '',
        companyName: applicantDetails.companyName || '',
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

  const handleStepOne = (
    data: Partial<
      | PesticidesBothFormData
      | ApPesticideMarketingOwnProductsFormData
      | NonApPesticidesMarketingOwnProductsFormData
      | PesticideCoMarketingFormData
      | PesticidesNocFormBFormData
      | PesticidesLeaveLicenseFormData
      | BioPesticidesFormData
      | InsecticideFormData
    >,
  ) => {const aadhaarValue = data.applicantDetails?.aadharNumber || '';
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
        {isMarketing && (
          <OLMSInputField
            label="Alternate Mobile Number"
            keyboardType="numeric"
            maxlength={10}
            control={control}
            name="applicantDetails.alternateMobileNumber"
            errorMessage={errors.applicantDetails?.alternateMobileNumber?.message}
          />
        )}
        <OLMSInputField
          label={Messages.DisplayMessages.email_id}
          control={control}
          name="applicantDetails.emailID"
          errorMessage={errors.applicantDetails?.emailID?.message}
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
        <OLMSInputField
        label='Company Name'
        control={control}
        name="applicantDetails.companyName"
        errorMessage={errors.applicantDetails?.companyName?.message}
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
        title="Upload Your Signature"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="applicantDetails.signature"
        errorMessage={errors.applicantDetails?.signature?.message}
        label="signature"
        id={pesticidesData?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'signature')}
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
        licenseType={licenseType || LicenseType.PESTICIDES_MANUFACTURING}
        isNotified={isNotified}
      />
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(
            (data) => handleStepOne(data as Partial<PesticidesBothFormData> | Partial<BioPesticidesFormData>),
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
