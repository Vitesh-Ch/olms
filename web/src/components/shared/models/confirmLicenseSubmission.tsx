'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { FormProvider, useForm } from 'react-hook-form';
import { mobileNumberValidation } from '@/sharedvalidation/validation-schema';
import { z } from 'zod';
import { OlmsFormInput } from '@/components/olmsInputField';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';
import { signWithOtp } from '@/actions/sign/signWithOtp';
import LicenseSubmissionConfirmation from '@/components/shared/models/licenseSucessModel';
import { useParams } from 'next/navigation';
import { SeedsReportType } from '@/sharedinterfaces/seeds/reports/SeedsReportsData';
import { Level } from '@/sharedutilities/enum/level';

interface LicenseSubmissionProp {
    isOpen: boolean;
    onClose: () => void;
    mobileNumber?: string;
    applicationId?: string;
    accessToken?: string;
    isAmendment?: boolean;
    isReports?: boolean;
    isPesticides?: boolean;
    isFertilizers?: boolean;
    selectedType?: string;
    isResponsiblePersonVerification?: boolean;
    onOtpSubmit?: (otp: string) => void;
    reportType?: SeedsReportType;
    isPesticideAmendment?: boolean;
    isFertilizerAemendment?: boolean;
    isFertilizersLegacy?: boolean;
    isFormC?: boolean;
    applicantId?: string;
    data?: any;
    onOtpSuccess?: () => void;
    responsiblePersonName?: string;
    licenseId?: string;
    fileName?: string;
    level?: Level;
}

const phoneNumberSchema = z.object({
    mobileNumber: mobileNumberValidation(),
});

