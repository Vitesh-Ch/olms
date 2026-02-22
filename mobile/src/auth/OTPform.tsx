import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import z, { isValid } from 'zod';
import { Messages } from '../../shared/utilities/messages';
import OLMSButton from '../shared/components/OLMSButton';
import OLMSInputField from '../shared/components/OLMSInputField';
import { authStyles } from './auth.style';
import { styles } from '../theme/stylesheet';
import { useEffect, useState } from 'react';
import { FormData } from './Login';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useAuth } from '../composable/auth';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import OTPScreen from './OTPScreen';
import { zodResolver } from '@hookform/resolvers/zod';
import { mobileNumberValidation } from '../../shared/validation/validation-schema';
import { MethodSwitcher, RoleSwitcher } from './Switchers';


interface OTPformProps {
    setIsLogin: React.Dispatch<React.SetStateAction<boolean>>;
    onOtpStart:() => void;
}

export default function OTPform({ setIsLogin, onOtpStart}: OTPformProps) {
    const [mobileNumber, setMobileNumber] = useState<string>();
    const [isLogged, setIsLogged] = useState(false);
    const [isOTP, setIsOTP] = useState(false);
    const { loginApplicant, loginStaffWithOtp } = useAuth();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { role, setRole } = useAuth();

    const loginSchema = z.object({
        number: mobileNumberValidation(),
    });

    const {
        control,
        formState: { errors, isValid, isSubmitting },
        handleSubmit,
        watch
    } = useForm<FormData>({
        resolver: zodResolver(loginSchema),
        mode: 'onChange',
    })
    const number = watch(`number`);

    const handleLogin: SubmitHandler<FormData> = async () => {
        showLoading();
        try {
            if (role === 'applicant') {
                const res = await loginApplicant(number);
                if (res.success) {
                    setRole('applicant')
                    setIsLogged(true);
                    setIsOTP(true);
                    onOtpStart?.();
                }
            } else if (role === 'staff') {
                const res = await loginStaffWithOtp(number);
                if (res.success) {
                    setRole('staff');
                    setIsLogged(true);
                    setIsOTP(true);
                    onOtpStart?.();
                }
            }

        } catch (error: unknown) {
            console.error(error);
        } finally {
            hideLoading();
        }
    };
    return (
        <>{isOTP ?
            <OTPScreen setIsOtp={() => setIsOTP(false)} number={number} isLogin={isLogged} />
            :
            <>
                <OLMSInputField
                    label={role === 'applicant' ? "Enter registered mobile number" : "Enter Departmental mobile number"}
                    inputValue={mobileNumber}
                    onInput={setMobileNumber}
                    keyboardType="numeric"
                    maxlength={10}
                    name="number"
                    control={control}
                    errorMessage={errors.number?.message}
                />
                {role === 'applicant' && (
                    <View style={authStyles.registerContainer}>
                        <Text style={styles.helpText}>{Messages.DisplayMessages.login_help_text}</Text>
                        <TouchableOpacity onPress={() => setIsLogin(false)}>
                            <Text style={authStyles.loginLink}>
                                {Messages.DisplayMessages.login_help_text_register}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
                <RoleSwitcher />
                <MethodSwitcher />
                <OLMSButton
                    title="Get OTP"
                    onPress={handleSubmit(handleLogin)}
                    buttonStyle={styles.buttonText}
                    buttonSizeStyle={authStyles.buttonSize}
                    disabled={!isValid || isSubmitting}
                />
            </>
        }

        </>
    )
}

