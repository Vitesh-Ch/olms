/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Address } from '../../../../../../shared/interfaces/address/address.interface';
import { z } from 'zod';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizersManufacturingA2LicenseFormData } from '../../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersWholesaleApplication } from '../../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { Messages } from '../../../../../../shared/utilities/messages';
import { addressValidation } from '../../../../../../shared/validation/validation-schema';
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
import {
  FertilizersWholesaleRenewalApplication,
  FertilizersWholesaleRenewalFormData,
} from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import OLMSCheckbox from '../../../../../shared/components/OLMSCheckbox';

interface Step {
  nextStep: (data: Partial<FertilizersWholesaleRenewalFormData>) => void;
  fertilizersData: Partial<FertilizersWholesaleApplication>;
  isMarketing?: boolean;
  licenseType?: LicenseType;
}

const StepOneScreen: React.FC<Step> = ({ nextStep, fertilizersData, licenseType }) => {
  const applicantDetails = fertilizersData?.formData?.applicantDetails;
  const applicantAddress = fertilizersData?.formData?.applicantAddress;
  const praposedapplicantaddress =
    fertilizersData?.renewalData?.renewalFormData?.praposedData?.applicantAddress;
  const isApplicantAddressChanged =
    fertilizersData?.renewalData?.renewalFormData?.praposedData?.isApplicantAddressChanged;
  console.log('ISADPLLICANTADDRESS', isApplicantAddressChanged);
  console.log('praposedapplicantaddress', praposedapplicantaddress);
  const [checklistVisible, setChecklistVisible] = useState(false);
  const [isAddressChangeRequested, setIsAddressChangeRequested] =
    useState(isApplicantAddressChanged);

  const stepOneValidation = useMemo(() => {
    return z.object({
      praposedData: z
        .object({
          isApplicantAddressChanged: z.boolean().optional(),
          applicantAddress: addressValidation(true,true,false,true,false,true).optional(), 
        })
        .partial()
        .optional()
        .refine(
          (data) =>
            !data?.isApplicantAddressChanged || 
            (data.applicantAddress?.doorNo && data.applicantAddress?.location), 
          {
            message: 'Applicant address is required',
            path: ['applicantAddress'],
          },
        ),
    });
  }, [isAddressChangeRequested]);

  const defaultValues = {
    applicantDetails: {
      fullName: applicantDetails?.fullName || '',
      fatherName: applicantDetails?.fatherName || '',
      age: applicantDetails?.age || '',
      mobileNumber: applicantDetails?.mobileNumber || '',
      alternateMobileNumber: applicantDetails?.alternateMobileNumber || '',
      emailID: applicantDetails?.emailID || '',
      aadharNumber: applicantDetails?.aadharNumber || '',
      panNumber: applicantDetails?.panNumber || '',
      gstNumber: applicantDetails?.gstNumber || '',
      photo: applicantDetails?.photo,
    },
    exsistingData: {
      applicantAddress: {
        doorNo: applicantAddress?.doorNo || '',
        location: applicantAddress?.location || '',
        district: applicantAddress?.district || '',
        subDivision: applicantAddress?.subDivision || '',
        mmc: applicantAddress?.mmc || '',
        vtc: applicantAddress?.vtc || '',
        pinCode: applicantAddress?.pinCode || '',
        coordinates: applicantAddress?.coordinates || '',
      },
    },
    praposedData: isAddressChangeRequested
      ? {
          applicantAddress: {
            doorNo: praposedapplicantaddress?.doorNo || '',
            location: praposedapplicantaddress?.location || '',
            district: praposedapplicantaddress?.district || '',
            subDivision: praposedapplicantaddress?.subDivision || '',
            mmc: praposedapplicantaddress?.mmc || '',
            vtc: praposedapplicantaddress?.vtc || '',
            pinCode: praposedapplicantaddress?.pinCode || '',
            coordinates: praposedapplicantaddress?.coordinates || '',
          },
          isApplicantAddressChanged: isApplicantAddressChanged ?? false,
        }
      : undefined,
  };

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = useSeeds();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    trigger,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(stepOneValidation),
    mode: 'all',
    defaultValues,
  });

  useEffect(() => {
    const defaultValues = {
      applicantDetails: {
        fullName: applicantDetails?.fullName,
        fatherName: applicantDetails?.fatherName || '',
        age: applicantDetails?.age || '',
        mobileNumber: applicantDetails?.mobileNumber || '',
        alternateMobileNumber: applicantDetails?.alternateMobileNumber || '',
        emailID: applicantDetails?.emailID || '',
        aadharNumber: applicantDetails?.aadharNumber || '',
        panNumber: applicantDetails?.panNumber || '',
        gstNumber: applicantDetails?.gstNumber || '',
        photo: applicantDetails?.photo,
      },
      exsistingData: {
        applicantAddress: {
          doorNo: applicantAddress?.doorNo || '',
          location: applicantAddress?.location || '',
          district: applicantAddress?.district || '',
          subDivision: applicantAddress?.subDivision || '',
          mmc: applicantAddress?.mmc || '',
          vtc: applicantAddress?.vtc || '',
          pinCode: applicantAddress?.pinCode || '',
          coordinates: applicantAddress?.coordinates || '',
        },
      },
      praposedData: isAddressChangeRequested
        ? {
            applicantAddress: {
              doorNo: praposedapplicantaddress?.doorNo || '',
              location: praposedapplicantaddress?.location || '',
              district: praposedapplicantaddress?.district || '',
              subDivision: praposedapplicantaddress?.subDivision || '',
              mmc: praposedapplicantaddress?.mmc || '',
              vtc: praposedapplicantaddress?.vtc || '',
              pinCode: praposedapplicantaddress?.pinCode || '',
              coordinates: praposedapplicantaddress?.coordinates || '',
            },
            isApplicantAddressChanged: isApplicantAddressChanged ?? false,
          }
        : undefined,
    };

    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
    reset(defaultValues);
    setIsAddressChangeRequested(isApplicantAddressChanged ?? false);
  }, [
    applicantDetails,
    applicantAddress,
    praposedapplicantaddress,
    isApplicantAddressChanged,
    reset,
  ]);

  const openCheckList = () => {
    setChecklistVisible(true);
  };

  const handleStepOne = (data: Partial<FertilizersWholesaleRenewalFormData>) => {
    console.log('Step One Data:', data.praposedData?.isApplicantAddressChanged);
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
        formData: {
          ...fertilizersData.formData,
          applicantDetails: {
            ...(fertilizersData?.formData?.applicantDetails ?? {}),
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

  const handleCheckboxChange = (checked: boolean) => {
    setValue('praposedData.isApplicantAddressChanged', checked, { shouldValidate: true });
  
    setIsAddressChangeRequested(checked);
    console.log('making the isaplicantaddresschange value to true', checked);
  
    if (checked) {
      if (!getValues('praposedData.applicantAddress')) {
        setValue('praposedData.applicantAddress', {
          doorNo: '',
          location: '',
          district: '',
          subDivision: '',
          mmc: '',
          vtc: '',
          pinCode: '',
          coordinates: '',
        });
      }
    } else {
      setValue('praposedData.applicantAddress', undefined, { shouldValidate: true });
    }
    setTimeout(() => {
      trigger(undefined, { shouldFocus: false }); 
    }, 0);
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
          // disabled
        />
        <OLMSInputField
          label={Messages.DisplayMessages.fathers_name}
          control={control}
          name={'applicantDetails.fatherName'}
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
          label="Alternate Mobile Number"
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
          disabled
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
      <View style={{ marginTop: 20 }}>
        <OLMSAddressField
          control={control}
          namePrefix={'exsistingData.applicantAddress'}
          title="Address of the Applicant"
          // errors={errors.praposedData?.applicantAddress}
          setValue={setValue}
          onAddressSelect={(address: Address) => {
            setValue(`exsistingData.applicantAddress.coordinates`, address.coordinates || '');
            trigger(`exsistingData.applicantAddress.coordinates`);
          }}
          isGeo={true}
          isDisable
        />
      </View>
      <Controller
        name="praposedData.isApplicantAddressChanged"
        control={control}
        render={({ field: { value, onChange } }) => (
          <OLMSCheckbox
            text="Would you like to change the address?"
            checked={value ?? false}
            onChange={(checked) => {
              onChange(checked);
              handleCheckboxChange(checked);
            }}
          />
        )}
      />
      {/* <OLMSCheckbox
        text="Would you like to change the address?"
        checked={isAddressChangeRequested}
        onChange={handleCheckboxChange}
      /> */}

      {(isAddressChangeRequested || getValues('praposedData.applicantAddress')) && (
        <View style={{ marginTop: 20 }}>
          <OLMSAddressField
            control={control}
            namePrefix={'praposedData.applicantAddress'}
            title="New Address"
            errors={errors.praposedData?.applicantAddress}
            setValue={setValue}
            onAddressSelect={(address: Address) => {
              setValue(`praposedData.applicantAddress.coordinates`, address.coordinates || '');
              trigger(`praposedData.applicantAddress.coordinates`);
            }}
            isGeo={true}
          />
        </View>
      )}

      <ChecklistModal
        onClose={() => setChecklistVisible(false)}
        visible={checklistVisible}
        licenseType={licenseType || LicenseType.FERTILIZER_MANUFACTURING_A2}
      />
      <View style={styles.buttonContainer}>
        <OLMSFButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit((data) => handleStepOne(data), handleValidation)}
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
