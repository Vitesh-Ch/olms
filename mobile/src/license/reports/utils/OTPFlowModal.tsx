import React, { useState } from 'react';
import NumberModal from '../../../shared/modal/PhoneNumberModal';
import OTPModal from '../../../shared/modal/OTPModal';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../../routes/RootStackParam';
import { StackNavigationProp } from '@react-navigation/stack';
import ConfirmationModal from '../../../shared/modal/ConfirmationModal';


interface OTPFlowModalProps {
    visible: boolean;
    onClose: () => void;
    applicationId: string;
    referenceNo: string;
    mobileNumber: string;
    title: string;
}

const OTPFlowModal: React.FC<OTPFlowModalProps> = ({
    visible,
    onClose,
    applicationId,
    referenceNo,
    mobileNumber,
    title,
}) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [step, setStep] = useState<'number' | 'otp' | 'confirm'>('number');
    const [currentMobile, setCurrentMobile] = useState<string>(mobileNumber);

    const handleOtp = (number: string) => {
        setCurrentMobile(number);
        setStep('otp');
    };

    const handleConfirmation = () => {
        setStep('confirm');
    };

    const handleDone = () => {
        setStep('number');
        onClose();
        navigation.navigate('UserTabs', {
            screen: 'Home',
            params: {
                screen: 'Home'
            },
        });
    };

    if (!visible) return null;

    return (
        <>
            {step === 'number' && (
                <NumberModal
                    ModalVisible={visible}
                    onClose={onClose}
                    onGetOtp={handleOtp}
                    mobileNumber={mobileNumber}
                    applicationId={applicationId}
                    title={'Confirm your ' + title + ' by verification'}
                />
            )}

            {step === 'otp' && (
                <OTPModal
                    onClose={onClose}
                    otpModal={true}
                    number={currentMobile}
                    applicationId={applicationId}
                    onConfirmation={handleConfirmation}
                    isReports={true}
                />
            )}

            {step === 'confirm' && (
                <ConfirmationModal
                    onClose={handleDone}
                    isConfirmation={true}
                    id={referenceNo}
                    fileName={title}
                    title={title}
                />
            )}
        </>
    );
};

export default OTPFlowModal;