const ConfirmLicenseSubmission: React.FC<LicenseSubmissionProp> = ({
    isOpen,
    onClose,
    mobileNumber,
    applicationId,
    accessToken,
    isAmendment = false,
    isReports = false,
    isPesticides,
    isFertilizers = false,
    isFormC = false,
    selectedType = '',
    isResponsiblePersonVerification = false,
    onOtpSubmit,
    reportType,
    isPesticideAmendment,
    isFertilizerAemendment,
    isFertilizersLegacy = false,
    applicantId,
    data,
    onOtpSuccess,
    responsiblePersonName,
    licenseId,
    fileName,
    level,
}) => {
    const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(60);
    const [isDisabled, setIsDisabled] = useState(true);
    const [isGetOtpLoading, setIsGetOtpLoading] = useState(false);
    const [isSubmitLoading, setIsSubmitLoading] = useState(false);
    const [isResendOtpLoading, setIsResendOtpLoading] = useState(false);
    const intervalId = useRef<NodeJS.Timeout | null>(null);
    const handleApiError = useApiErrorHandler();
    const { id } = useParams<{ id: string }>();
    const methods = useForm<z.infer<typeof phoneNumberSchema>>({
        resolver: zodResolver(phoneNumberSchema),
        mode: 'all',
        shouldFocusError: true,
        defaultValues: {
            mobileNumber: mobileNumber || '',
        },
    });

    const [isPopupOpen, setIsPopupOpen] = useState(false);

    const { handleSubmit, control, formState, reset } = methods;

    useEffect(() => {
        reset({ mobileNumber: mobileNumber || '' });
    }, [mobileNumber, reset]);

    const requestOtp = async () => {
        try {
            setIsGetOtpLoading(true);
            setIsResendOtpLoading(true);

            if (mobileNumber && applicationId && accessToken) {
                const isResponsible = isResponsiblePersonVerification ? true : false;
                const res = await signWithOtp(
                    mobileNumber,
                    applicationId,
                    accessToken,
                    undefined,
                    false,
                    isResponsible,
                    selectedType,
                    undefined,
                    isFertilizersLegacy,
                    applicantId,
                    data,
                    responsiblePersonName,
                    isFormC,
                    licenseId,
                    fileName,
                    level
                );

                if (res === true) {
                    setStep('otp');
                    setIsDisabled(true);
                    setTimer(60);
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setIsGetOtpLoading(false);
            setIsResendOtpLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        try {
            setIsSubmitLoading(true);
            if (mobileNumber && applicationId && accessToken) {
                let res;
                if (!isReports) {
                    res = await signWithOtp(
                        mobileNumber,
                        applicationId,
                        accessToken,
                        otp,
                        isAmendment,
                        false,
                        selectedType,
                        isReports,
                        isFertilizersLegacy,
                        applicantId,
                        data,
                        responsiblePersonName,
                        isFormC,
                        licenseId,
                        fileName,
                        level
                    );
                } else {
                    res = true;
                }

                if (res === true) {
                    if (isFertilizersLegacy || isFormC) {
                        onOtpSuccess?.();
                    } else {
                        setIsPopupOpen(true);
                    }
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setIsSubmitLoading(false);
        }
    };

    const handleSubmitButtonClick = () => {
        if (isResponsiblePersonVerification && onOtpSubmit) {
            onOtpSubmit(otp);
        } else {
            handleVerifyOtp();
        }
    };

    useEffect(() => {
        if (timer > 0) {
            intervalId.current = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else {
            setIsDisabled(false);
        }
        return () => {
            if (intervalId.current) {
                clearInterval(intervalId.current);
            }
        };
    }, [timer]);

    const handleResendOtp = () => {
        if (!isDisabled) {
            setTimer(60);
            setIsDisabled(true);
            requestOtp();
        }
    };
    const handleClose = () => {
        setIsPopupOpen(false);
        onClose();
    };

    useEffect(() => {
        if (isOpen) {
            setStep('mobile');
            setOtp('');
            setTimer(60);
            setIsDisabled(true);
            setIsPopupOpen(false);
        }

        if (isReports) {
            requestOtp();
        }
    }, [isOpen]);

    return (
        <FormProvider {...methods}>
            <Dialog
                open={isOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        setStep('mobile');
                        setOtp('');
                        setTimer(60);
                        setIsDisabled(true);
                        onClose();
                    }
                }}
            >
                <DialogContent className="w-96">
                    <DialogHeader>
                        <DialogTitle className="text-center font-bold text-[22px] text-[#0B5F72]">
                            {step === 'mobile' ? (
                                selectedType === 'REPORTS' && reportType ? (
                                    `Confirm your ${reportType.replaceAll('_', ' ')} report by verification`
                                ) : isResponsiblePersonVerification || isFormC ? (
                                    'Verify Your Mobile Number'
                                ) : isFertilizersLegacy ? (
                                    <>
                                        Confirm Your Existing <br />
                                        License Number Now.
                                    </>
                                ) : selectedType === 'renewal' ? (
                                    'Confirm Your Online Renewal Application Now'
                                ) : !isAmendment ? (
                                    'Confirm Your Online License Application Now'
                                ) : (
                                    'Confirm Your Amendment Request Now'
                                )
                            ) : (
                                'Enter Confirmation OTP'
                            )}
                        </DialogTitle>
                        {step === 'mobile' && (
                            <Text className="text-[12px] text-[#2F4859] font-semibold text-center mt-4">
                                {selectedType === 'REPORTS'
                                    ? ''
                                    : isFertilizersLegacy
                                      ? 'We will send you a One-Time Password (OTP) to your registered phone number.'
                                      : isResponsiblePersonVerification
                                        ? "We will send an OTP via SMS to the responsible person's registered mobile number to verify."
                                        : !isAmendment
                                          ? 'We will send you a One-Time Password (OTP) to your registered phone number to sign the application.'
                                          : 'We will send you a One-Time Password (OTP) to your registered phone number to authorize the amendment request.'}
                            </Text>
                        )}
                        {step === 'otp' && (
                            <Text className="text-[13px] text-[#2F4859] font-semibold text-center mt-5">
                                You will receive an OTP via SMS to ({mobileNumber}).
                            </Text>
                        )}
                    </DialogHeader>
                    <div className="flex justify-center items-start h-40">
                        {step === 'mobile' ? (
                            <form className="w-full max-w-md space-y-6">
                                <OlmsFormInput
                                    control={control}
                                    name="mobileNumber"
                                    label="Mobile Number"
                                    placeholder="Enter mobile number"
                                    type="tel"
                                    disable={mobileNumber ? true : false}
                                />
                                <Button
                                    onClick={handleSubmit(requestOtp)}
                                    type="button"
                                    disabled={!formState.isValid || !mobileNumber || isGetOtpLoading}
                                    className="w-full h-[40px] text-white rounded-md focus:outline-none bg-gradient-to-r from-[#4BBA5C] to-[#008F83]"
                                    loading={isGetOtpLoading}
                                >
                                    Get OTP
                                </Button>
                            </form>
                        ) : (
                            <div className="flex flex-col space-y-4 items-center w-full max-w-xs">
                                <InputOTP
                                    maxLength={6}
                                    pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
                                    value={otp}
                                    onChange={(value) => {
                                        if (/^\d*$/.test(value)) {
                                            setOtp(value);
                                        }
                                    }}
                                >
                                    <InputOTPGroup className="flex justify-center gap-4 w-full">
                                        {[...Array(6)].map((_, index) => (
                                            <InputOTPSlot
                                                key={index}
                                                index={index}
                                                className="w-10 h-10 border border-[#4BBA5C] rounded-sm"
                                            />
                                        ))}
                                    </InputOTPGroup>
                                </InputOTP>
                                <Button
                                    type="button"
                                    className="w-full h-[40px] text-white py-2 px-4 rounded-md bg-gradient-to-r from-[#4BBA5C] to-[#008F83]"
                                    onClick={handleSubmitButtonClick}
                                    disabled={otp.length !== 6 || isSubmitLoading}
                                    loading={isSubmitLoading}
                                >
                                    Submit
                                </Button>
                                <LicenseSubmissionConfirmation
                                    isOpen={isPopupOpen}
                                    selectedType={selectedType ?? ''}
                                    onClose={handleClose}
                                    applicationId={applicationId ?? ''}
                                    isAmendment={isAmendment}
                                    isReport={isReports}
                                    isPesticides={isPesticides}
                                    isFertilizers={isFertilizers}
                                    isPesticideAmendment={isPesticideAmendment}
                                    isFertilizerAemendment={isFertilizerAemendment}
                                    isFormC={isFormC}
                                />
                                <div className="flex justify-between w-full text-gray-700">
                                    <span className="text-sm font-medium text-[#FE6347]">
                                        {`00:${timer < 10 ? `0${timer}` : timer}`}
                                    </span>
                                    <Text
                                        className={`font-bold underline cursor-pointer ${
                                            isDisabled || isResendOtpLoading
                                                ? 'text-[#A7A7A7] cursor-not-allowed'
                                                : 'text-black-500'
                                        }`}
                                        onClick={isResendOtpLoading ? undefined : handleResendOtp}
                                    >
                                        Resend the OTP
                                    </Text>
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </FormProvider>
    );
};

export default ConfirmLicenseSubmission;
