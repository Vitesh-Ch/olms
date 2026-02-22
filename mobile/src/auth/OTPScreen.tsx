import React, { useState, useRef, useEffect } from 'react';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import OLMSButton from '../shared/components/OLMSButton';
import { theme } from '../theme/core';
import { Messages } from '../../shared/utilities/messages';
import { authStyles } from './auth.style';
import { RootStackParamList } from '../routes/RootStackParam';
import { styles } from '../theme/stylesheet';
import { useAuth } from '../composable/auth';
import ShowModal from '../shared/components/ShowModal';
import Ionicons from 'react-native-vector-icons/Ionicons';
import grass from '../shared/assets/grass.png';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import { showErrorToast } from '../shared/utilities/toasts';
import { useKeychain } from '../shared/utilities/async-storage';
import { Applicant } from '../../shared/interfaces/applicant/Applicant.interface';
import { StaffStackParamList } from '../routes/StaffStackParam';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'UserTabs'>;
type StaffLoginScreenNavigationProp = StackNavigationProp<StaffStackParamList, 'InspectionDashboard'>;

interface OTPProps {
  subtitle?: string;
  setIsOtp: React.Dispatch<React.SetStateAction<boolean>>;
  number: string;
  isLogin?: boolean;
}

function OTPScreen({ subtitle, setIsOtp, number, isLogin }: OTPProps): React.JSX.Element {
  const [otp, setOTP] = useState<string[]>(Array(6).fill(''));
  const [timer, setTimer] = useState<number>(60);
  const [isResendDisabled, setIsResendDisabled] = useState<boolean>(false);
  const otpInputRefs = useRef<TextInput[]>([]);
  const [seedModalVisible, setSeedModalVisible] = useState(false);
  const { getItem } = useKeychain();
  const { loginApplicant, verifyApplicantWithOtp, verifyApplicantLoginWithOtp ,role , setRole, verifyStaffLoginWithOtp} = useAuth();
  const { showLoading, hideLoading } = useLoadingSpinner();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0 && isResendDisabled) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsResendDisabled(false);
      setTimer(60);
    }

    return () => clearInterval(interval);
  }, [timer, isResendDisabled]);

  const handleOTPInput = (text: string, index: number) => {
    const updatedOTP = [...otp];
    updatedOTP[index] = text;
    setOTP(updatedOTP);

    if (text && index < otpInputRefs.current.length - 1) {
      otpInputRefs.current[index + 1]?.focus();
    } else if (!text && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  useEffect(() => {
    otpInputRefs.current[0]?.focus();
  }, []);

  const handleLogin = async () => {
    const otpValue = otp.join('');
    showLoading();
    try {
      let res;
      if(role === 'applicant'){
      const item  =  await getItem<Applicant>('applicantData');
      if(item && !item?.txn && !item?.aadharNumber){
        showErrorToast('Something went wrong! ');
        return;
      }
       res = isLogin? await verifyApplicantLoginWithOtp(number, otpValue) : await verifyApplicantWithOtp(number, otpValue ,item,item?.txn , item?.aadharNumber);
    } else if(role === 'staff'){
      //send otp to staff endpoint 
      verifyStaffLoginWithOtp();
      setRole('staff');
    
    }
      if (res && res.success && isLogin) {
        setRole('applicant')
        // userNavigation.navigate('UserTabs');
      } else if (res && res.success) {
        setSeedModalVisible(true);
      } 
    } catch (error: unknown) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handleResend = async () => {
    setIsResendDisabled(true);
    setTimer(60);
    try {
      await loginApplicant(number);
    } catch (error: unknown) {
      console.error(error);
    }
  };

  const handleContinue = () => {
    setSeedModalVisible(false);
    // userNavigation.navigate('UserTabs');
  };

  return (
    <View style={authStyles.registerAndLoginContainer}>
      <Text style={{ ...authStyles.authTitle, ...authStyles.otpTitle }}>
        {Messages.DisplayMessages.enter_otp}
      </Text>
      {subtitle && (
        <View
          style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, marginBottom: 5 }}>
          <Text style={{ marginRight: 2, fontSize: theme.fontSizes.olms_medium }}>{subtitle}</Text>
          <TouchableOpacity onPress={() => setIsOtp(false)}>
            <Text
              style={{
                color: 'green',
                fontWeight: 'bold',
                fontSize: theme.fontSizes.olms_medium,
              }}>
              {Messages.DisplayMessages.wrong_number}
            </Text>
          </TouchableOpacity>
        </View>
      )}
      <View style={authStyles.otpContainer}>
        {Array.from({ length: 6 }).map((_, index) => (
          <TextInput
            key={index}
            ref={(el) => (otpInputRefs.current[index] = el!)}
            style={[
              authStyles.otpInput,
              {
                borderColor: otp[index] ? theme.colors.olms_success_green : 'gray',
              },
            ]}
            keyboardType="numeric"
            maxLength={1}
            onChangeText={(text) => handleOTPInput(text, index)}
          />
        ))}
      </View>
      <OLMSButton
        title="Verify"
        onPress={handleLogin}
        buttonSizeStyle={otpStyles.buttonSize}
        buttonStyle={styles.buttonText}
      />
      <View style={authStyles.resendOtp}>
        <Text style={authStyles.timerText}>
          {isResendDisabled ? `00:${timer < 10 ? `0${timer}` : timer}` : ' '}
        </Text>
        {isResendDisabled ? (
          <Text style={authStyles.disabledText}>{Messages.DisplayMessages.resend_otp}</Text>
        ) : (
          <TouchableOpacity onPress={handleResend}>
            <Text
              style={[
                authStyles.resendOtpText,
                { color: isResendDisabled ? 'gray' : theme.colors.olms_primary_black },
              ]}>
              {Messages.DisplayMessages.resend_otp}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <ShowModal visible={seedModalVisible} onClose={() => setSeedModalVisible(false)}>
        <View style={{ margin: 5 }}>
          <View style={authStyles.closeIcon}>
            <Ionicons name="close-sharp" size={20} onPress={() => setSeedModalVisible(false)} />
          </View>
          <View>
            <Text style={authStyles.modalHeadingText}>{Messages.DisplayMessages.reg_success}</Text>
          </View>
          <View style={authStyles.imageContainer}>
            <Image source={grass} style={authStyles.imageStyle} />
          </View>

          <View>
            <Text style={authStyles.smallText}>{Messages.DisplayMessages.reg_subText}</Text>
          </View>
          <OLMSButton
            title="Continue"
            onPress={handleContinue}
            buttonStyle={authStyles.buttonText}
            buttonSizeStyle={authStyles.buttonStyle}
          />
        </View>
      </ShowModal>
    </View>
  );
}

export default OTPScreen;

const otpStyles = StyleSheet.create({
  buttonSize: {
    width: 350,
  },
});
