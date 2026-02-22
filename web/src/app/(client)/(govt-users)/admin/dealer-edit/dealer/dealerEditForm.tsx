'use client';

import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { OlmsFormInput } from '@/components/olmsInputField';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { updateApplicantProfile } from '@/actions/applicant/applicant';
import { useApiErrorHandler, useApiSuccessHandler } from '@/components/utils/error-handles';
import { fullnameValidation, mobileNumberValidation, EncryptedAadhaarValidation } from '@/sharedvalidation/validation-schema';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { useSession } from 'next-auth/react';
import { generateOtp, authenticateUser } from '@/actions/aadhaar/actions';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { Text } from '@/components/ui/typography';

const dealerEditSchema = z.object({
    fullName: fullnameValidation(),
    mobileNumber: mobileNumberValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
});

interface Props {
    dealer: Applicant;
}

export default function DealerEditForm({ dealer }: Props) {
    const router = useRouter();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const showSuccessMessage = useApiSuccessHandler();

    const [otpSent, setOtpSent] = useState(false);
    const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const [txnId, setTxnId] = useState<string | null>(null);
    const [otp, setOtp] = useState('');
    const [aadhaarChanged, setAadhaarChanged] = useState(false);

    const form = useForm<Applicant>({
        resolver: zodResolver(dealerEditSchema),
        defaultValues: {
            fullName: dealer.fullName,
            mobileNumber: dealer.mobileNumber,
            aadharNumber: dealer.aadharNumber || '',
        },
    });

    const { watch, setValue } = form;

    useEffect(() => {
        form.reset({
            fullName: dealer.fullName,
            mobileNumber: dealer.mobileNumber,
            aadharNumber: dealer.aadharNumber || '',
        });
        setIsVerified(false);
        setOtpSent(false);
        setTxnId(null);
        setOtp('');
        setAadhaarChanged(false);
    }, [dealer.id, form]);

    useEffect(() => {
        const currentAadhaar = watch('aadharNumber');
        const originalAadhaar = dealer.aadharNumber || '';

        if (currentAadhaar && currentAadhaar !== originalAadhaar) {
            setValue('mobileNumber', '');
            setAadhaarChanged(true);
            setIsVerified(false);
            setOtpSent(false);
            setTxnId(null);
            setOtp('');
        } else if (currentAadhaar === originalAadhaar) {
            setValue('mobileNumber', dealer.mobileNumber);
            setAadhaarChanged(false);
        }
    }, [watch('aadharNumber'), dealer.aadharNumber, dealer.mobileNumber, setValue]);

    const sendOtp = async () => {
        const values = form.getValues();
        if (!values.aadharNumber || !values.mobileNumber) {
            handleApiError(new Error('Please enter both Aadhaar and mobile number'));
            return;
        }

        try {
            const plainAadhaar = decryptAadhaar(values.aadharNumber) ?? '';
            const response = await generateOtp(plainAadhaar);

            if (response.ret === 'y') {
                setTxnId(response.txn);
                setOtpSent(true);
                showSuccessMessage('OTP sent to the Aadhaar-linked mobile number.');
            } else {
                handleApiError(new Error(response.errdesc || 'Failed to send OTP. Mobile may not be linked to this Aadhaar.'));
            }
        } catch (err: any) {
            handleApiError(err);
        }
    };

    const verifyOtp = async () => {
        if (!otp || !txnId) {
            handleApiError(new Error('Please enter the OTP'));
            return;
        }

        setIsVerifyingOtp(true);
        try {
            const values = form.getValues();
            const plainAadhaar = decryptAadhaar(values.aadharNumber) ?? '';
            const authResponse = await authenticateUser(plainAadhaar, otp, txnId);

            if (authResponse.ret === 'y') {
                setIsVerified(true);
                showSuccessMessage('Aadhaar and mobile number verified successfully!');
            } else {
                handleApiError(new Error(authResponse.errdesc || 'Invalid OTP. Please try again.'));
            }
        } catch (err: any) {
            handleApiError(err);
        } finally {
            setIsVerifyingOtp(false);
        }
    };

    const onSubmit = async (values: Applicant) => {
        const aadhaarChanged = values.aadharNumber !== (dealer.aadharNumber || '');
        const mobileChanged = values.mobileNumber !== dealer.mobileNumber;

        if ((aadhaarChanged || mobileChanged) && !isVerified) {
            handleApiError(new Error('Please verify Aadhaar and mobile number first'));
            return;
        }

        try {
            await updateApplicantProfile(dealer.id ?? '', accessToken, {
                fullName: values.fullName,
                mobileNumber: values.mobileNumber,
                aadharNumber: values.aadharNumber,
            });
            showSuccessMessage('Applicant data updated successfully!!');
            router.push('/admin/dealer-edit');
        } catch (err: any) {
            handleApiError(err);
        }
    };

    const currentAadhaar = watch('aadharNumber');
    const currentMobile = watch('mobileNumber');
    const currentName = watch('fullName');
    const showVerifyButton = aadhaarChanged && currentAadhaar && currentMobile && !otpSent;
    const hasSensitiveChanges = aadhaarChanged || currentMobile !== dealer.mobileNumber;
    const nameChanged = currentName !== dealer.fullName;
    const hasAnyChanges = nameChanged || hasSensitiveChanges;
    const isUpdateButtonEnabled = hasAnyChanges && (!hasSensitiveChanges || isVerified);

    return (
        <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800 font-medium">
                        If you want to update the phone number or Aadhaar, please enter the respective Aadhaar number first. An
                        OTP will be sent to the <strong>Aadhaar-linked mobile number</strong>. Verify it to confirm ownership
                        before updating.
                    </p>
                </div>

                <OlmsFormInput control={form.control} name="fullName" label="Dealer/Owner Name" placeholder="Enter owner name" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12">
                    <OlmsAadhaarField form={form} name="aadharNumber" />

                    <OlmsFormInput
                        control={form.control}
                        name="mobileNumber"
                        label="Phone Number"
                        placeholder="Enter 10-digit mobile number"
                        maxLength={10}
                    />
                </div>

                {aadhaarChanged && !currentMobile && (
                    <Text className="text-sm text-orange-600 mt-2">
                        Please enter a valid Aadhaar number and a mobile number that are linked to each other. The OTP will be
                        sent only to the linked mobile number.
                    </Text>
                )}

                {showVerifyButton && (
                    <div className="mt-4">
                        <Button
                            type="button"
                            onClick={sendOtp}
                            className="bg-gradient-to-r from-[#008F83] to-[#00b39f] hover:from-[#006f66] hover:to-[#00998a] text-white font-medium px-8 py-3 rounded-lg shadow-md transition-all"
                        >
                            Verify Aadhaar & Mobile
                        </Button>
                    </div>
                )}

                {otpSent && !isVerified && (
                    <div className="mt-6 p-5 bg-gray-50 border border-gray-200 rounded-lg max-w-md">
                        <p className="text-sm font-medium mb-4">Enter the OTP received on your mobile</p>
                        <div className="flex gap-4 items-end">
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="Enter 6-digit OTP"
                                maxLength={6}
                                className="px-4 py-2 border border-gray-300 rounded-lg w-48 focus:outline-none focus:ring-2 focus:ring-[#008F83]"
                            />
                            <Button
                                type="button"
                                onClick={verifyOtp}
                                disabled={isVerifyingOtp || otp.length !== 6}
                                className="bg-gradient-to-r from-[#008F83] to-[#00b39f] hover:from-[#006f66] hover:to-[#00998a] text-white font-medium px-6 py-2 rounded-lg shadow-md transition-all disabled:opacity-70"
                            >
                                {isVerifyingOtp ? 'Verifying...' : 'Submit OTP'}
                            </Button>
                        </div>
                    </div>
                )}

                {isVerified && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-green-800 font-medium">
                            ✓ Aadhaar & Mobile verified successfully. You can now update the dealer details.
                        </p>
                    </div>
                )}

                <div className="flex justify-end gap-6 pt-6 border-t border-gray-200">
                    <Button
                        type="submit"
                        disabled={!isUpdateButtonEnabled}
                        className="w-[160px] h-[43px] bg-[#008F83] hover:bg-[#006f66] text-white rounded-[8px] disabled:opacity-60"
                    >
                        Update Dealer
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
}
