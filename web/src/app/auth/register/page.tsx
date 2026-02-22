'use client';

import React, { useState, useCallback, useRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { registerApplicant } from '@/actions/applicant/register';
import { Heading, Text } from '@/components/ui/typography';
import OtpScreen from '../../../components/shared/otp-screen';
import Link from 'next/link';
import { OlmsFormInput } from '@/components/olmsInputField';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import ReCAPTCHA from 'react-google-recaptcha';
import {
    fullnameValidation,
    mobileNumberValidation,
    EncryptedAadhaarValidation,
    // companyNameValidation,
    gstNumberValidation,
} from '@/sharedvalidation/validation-schema';
import { useShowErrorToast } from '@/components/shared/toasts';
import { OlmsAadhaarField } from '@/components/aadhaarNumberField';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

const applicantSchema = z.object({
    id: z.string().trim().optional(),
    fullName: fullnameValidation(),
    mobileNumber: mobileNumberValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    // companyName: companyNameValidation(),
    gstNumber: gstNumberValidation(false),
    recaptcha: z.string().min(1, 'Please complete the reCAPTCHA'),
});

export default function Register() {
    const [showOtpScreen, setShowOtpScreen] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState<string>('');
    const [recaptchaToken, setRecaptchaToken] = useState('');
    const [applicantData, setApplicantData] = useState<Applicant>({} as Applicant);
    const [txn, setTxn] = useState<string | undefined>(undefined);
    const [isConfirmModal, setIsConfirmModal] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<Applicant | null>(null);
    const handleApiError = useApiErrorHandler();
    const { showLoading, hideLoading } = useLoading();
    const { showErrorToast } = useShowErrorToast();
    const recaptchaRef = useRef<ReCAPTCHA>(null);
    const [loading, setLoading] = useState(false);

    const methods = useForm<Applicant>({
        resolver: zodResolver(applicantSchema),
        mode: 'all',
        shouldFocusError: true,
        defaultValues: {
            fullName: '',
            mobileNumber: '',
            aadharNumber: '',
            // companyName: '',
            gstNumber: '',
            recaptcha: '',
        },
    });

    const { handleSubmit, control, formState, setValue } = methods;

    const handleRegister = async (data: Applicant) => {
        try {
            showLoading();
            setLoading(true);
            const recaptchaToken = data.recaptcha;
            setRecaptchaToken(recaptchaToken ?? '');
            if (!recaptchaToken) {
                showErrorToast('Please complete the reCAPTCHA');
                return;
            }
            data.aadharNumber = encryptAadhaar(data.aadharNumber ?? '') || '';
            setPhoneNumber(data.mobileNumber);
            setApplicantData(data);
            const response = await registerApplicant(data as Applicant, recaptchaToken);
            if (response.status === 'otp_pending') {
                setTxn(response.txn);
                setShowOtpScreen(true);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
            if (recaptchaRef.current) {
                recaptchaRef.current.reset();
            }
            setLoading(false);
        }
    };

    const handleOnSign = useCallback(() => {
        if (pendingFormData) {
            handleRegister(pendingFormData);
        }
        setIsConfirmModal(false);
        setPendingFormData(null);
    }, [pendingFormData]);

    const cancelConfirm = useCallback(() => {
        setIsConfirmModal(false);
        setPendingFormData(null);
    }, []);

    const onSubmit = useCallback((data: Applicant) => {
        setPendingFormData(data);
        setIsConfirmModal(true);
    }, []);

    const handleGoBack = useCallback(() => {
        setShowOtpScreen(false);
    }, []);

    return (
        <FormProvider {...methods}>
            <div>
                {showOtpScreen ? (
                    <OtpScreen
                        phoneNumber={phoneNumber}
                        onGoBack={handleGoBack}
                        recaptchaToken={recaptchaToken}
                        txn={txn}
                        isLogin={false}
                        aadhaarNumber={applicantData.aadharNumber}
                        applicantData={applicantData}
                    />
                ) : (
                    <>
                        <Heading className="text-2xl lg:text-3xl font-bold text-[#2F4859] mb-4 text-center z-10">
                            Create Account
                        </Heading>
                        <Text className="text-[16px] text-[#2F4859] mb-4 text-center max-w-md z-10">
                            Apply, track and manage your licenses effortlessly anytime, anywhere with our app.
                        </Text>
                        <form className="w-full max-w-md space-y-6 z-10 relative" onSubmit={handleSubmit(onSubmit)}>
                            <div className="flex flex-col space-y-4">
                                <OlmsFormInput
                                    control={control}
                                    name="fullName"
                                    label="Full Name"
                                    placeholder="Enter Applicant's Full Name (Owner of the Company)"
                                    maxLength={35}
                                    type="text"
                                />
                                <OlmsAadhaarField form={methods} name="aadharNumber" autocomplete="off" />
                                <OlmsFormInput
                                    control={control}
                                    name="mobileNumber"
                                    label="Mobile Number"
                                    placeholder="Enter Aadhaar-Linked Mobile Number"
                                    type="tel"
                                    maxLength={10}
                                />
                                {/* <OlmsFormInput
                                    control={control}
                                    name="companyName"
                                    label="Company Name"
                                    placeholder="Enter Company Name"
                                /> */}
                                <OlmsFormInput
                                    control={control}
                                    name="gstNumber"
                                    label="GST Number"
                                    placeholder="Enter GST Number"
                                    maxLength={15}
                                    autocomplete="off"
                                />
                            </div>

                            <Text className="text-sm">
                                If you have an account already, just{' '}
                                <Link href="/auth/login" className="font-bold underline cursor-pointer">
                                    LOGIN!
                                </Link>
                            </Text>

                            <ReCAPTCHA
                                ref={recaptchaRef}
                                sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
                                onChange={(token) => {
                                    setValue('recaptcha', token || '', { shouldValidate: true });
                                }}
                            />

                            <Button
                                type="submit"
                                disabled={!formState.isValid}
                                loading={loading}
                                className={`w-full h-[40px] text-white py-2 px-4 rounded-md focus:outline-none ${
                                    formState.isValid ? 'bg-gradient-to-r from-[#4BBA5C] to-[#008F83]' : 'bg-[#B0BEC5]'
                                }`}
                            >
                                Register
                            </Button>
                        </form>
                    </>
                )}
                <ConfirmDialog
                    open={isConfirmModal}
                    onOpenChange={setIsConfirmModal}
                    onConfirm={handleOnSign}
                    onCancel={cancelConfirm}
                    title="Confirmation"
                    message="Are you sure you want to proceed? After submission, the details cannot be modified."
                    confirmText="Proceed"
                />
            </div>
        </FormProvider>
    );
}
