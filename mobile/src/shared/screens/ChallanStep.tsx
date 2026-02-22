import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Linking,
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
import { SeedsDistrictFormData } from '../../../shared/interfaces/seeds/district/seedsDistrictFormData';
import OLMSInputField from '../components/OLMSInputField';
import { Messages } from '../../../shared/utilities/messages';
import OLMSDatePicker from '../components/OLMSDatePicker';
import OLMSButton from '../components/OLMSButton';
import { theme } from '../../theme/core';
import {
  dateValidation,
  nameValidation,
  numberValidation,
} from '../../../shared/validation/validation-schema';
import { SeedsDistrictApplication } from '../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { z } from 'zod';
import { PesticidesBothFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesBothApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import { DistrictAmendmentType } from '../../../shared/interfaces/seeds/amendment/amendment.interface';
import { formStyles } from '../../seeds/steps/formstyles';
import { ChallanDetails } from '../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import {
  PesticidesApplication,
  PesticidesMarketingApplication,
  SeedsStateApplicationType,
  SeedsStateFormDataType,
} from '../../../shared/interfaces/seeds/seedsTypes';
import { Document } from '../../../shared/interfaces/document/document.interface';
import OlmsPdfuploading from '../components/OLMSPdfUploading';
import { PesticidesFormulationsFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesTechnicalFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { PesticidesFormulationsApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import { PesticidesTechnicalApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import OLMSSelectField from '../components/OLMSSelectField';
import { ChallanType } from '../../../shared/utilities/enum/challanType';
import { PesticidesNocFormBApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface';
import { PesticidesNocFormBFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import { PesticidesLeaveLicenseApplcation } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { PesticidesLeaveLicenseFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { NonFumigationFormData } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { NonFumigationApplication } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { BioPesticidesFormData } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { BioPesticidesApplication } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { PesticidesFumigationApplication } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesFumigationFormData } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { InsecticideFormData } from '../../../shared/interfaces/pesticides/insecticide/insecticideFormData.interface';
import { InsecticideApplication } from '../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { FertilizersManufacturingA2LicenseFormData } from '../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizersManufacturingFLicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { FertilizersManufacturingFLicenseFormData } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersRetailFormData } from '../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerRetailApplication } from '../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import {
  FertilizersRetailRenewalApplication,
  FertilizersRetailRenewalFormData,
} from '../../../shared/interfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import { FertilizersWholesaleApplication } from '../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersWholesaleFormData } from '../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { UserResponse } from '../interfaces/user-response.interface';
import { useKeychain } from '../utilities/async-storage';
import { BASE_URL } from '@env';
import CFMSPaymentModal from '../components/CFMSPaymentModal';
import { useLoadingSpinner } from '../components/OLMSLoading';
import axiosInstance from '../utilities/axios-interceptor';
import { PesticidesRenewalApplication, PesticidesRenewalFormData } from '../../../shared/interfaces/pesticides/renewal/pesticidesRenewalApplication';
import { useFocusEffect } from '@react-navigation/native';
interface Step {
  nextStep: (
    data: Partial<
      | SeedsDistrictFormData
      | SeedsStateFormDataType
      | PesticidesBothFormData
      | DistrictAmendmentType
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | PesticidesNocFormBFormData
      | PesticidesLeaveLicenseFormData
      | NonFumigationFormData
      | BioPesticidesFormData
      | PesticidesFumigationFormData
      | InsecticideFormData
      | FertilizersManufacturingFLicenseFormData
      | FertilizersManufacturingA2LicenseFormData
      | FertilizersRetailFormData
      | FertilizersRetailRenewalFormData
      | FertilizersWholesaleFormData
    >,
  ) => void;
  Application:
    | SeedsDistrictApplication
    | SeedsStateApplicationType
    | PesticidesBothApplication
    | PesticidesFormulationsApplication
    | PesticidesTechnicalApplication
    | PesticidesLeaveLicenseApplcation
    | PesticidesNocFormBApplication
    | BioPesticidesApplication
    | PesticidesFumigationApplication
    | InsecticideApplication
    | NonFumigationApplication
    | FertilizerManufacturingA2LicenseApplication
    | FertilizersManufacturingFLicenseApplication
    | FertilizerRetailApplication
    | FertilizersWholesaleApplication
    |PesticidesMarketingApplication
    | PesticidesApplication
  prevStep: () => void;
  isAmendment?: boolean;
  customStyleContainer?: ViewStyle;
  isSeed?: boolean;
  isFertilizerA2?: boolean;
  onRefreshChallan?:()=>void;
  isRenewal?: boolean;
}

const 
ChallanStep: React.FC<Step> = ({
  nextStep,
  prevStep,
  Application,
  customStyleContainer,
  isAmendment,
  isSeed = false,
  isFertilizerA2 = false,
  onRefreshChallan,
  isRenewal
}) => {

  const challanDetails = !isAmendment
    ? Application?.formData?.challanDetails
    : isRenewal ? Application?.renewalData?.challanDetails
    : Application?.amendmentData?.challanDetails;
    console.log('challanDetails', isRenewal,challanDetails);
  const [cfmsModalVisible, setCfmsModalVisible] = useState(false);
  const [cfmsHtml, setCfmsHtml] = useState<string | null>(null);
  const [paymentDone, setPaymentDone] = useState(false);

  const challanDetailsSchemaa = z.object({
    challanDetails: z.object({
      departmentCode: z.string(),
      headOfAccount: z.string(),
      DDOCode: z.string(),
      serviceCode: z.string(),
      challanDate: dateValidation('Challan date'),
      amount: numberValidation('Amount'),
      name: z.string().min(1, 'Applicant name is required'),
      mobileNumber: z.string().regex(/^\d{10}$/, 'Mobile number must be 10 digits'),
      email: z.string().email('Invalid email address'),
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
        departmentCode: challanDetails?.dc || 'AGC02',
        headOfAccount: challanDetails?.hoa || '0401008000081000000VN',
        DDOCode: challanDetails?.ddoCode || '27030102004',
        serviceCode: challanDetails?.serviceCode || '1006',
        challanDate: challanDetails?.challanDate || undefined,
        amount: challanDetails?.amount || undefined,
        name: Application?.formData?.applicantDetails?.fullName || '',
        mobileNumber: Application?.formData?.applicantDetails?.mobileNumber || '',
        email: Application?.formData?.applicantDetails?.emailID || '',
      },
    },
  });
  useEffect(()=>{
    if(!cfmsModalVisible){
      onRefreshChallan?.();
    }
  },[cfmsModalVisible])
  useEffect(() => {
    const success = isAmendment
      ? Application?.amendmentData?.challanDetails?.paymentStatus === 'Success'
      : isRenewal ? Application?.renewalData?.challanDetails?.paymentStatus === 'Success'
      : Application?.formData?.challanDetails?.paymentStatus === 'Success';
      
    setPaymentDone(success);
    console.log('Payment status updated:', success);
  }, [Application, isAmendment]);

  // Initialize payment status on component mount
  useEffect(() => {
    const initialPaymentStatus = isAmendment
      ? Application?.amendmentData?.challanDetails?.paymentStatus === 'Success'
      : isRenewal ? Application?.renewalData?.challanDetails?.paymentStatus === 'Success'
      : Application?.formData?.challanDetails?.paymentStatus === 'Success';
    
    setPaymentDone(initialPaymentStatus);
    console.log('Initial payment status:', initialPaymentStatus);
  }, []);


  useEffect(() => {
    if (challanDetails) {
      const formData = {
        challanDetails: {
          departmentCode: challanDetails?.dc || 'AGC02',
          headOfAccount: challanDetails?.hoa || '0401008000081000000VN',
          DDOCode: challanDetails?.ddoCode || '27030102004',
          serviceCode: challanDetails?.serviceCode || '1006',
          challanDate: challanDetails?.challanDate || new Date(),
          amount: challanDetails?.amount || Application?.formData?.challanDetails?.amount || undefined,
          name: challanDetails?.rn || Application?.formData?.applicantDetails?.fullName || '',
          mobileNumber: challanDetails?.mobile || Application?.formData?.applicantDetails?.mobileNumber || '',
          email: challanDetails?.email || Application?.formData?.applicantDetails?.emailID || '',
        },
      };
      
      reset(formData);
      console.log('Form reset with data:', formData);
    }
  }, [challanDetails, reset, Application?.formData?.applicantDetails]);

  // Add periodic payment status check
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (cfmsModalVisible && !paymentDone) {
      interval = setInterval(() => {
        const currentPaymentStatus = isAmendment
          ? Application?.amendmentData?.challanDetails?.paymentStatus
          : isRenewal ? Application?.renewalData?.challanDetails?.paymentStatus
          : Application?.formData?.challanDetails?.paymentStatus;
        
        if (currentPaymentStatus === 'Success') {
          setPaymentDone(true);
          setCfmsModalVisible(false);
          clearInterval(interval);
        }
      }, 3000); // Check every 3 seconds
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [cfmsModalVisible, paymentDone, Application, isAmendment]);

  const handleChallanStep = (
    data: Partial<
      | SeedsDistrictFormData
      | SeedsStateFormDataType
      | PesticidesBothFormData
      | DistrictAmendmentType
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | PesticidesNocFormBFormData
      | PesticidesLeaveLicenseFormData
      | BioPesticidesFormData
      | PesticidesFumigationFormData
      | InsecticideFormData
      | FertilizersManufacturingA2LicenseFormData
      | FertilizersRetailFormData
      | FertilizersRetailRenewalFormData
    >,
  ) => {
    nextStep(data);
  };

  const handleValidations = (errors: unknown) => {
    console.log('validation errors1', JSON.stringify(errors));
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

  const { getItem } = useKeychain();
  const { showLoading, hideLoading } = useLoadingSpinner();

  // Add payment success handler
  // const handlePaymentSuccess = async () => {
  //   try {
  //     showLoading();
  //     // Update the application data with payment success status
  //     const updatedFormData = isAmendment
  //       ? {
  //           amendmentData: {
  //             ...Application?.amendmentData,
  //             challanDetails: {
  //               ...Application?.amendmentData?.challanDetails,
  //             },
  //           }
  //         } as any
  //       : {
  //           challanDetails: {
  //             ...Application?.formData?.challanDetails,
  //           },
  //         } as any;
      
  //     // Call nextStep to update the application data
  //     nextStep(updatedFormData);
  //     setPaymentDone(true);
  //     setCfmsModalVisible(false);
      
  //     // Update local state to reflect payment success
  //     if (!isAmendment && Application?.formData?.challanDetails) {
  //       Application.formData.challanDetails.paymentStatus = 'Success';
  //     } else if (isAmendment && Application?.amendmentData?.challanDetails) {
  //       Application.amendmentData.challanDetails.paymentStatus = 'Success';
  //     }
  //   } catch (error) {
  //     console.error('Error updating payment status:', error);
  //     Alert.alert('Error', 'Failed to update payment status. Please try again.');
  //   } finally {
  //     hideLoading();
  //   }
  // };

const onPayPress = handleSubmit(async (data: any) => {
    try {
      showLoading();
      const userDetails = (await getItem('responseData')) as UserResponse;
      if (!userDetails?.accessToken) {
        Alert.alert('Error', 'User is not logged in.');
        return;
      }
      const updatedFormData = {
        ...Application,
        ...(isAmendment
          ? {
              amendmentData: {
                ...Application?.amendmentData,
                challanDetails: {
                  ...Application?.amendmentData?.challanDetails,
                  ...data.challanDetails,
                },
              }
            }
            :isRenewal?{
              renewalData: {
                ...Application?.renewalData,
                challanDetails: {
                  ...Application?.renewalData?.challanDetails,
                  ...data.challanDetails,
                },
              }
            }
          : {
              formData: {
                ...Application?.formData,
                challanDetails: {
                  ...Application?.formData?.challanDetails,
                  ...data.challanDetails,
                },
              }
            }
        )
      };

      //nextStep(updatedFormData);
      const returnUrl = `${BASE_URL}/payment-response`;
 

      
      const latestChallan = isAmendment 
        ? updatedFormData.amendmentData?.challanDetails 
        : isRenewal ? updatedFormData.renewalData?.challanDetails
        : updatedFormData.formData?.challanDetails;
      // console.log('Latest Challan Details:', latestChallan);
 
      if (latestChallan?.paymentStatus !== 'Success') {
        const requestBody = {
          dc: latestChallan.departmentCode,
          // dtId: `DT${Date.now()}`,
          rn: latestChallan.name,
          amount: latestChallan.amount,
          mobile: latestChallan.mobileNumber,
          email: latestChallan.email,
          hoa: latestChallan.headOfAccount,
          ddoCode: latestChallan.DDOCode,
          serviceCode: latestChallan.serviceCode,
          applicationId: Application.id,
          applicantId: Application.applicantId,
          applicationFormId: Application.applicationFormId,
          department: Application.department,
          status: Application.status,
          referenceNo: Application.referenceNo,
          returnUrl,
        };
 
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
          name={'challanDetails.departmentCode'}
          errorMessage={errors.challanDetails?.departmentCode?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.headOfAccount}
          control={control}
          name={'challanDetails.headOfAccount'}
          errorMessage={errors.challanDetails?.headOfAccount?.message}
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
          label={'amount'}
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
        // onPaymentSuccess={handlePaymentSuccess}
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
