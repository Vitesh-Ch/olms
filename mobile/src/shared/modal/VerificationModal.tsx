import React, { useState } from 'react';
import NumberModal from './PhoneNumberModal';
import OTPModal from './OTPModal';
import ShowModal from '../components/ShowModal';
import { Image, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/core';
import { styles } from '../../theme/stylesheet';
import confirmation from '../assets/confirmationLogo.png';
type VerificationModalProps = {
  visible: boolean;
  onClose: () => void;
  onCloseNavigation: () => void;
  mobileNumber: string;
  applicationId: string;
  isAmendment?: boolean;
  referenceNo?: string;
  isInspectionReport?: boolean; // Add flag for inspection reports
  isSeasonal?: boolean; // Add flag for seasonal inspections
  seasonalInspectionId?: string; // Seasonal inspection ID
};
const VerificationModal: React.FC<VerificationModalProps> = ({
  visible,
  onClose,
  onCloseNavigation,
  mobileNumber,
  applicationId,
  isAmendment,
  referenceNo,
  isInspectionReport,
  isSeasonal,
  seasonalInspectionId,
}) => {
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);
  const [enteredMobileNumber, setEnteredMobileNumber] = useState(''); // Track the mobile number entered by user
  const handleOpenOtpModal = (number: string) => {
    setEnteredMobileNumber(number); // Store the mobile number entered by user
    setOtpModal(true);
  };
  const handleConfirmation = () => {
    setOtpModal(false);
    setIsConfirmation(true);
  };
  return (
    <>
      <NumberModal
        onClose={() => onClose()}
        onGetOtp={handleOpenOtpModal}
        ModalVisible={visible}
        mobileNumber={mobileNumber}
        applicationId={applicationId}
        isAmendment={isAmendment}
        isInspectionReport={isInspectionReport}
        isSeasonal={isSeasonal}
        seasonalInspectionId={seasonalInspectionId}
      />
      {otpModal && (
        <OTPModal
          onClose={() => {
            setOtpModal(false);
            onClose();
          }}
          otpModal={otpModal}
          number={isInspectionReport ? enteredMobileNumber : mobileNumber} // Use the mobile number entered by user for inspection
          applicationId={applicationId}
          onConfirmation={handleConfirmation}
          isAmendment={isAmendment}
          isInspectionReport={isInspectionReport}
          isSeasonal={isSeasonal}
          seasonalInspectionId={seasonalInspectionId}
        />
      )}
      {isConfirmation && (
        <ShowModal visible={isConfirmation} onClose={() => onCloseNavigation()}>
          <View style={styles.flexReverse}>
            <Ionicons
              name="close-sharp"
              size={20}
              color="#2F4859"
              onPress={() => {
                setIsConfirmation(false);
                onCloseNavigation()}
              }
            />
          </View>
          <View style={styles.alignItemsCenter}>
            {isInspectionReport ? (
              <Text style={[styles.textColor, styles.modalHeadingText]}>
                Inspection Report Submitted Successfully
              </Text>
            ) : isAmendment ? (
              <Text style={[styles.textColor, styles.modalHeadingText]}>
                Amendment Submitted Successfully
              </Text>
            ) : (
              <Text style={[styles.textColor, styles.modalHeadingText]}>
                License Submitted Successfully
              </Text>
            )}
            <Image source={confirmation} style={{ backgroundColor: theme.colors.olms_dark_teal }} />
            {!isInspectionReport &&
              <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                <Text
                  style={{
                    color: theme.colors.olms_dark_teal,
                    fontSize: theme.fontSizes.olms_medium,
                  }}>
                  {'Seed license renewal ID:'}
                </Text>

                <Text
                  style={{
                    color: theme.colors.olms_error_red,
                    fontSize: theme.fontSizes.olms_medium,
                  }}>
                  {referenceNo}
                </Text>
              </View>
            }
          </View>
        </ShowModal>
      )}
    </>
  );
};
export default VerificationModal;