import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../../shared/utilities/messages';
import {
  AadharNumberValidation,
  addressValidation,
  booleanValidation,
  EncryptedAadhaarValidation,
  nameValidation,
} from '../../../../shared/validation/validation-schema';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { theme } from '../../../theme/core';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { IdType } from '../../../../shared/utilities/enum/idType';
import OLMSRadioGroup from '../../../shared/components/OLMSRadioGroup';
import { InsecticideFormData } from '../../../../shared/interfaces/pesticides/insecticide/insecticideFormData.interface';
import { InsecticideApplication } from '../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { InsecticideAddress } from '../../../../shared/interfaces/pesticides/insecticide/insecticideAddress.interface';
import AadhaarInputField from '../../../shared/components/AadhaarInputField';
import { decryptAadhaar, encryptAadhaar } from '../../../../shared/utilities/crypto/aadhaarCryptoUtils';
import { RetailerType } from '../../../../shared/interfaces/pesticides/insecticide/insecticideFirmDetails.interface';

interface Step {
  nextStep: (
    data: Partial<InsecticideFormData>,
  ) => void;
  prevStep: () => void;
  pesticidesData: InsecticideApplication;
}

const StepTwoScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const insecticideFirmDetails = pesticidesData?.formData?.insecticideFirmDetails ?? {};
  const stockedAddress = pesticidesData?.formData?.stockedAddress ?? {} as InsecticideAddress;
  let decryptedAadhaar = '';
  try {
    decryptedAadhaar = insecticideFirmDetails.concernAdharNumber
      ? decryptAadhaar(insecticideFirmDetails.concernAdharNumber || '') as any
      : '';
  } catch (error) {
    console.error('Error decrypting Aadhaar:', error);
  }
  const firmDetailsSchema = z.object({
    firmName: nameValidation('Firm Name is required'),
    dealerType: z.nativeEnum(IdType, {
      errorMap: () => ({ message: 'Dealer Type is required' }),
    }),
    concernName: nameValidation('Concerned Person Name'),
    concernAdharNumber: EncryptedAadhaarValidation(),
    address: addressValidation(false, true, false, true, false, true),
  });


  const steptwoValidation = z.object({
    insecticideFirmDetails: firmDetailsSchema,
    stockedAddress: z.object({
      address: addressValidation(false, true, false, true, false, true),
      isAddressInResidentialArea: booleanValidation('Need to select Yes/No'),
      isFoodArticalsStored: booleanValidation('Need to select Yes/No')
    }),
  });

  const _defaultValues: Partial<InsecticideFormData> = {
    insecticideFirmDetails: {
      firmName: insecticideFirmDetails?.firmName || '',
      dealerType: insecticideFirmDetails?.dealerType || '',
      concernName: insecticideFirmDetails?.concernName || '',
      concernAdharNumber: decryptedAadhaar || '',
      address: {
        doorNo: insecticideFirmDetails?.address?.doorNo || '',
        location: insecticideFirmDetails?.address?.location || '',
        district: insecticideFirmDetails?.address?.district || '',
        subDivision: insecticideFirmDetails?.address?.subDivision || '',
        mmc: insecticideFirmDetails?.address?.mmc || '',
        vtc: insecticideFirmDetails?.address?.vtc || '',
        pinCode: insecticideFirmDetails?.address?.pinCode || '',
      }
    },
    stockedAddress: {
      address: {
        doorNo: stockedAddress.address?.doorNo || '',
        location: stockedAddress.address?.location || '',
        district: stockedAddress.address?.district || '',
        subDivision: stockedAddress.address?.subDivision || '',
        mmc: stockedAddress.address?.mmc || '',
        vtc: stockedAddress.address?.vtc || '',
        pinCode: stockedAddress.address?.pinCode || '',
      },
      isAddressInResidentialArea: stockedAddress.isAddressInResidentialArea ?? undefined,
      isFoodArticalsStored: stockedAddress.isFoodArticalsStored ?? undefined,
    },
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Partial<InsecticideFormData>>({
    resolver: zodResolver(steptwoValidation),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [insecticideFirmDetails, reset, stockedAddress, control._defaultValues]);

  const handleStepTwo = (data: Partial<InsecticideFormData>) => {
    // Encrypt Aadhaar before submitting
    const aadhaarValue = data.insecticideFirmDetails?.concernAdharNumber || '';
    const encryptedAadhaar = aadhaarValue ? encryptAadhaar(aadhaarValue) : '';

    const applicationData = {
      ...data,
      insecticideFirmDetails: {
        ...data.insecticideFirmDetails,
        firmName: data.insecticideFirmDetails?.firmName || '',
        dealerType: data.insecticideFirmDetails?.dealerType || '' as RetailerType,
        concernName: data.insecticideFirmDetails?.concernName || '',
        concernAdharNumber: encryptedAadhaar || '', // Use encrypted Aadhaar
        address: {
          doorNo: data.insecticideFirmDetails?.address?.doorNo || '',
          location: data.insecticideFirmDetails?.address?.location || '',
          district: data.insecticideFirmDetails?.address?.district || '',
          subDivision: data.insecticideFirmDetails?.address?.subDivision || '',
          mmc: data.insecticideFirmDetails?.address?.mmc || '',
          vtc: data.insecticideFirmDetails?.address?.vtc || '',
          pinCode: data.insecticideFirmDetails?.address?.pinCode || '',
        },
      },
    };
    nextStep(applicationData);
  };
  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const idTypeData = [
    { label: 'Proprietorship', value: IdType.PROPRIETOR },
    { label: 'Managing Director/CEO', value: IdType.MD },
    { label: 'Managing Partner', value: IdType.MP },
    { label: 'Convenor', value: IdType.CR },
  ];

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Firm (Ownership) details</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>

      <View style={styles.topMargin}>
        <OLMSInputField
          label={Messages.DisplayMessages.firm.name}
          control={control}
          name="insecticideFirmDetails.firmName"
          errorMessage={errors?.insecticideFirmDetails?.firmName?.message}
        />
        <OLMSInputField
          label="Name of the concerned"
          control={control}
          name="insecticideFirmDetails.concernName"
          errorMessage={errors?.insecticideFirmDetails?.concernName?.message}
        />
        <OLMSSelectField
          label="Ownership type"
          data={idTypeData}
          control={control}
          name="insecticideFirmDetails.dealerType"
          errorMessage={errors?.insecticideFirmDetails?.dealerType?.message}
        />
        <AadhaarInputField
          label="Aadhaar Number of the concerned"
          control={control}
          name="insecticideFirmDetails.concernAdharNumber"
          errorMessage={errors?.insecticideFirmDetails?.concernAdharNumber?.message}
          editable={true}
        />
      </View>
      <View style={{ marginTop: 20 }}>
        <OLMSAddressField
          control={control}
          namePrefix="insecticideFirmDetails.address"
          title="Address of the concern"
          errors={errors.insecticideFirmDetails?.address}
        />
      </View>
      <View style={{ marginTop: 20 }}>
        <OLMSAddressField
          control={control}
          namePrefix="stockedAddress.address"
          title="Stored/Stocked Address"
          errors={errors.stockedAddress?.address}
        />
      </View>
      <View style={styles.bottomTextContainer}>
        <Text style={styles.questionText}>
          Whether any of above premises is situated in residential area
          <Text style={styles.requiredIcon}> *</Text>
        </Text>
      </View>
      <View>
        <OLMSRadioGroup
          control={control}
          name="stockedAddress.isAddressInResidentialArea"
          trueLabelText="Yes"
          falseLabelText="No"
        />
      </View>
      <View style={styles.bottomTextContainer}>
        <Text style={styles.questionText}>
          Whether food articles are also stored in any of the above premises
          <Text style={styles.requiredIcon}> *</Text>
        </Text>
      </View>
      <View>
        <OLMSRadioGroup
          control={control}
          name="stockedAddress.isFoodArticalsStored"
          trueLabelText="Yes"
          falseLabelText="No"
        />
      </View>
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepTwoPrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepTwo, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default StepTwoScreen;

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
    width: Platform.OS === 'android' ? 100 : 120,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 50,
    marginTop: 20,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  bottomTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  questionText: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  footer: {
    marginBottom: 50,
  }
});
