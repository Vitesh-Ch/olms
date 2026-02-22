import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { styles } from '../../theme/stylesheet';
import { Messages } from '../../../shared/utilities/messages';
import OLMSButton from '../components/OLMSButton';
import OLMSInputField from '../components/OLMSInputField';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { mobileNumberValidation } from '../../../shared/validation/validation-schema';
import { z } from 'zod';
import ShowModal from '../components/ShowModal';
// import { useAuth } from '../../composable/auth';
import { useLoadingSpinner } from '../components/OLMSLoading';
import { useSignWithOtp } from '../../composable/sign-with-otp';
import { modalStyles } from './ModalStyles';
import { useFertilizers } from '../../composable/fertilizers';
import { LegacyFertilizerDetails } from '../../../shared/interfaces/legacy/legacy.interface';
 
type NumberProps = {
  onClose: () => void;
  onGetOtp: (number: string) => void;
  ModalVisible: boolean;
  mobileNumber: string;
  applicationId: string;
  isAmendment?: boolean;
  title?: string;
  subTitle?: string;
  isFertilizersLegacy?: boolean;
  applicantId?: string;
  legacyData?: LegacyFertilizerDetails | null;
  isInspectionReport?: boolean; // Add flag for inspection reports
  isSeasonal?: boolean; // Add flag for seasonal inspections
  seasonalInspectionId?: string; // Seasonal inspection ID
};
 
interface FormData {
  number: string;
}
 
 
const NumberModal: React.FC<NumberProps> = ({
  onClose,
  onGetOtp,
  ModalVisible,
  mobileNumber,
  applicationId,
  isAmendment,
  title,
  subTitle,
  isFertilizersLegacy = false,
  applicantId ='',
  legacyData = null,
  isInspectionReport = false,
  isSeasonal = false,
  seasonalInspectionId,
}) => {
  const loginSchema = z.object({
    number: mobileNumberValidation(),
  });
 
  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      number: mobileNumber,
    },
  });
 
  useEffect(() => {
    if (mobileNumber) {
      setValue('number', mobileNumber);
    }
  }, [mobileNumber, setValue]);
 
  const handleCloseModal = () => {
    onClose();
  };
 
  // const { loginApplicant } = useAuth();
  const { verifyMobileNumber } = useSignWithOtp();
  const {updateLegacyFertilizers} = useFertilizers();
  const { showLoading, hideLoading } = useLoadingSpinner();
 
  const handleLogin: SubmitHandler<FormData> = async (data) => {
    try {
      // Use seasonalInspectionId if it's a seasonal inspection, otherwise use applicationId
      const idToUse = isSeasonal && seasonalInspectionId ? seasonalInspectionId : applicationId;
      const res = await verifyMobileNumber(data.number, idToUse, undefined, isAmendment, undefined, isInspectionReport, isFertilizersLegacy, undefined, undefined, undefined, undefined, isSeasonal );
      if (res) {
        // Close the number modal first
        onClose();
        // Then open the OTP modal
        onGetOtp(data.number);
      }
    } catch (error: unknown) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };
 
  return (
    <ShowModal visible={ModalVisible} onClose={handleCloseModal}>
      <View style={styles.flexReverse}>
        <Ionicons name="close-sharp" size={20} color="#2F4859" onPress={handleCloseModal} />
      </View>
      <View>
        <Text style={[styles.textColor, styles.modalHeadingText]}>
          {isInspectionReport ? 'Enter Confirmation OTP' : (title || Messages.Modal.number_title)}
        </Text>
        <Text style={[styles.modalSmallTextColor, styles.smallText]}>
          {isInspectionReport ? 'We will send you a One-Time Password (OTP) to your registered phone number to sign the report.' : (subTitle || Messages.Modal.number_sub_titile)}
        </Text>
      </View>
      <View style={{ marginHorizontal: 30 ,alignItems: 'stretch' }}>
        <OLMSInputField
          key={mobileNumber}
          label="Enter registered mobile number"
          inputValue={watch('number')}
          onInput={(val) => setValue('number', val)}
          keyboardType="numeric"
          maxlength={10}
          name="number"
          control={control}
          errorMessage={errors.number?.message}
          disabled={!isInspectionReport}
        />
 
          <OLMSButton
            title="Get OTP"
            onPress={handleSubmit(handleLogin)}
            buttonStyle={styles.buttonText}
            buttonSizeStyle={modalStyles.otpButton}
          />
          </View>
 
    </ShowModal>
  );
};
 
export default NumberModal;