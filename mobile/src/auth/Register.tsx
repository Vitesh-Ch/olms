import React, { useState } from 'react';
import { Text, View, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import OLMSInputField from '../shared/components/OLMSInputField';
import OTPScreen from './OTPScreen';
import OLMSButton from '../shared/components/OLMSButton';
import { styles } from '../theme/stylesheet';
import { Applicant } from '../../shared/interfaces/applicant/Applicant.interface';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Messages } from '../../shared/utilities/messages';
import { authStyles } from './auth.style';
import { useAuth } from '../composable/auth';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import { useKeychain } from '../shared/utilities/async-storage';
import { z } from 'zod';
import {
  AadharNumberValidation,
  companyNameValidation,
  fullnameValidation,
  mobileNumberValidation,
} from '../../shared/validation/validation-schema';
import AadhaarInputField from '../shared/components/AadhaarInputField';
import { encryptAadhaar } from '../../shared/utilities/crypto/aadhaarCryptoUtils';
interface RegisterProps {
  setIsLogin: React.Dispatch<React.SetStateAction<boolean>>;
}

const { setItem, getItem, removeItem } = useKeychain();

function Register({ setIsLogin }: RegisterProps): React.JSX.Element {
  const [isOTP, setIsOTP] = useState(false);
  const [id, setId] = useState('');
  const [fullName, setFullName] = useState<string>();
  const [phoneNumber, setPhoneNumber] = useState<string>();
  const [companyName, setComplanyName] = useState<string>();
  const [gstNumber, setGstNumber] = useState<string>();


  const { showLoading, hideLoading } = useLoadingSpinner();
  const { registerApplicant } = useAuth();
  const RegisterValidation = z.object({
    fullName: fullnameValidation(),
    mobileNumber: mobileNumberValidation(),
    aadharNumber: AadharNumberValidation(),
    companyName: companyNameValidation(),
    //gstNumber: newGSTNumberValidation(true),
  });

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    watch,
  } = useForm<Applicant>({
    resolver: zodResolver(RegisterValidation),
    mode: 'onChange',
  });

  const handleRegister = async (data: Applicant) => {
    try {
      showLoading();
      const encryptedAadhaar = data.aadharNumber ? encryptAadhaar(data.aadharNumber) : null;
      if (!encryptedAadhaar) {
        throw new Error('Failed to encrypt Aadhaar number');
      }

      const submissionData: Applicant = {
        ...data,
        aadharNumber: encryptedAadhaar,
      };

      const storedApplicantData = (await getItem('applicantData')) as Applicant;
      if (storedApplicantData?.id) {
        setId(storedApplicantData.id);
      }
      const applicantId = storedApplicantData?.id || id;
      const response = await registerApplicant(submissionData);

      await removeItem('applicantData');
      if (!response || (response.txn && !response.txn)) {
        Alert.alert('Registration failed', 'Could not send OTP. Please try again.');
        return;
      }
      if (response) {
        const aadhar ={
          ...submissionData,
          txn:response?.txn, 
          aadharNumber: encryptedAadhaar,
        }
        await setItem('applicantData', aadhar);
        setIsOTP(true);
      }
    } catch (error: unknown) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const mobileNumber = watch('mobileNumber');

  return (
    <KeyboardAwareScrollView>
      <View>
        {isOTP ? (
          <OTPScreen
            subtitle={`${Messages.DisplayMessages.otp_screen_sub_title} (${mobileNumber}).`}
            setIsOtp={() => setIsOTP(false)}
            number={mobileNumber}
          />
        ) : (
          <View style={authStyles.registerAndLoginContainer}>
            <Text style={authStyles.authTitle}>{Messages.DisplayMessages.create_acc}</Text>
            <Text style={authStyles.subText}>{Messages.DisplayMessages.create_sub_title}</Text>
            <View style={styles.alignStart}>
              <OLMSInputField
                label="Enter Full Name"
                inputValue={fullName}
                onInput={setFullName}
                control={control}
                name="fullName"
                errorMessage={errors.fullName?.message}
              />
              {/* <OLMSInputField
                label="Enter Aadhaar Number"
                inputValue={aadharNumber}
                onInput={setAadharNumber}
                control={control}
                name="aadharNumber"
                maxlength={12}
                keyboardType="numeric"
                errorMessage={errors.aadharNumber?.message}
              /> */}
              <AadhaarInputField
                control={control}
                name="aadharNumber"
                errorMessage={errors.aadharNumber?.message}
              />
              <OLMSInputField
                label="Enter Mobile Number"
                inputValue={phoneNumber}
                onInput={setPhoneNumber}
                control={control}
                name="mobileNumber"
                maxlength={10}
                keyboardType="numeric"
                errorMessage={errors.mobileNumber?.message}
              />
              <OLMSInputField
                label="Enter Company Name"
                inputValue={companyName}
                onInput={setComplanyName}
                control={control}
                name="companyName"
                errorMessage={errors.companyName?.message}
              />
              <OLMSInputField
                label="Enter GST Number"
                inputValue={gstNumber}
                onInput={setGstNumber}
                control={control}
                name="gstNumber"
                maxlength={15}
               // errorMessage={errors.gstNumber?.message}
              />

              <View style={authStyles.registerContainer}>
                <Text style={styles.helpText}>{Messages.DisplayMessages.create_help_text}</Text>
                <TouchableOpacity onPress={() => setIsLogin(true)}>
                  <Text style={authStyles.loginLink}>
                    {Messages.DisplayMessages.create_help_text_login}
                  </Text>
                </TouchableOpacity>
              </View>
              <OLMSButton
                title="Register"
                onPress={handleSubmit(handleRegister)}
                buttonStyle={styles.buttonText}
                buttonSizeStyle={registerStyles.buttonSize}
                disabled={!isValid || isSubmitting}
              />
            </View>
          </View>
        )}
      </View>
    </KeyboardAwareScrollView>
  );
}
export default Register;

const registerStyles = StyleSheet.create({
  buttonSize: {
    marginTop: 20,
    width: 350,
  },
});
