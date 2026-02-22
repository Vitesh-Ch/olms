import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Platform } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { styles } from '../../theme/stylesheet';
import { Messages } from '../../../shared/utilities/messages';
import OLMSButton from '../components/OLMSButton';
import ShowModal from '../components/ShowModal';
// import { useAuth } from '../../composable/auth';
import { useLoadingSpinner } from '../components/OLMSLoading';
import { authStyles } from '../../auth/auth.style';
import { theme } from '../../theme/core';
import { modalStyles } from './ModalStyles';
import { useSignWithOtp } from '../../composable/sign-with-otp';
import { LegacyFertilizerDetails } from '../../../shared/interfaces/legacy/legacy.interface';
import { showErrorToast } from '../utilities/toasts';
import { mobileNumberValidation } from '../../../shared/validation/validation-schema';

type OTPProps = {
  otpModal: boolean;
  onClose: () => void;
  onConfirmation: () => void;
  number: string;
  applicationId?: string;
  isAmendment?: boolean;
  isResponsiblePerson?: boolean;
  isReports?: boolean;
  isFertilizersLegacy?: boolean;
  applicantId?: string;
  data?: LegacyFertilizerDetails;
  responsiblePersonName?: string;
  isInspectionReport?: boolean; // Add flag for inspection reports
  isSeasonal?: boolean;
  seasonalInspectionId?: string;
};

