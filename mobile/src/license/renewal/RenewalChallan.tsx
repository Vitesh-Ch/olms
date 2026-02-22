import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Messages } from '../../../shared/utilities/messages';
import { theme } from '../../theme/core';
import {
  dateValidation,
  nameValidation,
  numberValidation,
} from '../../../shared/validation/validation-schema';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import { formStyles } from '../../seeds/steps/formstyles';
import { ChallanDetails } from '../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { ChallanType } from '../../../shared/utilities/enum/challanType';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import {
  RenewalApplicationType,
  RenewalFormDataType,
} from '../../../shared/interfaces/seeds/seedsTypes';

interface Step {
  nextStep: (data: Partial<RenewalFormDataType>) => void;
  Application: RenewalApplicationType;
  prevStep: () => void;
  isAmendment?: boolean;
  customStyleContainer?: ViewStyle;
}

const RenewalChallan: React.FC<Step> = ({
  nextStep,
  prevStep,
  Application,
  customStyleContainer,
  isAmendment,
}) => {
  const challanDetails = !isAmendment
    ? Application?.formData?.challanDetails
    : ({} as ChallanDetails);

  const challanDetailsSchemaa = z.object({
    challanDetails: z.object({
      challanNo: z
        .string()
        .refine((val) => /^[0-9]+$/.test(val), {
          message: 'Challan number must be numeric.',
        })
        .refine((val) => val.length === 14, {
          message: 'Must enter 14 numeric values.',
        }),
      challanDate: dateValidation('Challan date'),
      amount: numberValidation('Amount'),
      challanType: z.nativeEnum(ChallanType, {
        errorMap: () => ({ message: 'Bank/Treasury name is required' }),
      }),
      treasuryName: nameValidation('Treasury name'),
      location: nameValidation('location'),
      uploadChallanFile: z
        .custom<z.infer<typeof DocumentSchemaMobile>>()
        .refine((value) => value?.name && value.name.trim().length > 0, {
          message: 'Challan document is required',
        }),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(challanDetailsSchemaa),
    mode: 'onChange',
    defaultValues: {
      challanDetails: {
        challanNo: challanDetails?.challanNo || '',
        amount: challanDetails?.amount || 0,
        challanType: challanDetails?.challanType,
        challanDate: challanDetails?.challanDate ?? undefined,
        treasuryName: challanDetails?.treasuryName || '',
        location: challanDetails?.location || '',
        uploadChallanFile: challanDetails?.uploadChallanFile ?? ({} as Document),
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      challanDetails: challanDetails,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [challanDetails, reset, control._defaultValues]);

  const handleChallanStep = (data: Partial<RenewalFormDataType>) => {
    console.log('Validated Data step two:', data);
    nextStep(data);
  };

  const handleValidations = (errors: unknown) => {
    console.log('validation errors', errors);
  };

  const treasuryData = [
    { label: 'Bank', value: ChallanType.BANK },
    { label: 'Treasury', value: ChallanType.TREASURY },
  ];

  const handlePrevious = () => {
    prevStep();
  };

  const headOfAccount = {
    'Major Head': '0401-Crop Husbandary',
    'Minor Head': '800-Other Receipts',
    'Sub-Head': '81-Other Items',
    'DDO Code': '27000102006',
    DDO: 'COMM DIR OF AGR',
  };

  const selectedChallanType = watch('challanDetails.challanType');

  return (
    <View style={{ ...styles.formContainer, ...customStyleContainer }}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>{Messages.DisplayMessages.licenseFeeParticulars}</Text>
          <Text style={styles.requiredIcon}>*</Text>
          <TouchableOpacity onPress={() => {}}>
            <Ionicons
              name="information-circle"
              size={20}
              color="#4b5563"
              style={{ marginLeft: 5 }}
            />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.formDesciption}>{Messages.PageDescriptions.challanOrCFMSPG}</Text>
      <View style={styles.challanContainer}>
        <Text style={styles.subHeadingText}>Head of Account</Text>
        {Object.entries(headOfAccount).map(([key, value]) => (
          <View key={key} style={styles.row}>
            <Text style={styles.label}>{key}</Text>
            <Text style={styles.separator}>:</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.challanContainer}>
        <Text style={styles.subHeadingText}>Challan details</Text>
        <OLMSInputField
          label={Messages.DisplayMessages.challanaNo}
          control={control}
          name={'challanDetails.challanNo'}
          keyboardType="numeric"
          maxlength={14}
          errorMessage={errors.challanDetails?.challanNo?.message}
        />
        <OLMSDatePicker
          label="Date"
          name={`challanDetails.challanDate`}
          control={control}
          errorMessage={errors.challanDetails?.challanDate?.message}
          allowFutureDates={false}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.amount}
          keyboardType="numeric"
          control={control}
          name="challanDetails.amount"
          errorMessage={errors.challanDetails?.amount?.message}
        />
        <OLMSSelectField
          label={Messages.DisplayMessages.challanType}
          data={treasuryData}
          control={control}
          name="challanDetails.challanType"
          errorMessage={errors?.challanDetails?.challanType?.message}
        />
        <OLMSInputField
          label={selectedChallanType === ChallanType.BANK ? 'Bank Name' : 'Treasury Name'}
          control={control}
          name="challanDetails.treasuryName"
          errorMessage={errors.challanDetails?.treasuryName?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.location}
          control={control}
          name="challanDetails.location"
          errorMessage={errors.challanDetails?.location?.message}
        />
      </View>
      <OlmsPdfuploading
        title="Upload related documents"
        description="Supported formats: .pdf"
        control={control}
        name="challanDetails.uploadChallanFile"
        errorMessage={errors.challanDetails?.uploadChallanFile?.message}
        label="convictedDocs"
        application={Application}
      />

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleChallanStep, handleValidations)}
          // disabled={!isValid || isSubmitting}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default RenewalChallan;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  formDesciption: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    marginBottom: 10,
    lineHeight: 25,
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
    width: 180,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    paddingHorizontal: 0,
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
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 20,
  },
  galleryicon: { width: 45, height: 35, marginBottom: 10 },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  challanContainer: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_primary_white,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 5,
  },
  label: {
    fontWeight: 'bold',
    width: '35%',
  },
  separator: {
    width: 20,
    textAlign: 'center',
  },
  value: {
    flex: 1,
    textAlign: 'left',
  },
});
