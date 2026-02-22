import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {  PesticidesRenewalApplication } from '../../../../../shared/interfaces/pesticides/renewal/pesticidesRenewalApplication';
import z from 'zod';
import { dateValidation, nameValidation, numberValidation } from '../../../../../shared/validation/validation-schema';
import { useKeychain } from '../../../../shared/utilities/async-storage';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { UserResponse } from '../../../../shared/interfaces/user-response.interface';
import { BASE_URL } from '@env';
import { PesticidesApplication } from '../../../../../shared/interfaces/seeds/seedsTypes';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { formStyles } from '../../../../seeds/steps/formstyles';
import CFMSPaymentModal from '../../../../shared/components/CFMSPaymentModal';
import { theme } from '../../../../theme/core';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import axiosInstance from '../../../../shared/utilities/axios-interceptor';
import { commonjs } from 'globals';
interface Step {
  nextStep: (data: Partial<PesticidesRenewalApplication>) => void;
  Application: PesticidesApplication;
  prevStep: () => void;
  customStyleContainer?: ViewStyle;
  isFertilizerA2?: boolean;
}

const 
ChallanStep: React.FC<Step> = ({
  nextStep,
  prevStep,
  Application,
  customStyleContainer,
  isFertilizerA2 = false,
  
}) => {
  const challanDetails = Application?.renewalData?.challanDetails;
    //console.log('challanDetails', challanDetails);
  const [cfmsModalVisible, setCfmsModalVisible] = useState(false);
  const [cfmsHtml, setCfmsHtml] = useState<string | null>(null);
  const [paymentDone, setPaymentDone] = useState(false);

  const challanDetailsSchemaa = z.object({
    challanDetails: z.object({
      dc: z.string(),
      hoa: z.string(),
      DDOCode: z.string(),
      serviceCode: z.string(),
      challanDate: dateValidation('Challan date'),
      amount: numberValidation('Amount'),
      name: z.string().min(1, 'Applicant name is required'),
      mobileNumber: z.string().regex(/^\d{10}$/, 'Mobile number must be 10 digits'),
      email: z.string().email('Invalid email address'),
      location: nameValidation('location'),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(challanDetailsSchemaa),
    mode: 'onChange',
    defaultValues: {
      challanDetails: {
        dc: challanDetails?.dc || 'AGC02',
        hoa: challanDetails?.hoa || '0401008000081000000VN',
        DDOCode: challanDetails?.ddoCode || '27030102004',
        serviceCode: challanDetails?.serviceCode || '1020',
        rn: challanDetails?.rn || '',
        challanDate: challanDetails?.challanDate || undefined,
        amount: challanDetails?.amount || undefined,
        name: challanDetails?.rn || '',
        mobileNumber: challanDetails?.mobile || '',
        email: challanDetails?.email || '',
        location: challanDetails?.location || '',
      },
    },
  });
  useEffect(() => {
    const success = Application?.renewalData?.challanDetails?.paymentStatus === 'Success'
  console.log('success', success);
    setPaymentDone((prev) => (prev === success ? prev : success));
  }, [challanDetails]);

  useEffect(() => {
    const defaultValues = {
      challanDetails: challanDetails,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [challanDetails, reset]);

  const handleChallanStep = (
    data: Partial<
    PesticidesRenewalApplication
    >,
  ) => {
    nextStep(data);
  };

  const handleValidations = (errors: unknown) => {
    console.log('validation errors1', JSON.stringify(errors));
  };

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

  const { getItem } = useKeychain();
  const { showLoading, hideLoading } = useLoadingSpinner();


const onPayPress = handleSubmit(async (data: Partial<PesticidesRenewalApplication>) => {
    try {
      showLoading();
      const userDetails = (await getItem('responseData')) as UserResponse;
      if (!userDetails?.accessToken) {
        Alert.alert('Error', 'User is not logged in.');
        return;
      }
 
      const returnUrl = `${BASE_URL}/payment-response`;
      //console.log('Return URL:', returnUrl);
 
      const updatedFormData = {
        ...Application,
        renewalData: {
          ...Application.renewalData,
          id: Application.renewalData?.id || '',
          challanDetails: {
            ...(Application.renewalData?.challanDetails ?? {}),
            ...(data.challanDetails ?? {}),
          },
          formData: {
            ...Application.renewalData?.formData,
            requiredDocs: {
              ...(Application.renewalData?.formData?.requiredDocs ?? {}),
              ...(data.formData?.requiredDocs ?? {}),
            },
          },
        }
      };
      
      const latestChallan = updatedFormData.renewalData?.challanDetails || {};
      console.log('Latest Challan Details:', latestChallan);
 
      if (latestChallan?.paymentStatus !== 'Success') {
        const requestBody = {
          dc: latestChallan?.dc,
          // dtId: `DT${Date.now()}`,
          rn: `RN${Date.now()}`,
          amount: latestChallan?.amount,
          mobile: latestChallan?.mobile,
          email: latestChallan?.email,
          hoa: latestChallan?.hoa,
          ddoCode: latestChallan?.ddoCode,
          serviceCode: latestChallan?.serviceCode,
          applicationId: Application.id,
          applicantId: Application.applicantId,
          applicationFormId: Application.applicationFormId,
          department: Application.department,
          status: Application.status,
          referenceNo: Application.referenceNo,
          returnUrl,
        };
        //console.log('Request Body:', requestBody);
        const response = await axiosInstance.post(
          `${BASE_URL}/cfmsPaymentGateway/initiatePayment`,
          requestBody,
          {
            headers: {
              Authorization: `Bearer ${userDetails.accessToken}`,
            },
            responseType: 'text',
          }
        );
   
        setCfmsHtml(response.data);
        setCfmsModalVisible(true);
      } else {
        setPaymentDone(true);
      }
    } catch (error) {
      console.error('Payment initiation error:', error);
      Alert.alert('Error', 'Failed to initiate payment. Please try again.');
    } finally {
      hideLoading();
    }
  }, (validationErrors) => {
    console.log(' Validation failed on Pay:', validationErrors);
  }
  );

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
      {!isFertilizerA2 && (
        <Text style={styles.formDesciption}>{Messages.PageDescriptions.challanOrCFMSPG}</Text>
      )}
      {!isFertilizerA2 && (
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
      )}
      <View style={styles.challanContainer}>
        <Text style={styles.subHeadingText}>Challan details</Text>
        <OLMSInputField
          label={Messages.DisplayMessages.departmentCode}
          control={control}
          name={'challanDetails.dc'}
          errorMessage={errors.challanDetails?.dc?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.headOfAccount}
          control={control}
          name={'challanDetails.hoa'}
          errorMessage={errors.challanDetails?.hoa?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.DDOCode}
          control={control}
          name={'challanDetails.DDOCode'}
          errorMessage={errors.challanDetails?.DDOCode?.message}
          keyboardType="numeric"
        />
        <OLMSInputField
          label={Messages.DisplayMessages.serviceCode}
          control={control}
          name={'challanDetails.serviceCode'}
          errorMessage={errors.challanDetails?.serviceCode?.message}
          keyboardType="numeric"
        />
        <OLMSDatePicker
          label={Messages.DisplayMessages.challanDate}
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
        <OLMSInputField
          label={Messages.DisplayMessages.name}
          control={control}
          name={'challanDetails.name'}
          errorMessage={errors.challanDetails?.name?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.mobile_number}
          control={control}
          name={'challanDetails.mobileNumber'}
          errorMessage={errors.challanDetails?.mobileNumber?.message}
          maxlength={10}
          keyboardType='numeric'
        />
        <OLMSInputField
          label={Messages.DisplayMessages.email_id}
          control={control}
          name={'challanDetails.email'}
          errorMessage={errors.challanDetails?.email?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.location}
          control={control}
          name={'challanDetails.location'}
          errorMessage={errors.challanDetails?.location?.message}
        />
      </View>
      <View style={styles.paymentButtonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.pay}
          onPress={onPayPress}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>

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
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
          disabled={!paymentDone}
        />
      </View>
      <CFMSPaymentModal
        visible={cfmsModalVisible}
        onClose={() => setCfmsModalVisible(false)}
        htmlContent={cfmsHtml || ''}
      />
    </View>
  );
};

export default ChallanStep;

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
    marginTop: 10,
  },
  paymentButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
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