const OTPModal: React.FC<OTPProps> = ({
  onClose,
  otpModal,
  number,
  onConfirmation,
  applicationId,
  isAmendment = false,
  isResponsiblePerson = false,
  isReports = false,
  isFertilizersLegacy = false,
  applicantId = '',
  data,
  responsiblePersonName,
  isInspectionReport = false,
  isSeasonal = false,
  seasonalInspectionId,
}) => {
  const [otp, setOTP] = useState<string[]>(Array(6).fill(''));
  const [timer, setTimer] = useState<number>(60);
  const otpInputRefs = useRef<TextInput[]>([]);

  // State for seasonal mobile number input (only used when isSeasonal is true)
  const [seasonalMobileNumber, setSeasonalMobileNumber] = useState<string>('');
  const [seasonalMobileError, setSeasonalMobileError] = useState<string>('');
  const [seasonalOtpSent, setSeasonalOtpSent] = useState<boolean>(false);
  const [currentMobileForOtp, setCurrentMobileForOtp] = useState<string>(number);

  // const { verifyApplicantWithOtp } = useAuth();
  const { verifyMobileNumber } = useSignWithOtp();
  const { showLoading, hideLoading } = useLoadingSpinner();

  useEffect(() => {
    if (otpModal) {
      setTimer(60);
      // Reset seasonal-specific state when modal opens
      if (isSeasonal) {
        setSeasonalMobileNumber('');
        setSeasonalMobileError('');
        setSeasonalOtpSent(false);
        setCurrentMobileForOtp('');
        setOTP(Array(6).fill(''));
      } else {
        setCurrentMobileForOtp(number);
      }
    }
  }, [otpModal, isSeasonal, number]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [timer]);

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
    // Only auto-focus OTP inputs if not seasonal or if OTP has been sent for seasonal
    if (!isSeasonal || (isSeasonal && seasonalOtpSent)) {
      otpInputRefs.current[0]?.focus();
    }
  }, [isSeasonal, seasonalOtpSent]);

  // Validate mobile number for seasonal inspections
  const validateSeasonalMobileNumber = (mobile: string): boolean => {
    try {
      mobileNumberValidation().parse(mobile);
      return true;
    } catch {
      return false;
    }
  };

  // Handle sending OTP for seasonal inspections
  const handleSeasonalSendOtp = async () => {
    if (!seasonalMobileNumber.trim()) {
      setSeasonalMobileError('Mobile number is required');
      return;
    }

    if (!validateSeasonalMobileNumber(seasonalMobileNumber)) {
      setSeasonalMobileError('Please enter a valid 10-digit mobile number');
      return;
    }

    setSeasonalMobileError('');
    showLoading();
    try {
      const res = await verifyMobileNumber(
        seasonalMobileNumber,
        applicationId ?? '',
        undefined, // No OTP for sending
        isAmendment,
        isReports,
        isResponsiblePerson,
        isInspectionReport,
        isFertilizersLegacy,
        applicantId,
        data,
        responsiblePersonName,
        undefined,
        isSeasonal,
        seasonalInspectionId,
      );
      console.log('res11111', res);
      if (res === true) {
        setCurrentMobileForOtp(seasonalMobileNumber);
        setSeasonalOtpSent(true);
        setTimer(60);
      } else {
        showErrorToast('Failed to send OTP777. Please try again.');
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      showErrorToast('Failed to send OTP. Please try again.');
    } finally {
      hideLoading();
    }
  };

  const handleResend = async () => {
    if (timer > 0) return; // Don't resend if timer is still running
    try {
      setTimer(60);
      // For seasonal, use the mobile number that was entered; otherwise use the prop
      const mobileToUse = isSeasonal ? currentMobileForOtp : number;
      if (isSeasonal && !mobileToUse) {
        showErrorToast('Please send OTP first');
        return;
      }
      const res = await verifyMobileNumber(
        mobileToUse,
        applicationId ?? '',
        undefined, // No OTP for sending
        isAmendment,
        isReports,
        isResponsiblePerson,
        isInspectionReport,
        isFertilizersLegacy,
        applicantId,
        data,
        responsiblePersonName,
        undefined,
        isSeasonal,
        seasonalInspectionId,
      );
      if (res === true) {
        console.log('OTP resent successfully');
      }
    } catch (error) {
      console.error('Error resending OTP:', error);
      showErrorToast('Failed to resend OTP. Please try again.');
    }
  };

  const handleConfirmation = async () => {
    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      return; // Don't proceed if OTP is not complete
    }

    // For seasonal, ensure OTP has been sent first
    if (isSeasonal && !seasonalOtpSent) {
      showErrorToast('Please send OTP first');
      return;
    }

    showLoading();
    try {
      // For seasonal, use the mobile number that was entered; otherwise use the prop
      const mobileToUse = isSeasonal ? currentMobileForOtp : number;
      const res = await verifyMobileNumber(
        mobileToUse,
        applicationId ?? '',
        otpValue,
        isAmendment,
        isReports,
        isResponsiblePerson,
        isInspectionReport,
        isFertilizersLegacy,
        applicantId,
        data,
        responsiblePersonName,
        undefined,
        isSeasonal,
        seasonalInspectionId,
      );
      if (res === true) {
        onConfirmation();
      } else {
        showErrorToast('Invalid OTP. Please try again.');
        console.error('Invalid OTP or server response.');
      }
    } catch (error) {
      console.error('Error during OTP verification:', error);
      showErrorToast('OTP verification failed. Please try again.');
    } finally {
      hideLoading();
    }
  };

  const handleCloseModal = () => {
    onClose();
  };

  return (
    <ShowModal visible={otpModal} onClose={handleCloseModal}>
      <View style={styles.flexReverse}>
        <Ionicons name="close-sharp" size={20} color="#2F4859" onPress={handleCloseModal} />
      </View>
      <Text
        style={{
          fontSize: theme.fontSizes.olms_x_large,
          color: theme.colors.olms_dark_teal,
          fontWeight: 'bold',
          textAlign: 'center',
        }}>
        {Messages.Modal.otp_confirmation}
      </Text>

      {/* Mobile Number Input for Seasonal Inspections - Only shown when isSeasonal is true and OTP not sent */}
      {isSeasonal && !seasonalOtpSent && (
        <View style={{ marginTop: 15, marginBottom: 10 }}>
          <Text
            style={{
              fontSize: theme.fontSizes.olms_medium,
              color: theme.colors.olms_primary_black,
              marginBottom: 8,
              fontWeight: '600',
            }}>
            Enter Mobile Number
          </Text>
          <TextInput
            style={{
              borderWidth: 1,
              borderRadius: 5,
              padding: 12,
              fontSize: theme.fontSizes.olms_medium,
              backgroundColor: '#fff',
              color: '#000',
              borderColor: seasonalMobileError ? theme.colors.olms_error_red : 'gray',
            }}
            placeholder="Enter 10-digit mobile number"
            keyboardType="numeric"
            maxLength={10}
            value={seasonalMobileNumber}
            onChangeText={(text) => {
              setSeasonalMobileNumber(text);
              if (seasonalMobileError) {
                setSeasonalMobileError('');
              }
            }}
          />
          {seasonalMobileError ? (
            <Text
              style={{
                color: theme.colors.olms_error_red,
                fontSize: theme.fontSizes.olms_small,
                marginTop: 5,
              }}>
              {seasonalMobileError}
            </Text>
          ) : null}
          <OLMSButton
            title="Send OTP"
            onPress={handleSeasonalSendOtp}
            buttonStyle={styles.buttonText}
            buttonSizeStyle={authStyles.buttonStyle}
            disabled={!seasonalMobileNumber.trim() || seasonalMobileNumber.length !== 10}
          />
        </View>
      )}

      {/* Mobile Number Display - Only shown when OTP is sent (for seasonal) or not seasonal */}
      {(!isSeasonal || seasonalOtpSent) && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-evenly',
            alignItems: 'center',
            marginTop: 10,
            marginBottom: 5,
          }}>
          <Text
            style={{
              fontSize: theme.fontSizes.olms_small,
            }}
            numberOfLines={1}
            ellipsizeMode="tail">
            {Messages.DisplayMessages.otp_confirmation_sub_title} ({currentMobileForOtp || number})
          </Text>
        </View>
      )}

      {/* OTP Input Fields - Only shown when OTP is sent (for seasonal) or not seasonal */}
      {(!isSeasonal || seasonalOtpSent) && (
        <>
          <View style={{ alignSelf: 'center' }}>
            <View style={[authStyles.otpContainer, { gap: 10 }]}>
              {Array.from({ length: 6 }).map((_, index) => (
                <TextInput
                  key={index}
                  ref={(el) => (otpInputRefs.current[index] = el!)}
                  style={[
                    {
                      borderColor: '#4BBA5C',
                      borderWidth: 1,
                      borderRadius: 5,
                      width: 40,
                      height: 40,
                      textAlign: 'center',
                      fontSize: 16,
                      backgroundColor: '#fff',
                      color: '#000',
                    },
                    { borderColor: otp[index] ? theme.colors.olms_success_green : 'gray' },
                  ]}
                  keyboardType="numeric"
                  maxLength={1}
                  onChangeText={(text) => handleOTPInput(text, index)}
                />
              ))}
            </View>
          </View>

          <OLMSButton
            title="Submit"
            onPress={handleConfirmation}
            buttonStyle={styles.buttonText}
            buttonSizeStyle={modalStyles.otpButton}
            disabled={otp.join('').length !== 6}
          />
        </>
      )}

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 10,
          marginTop: Platform.OS === 'ios' ? 15 : 20,
        }}>
        <Text style={authStyles.timerText}>
          {timer > 0 ? `00:${timer < 10 ? `0${timer}` : timer}` : '00:00'}
        </Text>

        <TouchableOpacity onPress={handleResend} disabled={timer > 0}>
          <Text
            style={[
              authStyles.resendOtpText,
              { color: timer > 0 ? 'gray' : theme.colors.olms_primary_black },
            ]}>
            {Messages.DisplayMessages.resend_otp}
          </Text>
        </TouchableOpacity>
      </View>
    </ShowModal>
  );
};

export default OTPModal;
