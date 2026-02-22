'use client';

import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Check } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import {
    FertilizersRetailRenewalFormData,
    FertilizersRetailRenewalRequiredDocs,
} from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import {
    findFertilizersRetailApplicationById,
    updateFertilizersRetailApplication,
} from '@/actions/fertilizers/application/retail/fertilizersRetailApplication';
import RetailRenewalStepOne from '../step-forms/RetailRenewalStepOne';
import { RenewalStepTwo } from '../step-forms/RetailRenewalStepTwo';
import RetailRenewalStepThree from '../step-forms/RetailRenewalStepThree';
import { RetailRenewalStepFour } from '../step-forms/RetailRenewalStepFour';
import { ChallanStepForAll } from '@/components/shared/challan-step';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import { FertilizerLicenseType } from '@/sharedutilities/enum/fertilizerLicense';
import { A2LicenseStepSeven } from '../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicenseStepSeven';
import { A2LicenseFinalPreview } from '../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicenseFinalPreview';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { Type } from '@/sharedutilities/enum/type';
import { RenewalDocumentUpload } from '../step-forms/RetailRenewalStepSeven';
import { F2ApplicationType } from '@/sharedutilities/enum/fertilizers';
import { isLateFeeRenewalByLicenseId } from '@/actions/license/license';

export default function ApplicationFertilizerRenewalForm() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false); // New state for payment status
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<FertilizerRetailApplication>({} as FertilizerRetailApplication);

    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLateFee, setIsLateFee] = useState(false);
    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await findFertilizersRetailApplicationById(id, accessToken);
            setApplicationData(response);
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<FertilizersRetailRenewalFormData>) => {
        if (!applicationData.id) return;

        const updatedFormData: FertilizerRetailApplication = {
            ...applicationData,
            renewalData: {
                ...applicationData.renewalData,
                challanDetails: applicationData.renewalData?.challanDetails ?? ({} as ChallanDetails),
                renewalFormData: {
                    ...applicationData.renewalData?.renewalFormData,
                    applicantDetails: {
                        ...applicationData.renewalData?.renewalFormData?.applicantDetails,
                        ...newData.applicantDetails,
                        fullName:
                            newData.applicantDetails?.fullName ??
                            applicationData.renewalData?.renewalFormData?.applicantDetails?.fullName ??
                            '',
                        mobileNumber:
                            newData.applicantDetails?.mobileNumber ??
                            applicationData.renewalData?.renewalFormData?.applicantDetails?.mobileNumber ??
                            '',
                        aadharNumber:
                            newData.applicantDetails?.aadharNumber ??
                            applicationData.renewalData?.renewalFormData?.applicantDetails?.aadharNumber ??
                            '',
                    },
                    isApplicantAddressChange: newData.isApplicantAddressChange ?? applicationData.renewalData?.renewalFormData?.isApplicantAddressChange ?? false,
                    exsistingData: {
                        ...applicationData.renewalData?.renewalFormData?.exsistingData,
                        ...newData.exsistingData,
                    },
                    praposedData: {
                        ...applicationData.renewalData?.renewalFormData?.praposedData,
                        ...newData.praposedData,
                        businessDetails: {
                            nameOfConcern:
                                newData.praposedData?.businessDetails?.nameOfConcern ??
                                applicationData.renewalData?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern ??
                                '',
                            f2ApplicationType:
                                newData.praposedData?.businessDetails?.f2ApplicationType ??
                                applicationData.renewalData?.renewalFormData?.praposedData?.businessDetails?.f2ApplicationType ??
                                ('' as F2ApplicationType),
                        },
                        applicantAddress:
                            newData.praposedData?.applicantAddress ??
                            applicationData.renewalData?.renewalFormData?.praposedData?.applicantAddress,
                        saleAddress:
                            newData.praposedData?.saleAddress ??
                            applicationData.renewalData?.renewalFormData.praposedData?.saleAddress ??
                            ({} as Address),
                    },
                    // challanDetails: {
                    //     ...applicationData.renewalData?.renewalFormData?.challanDetails,
                    //     ...newData.challanDetails,
                    // },
                    requiredDocsForRetailRenewal: newData.requiredDocsForRetailRenewal ?? applicationData.renewalData?.renewalFormData?.requiredDocsForRetailRenewal ?? {} as FertilizersRetailRenewalRequiredDocs,
                },
            },
        };

        try {
            showLoading();
            const response = await updateFertilizersRetailApplication(ID, updatedFormData, accessToken);
            setApplicationData(response);

            dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;

        const checkPaymentStatus = async () => {
            try {
                const updatedApp = await fetchApplicationData(ID, accessToken);
                const status = updatedApp?.renewalData?.challanDetails?.paymentStatus;
                if (status === 'Success') {
                    setIsPaymentSuccessful(true);
                    setIsPaymentInitiated(true);
                } else if (status === 'Failed') {
                    alert('Payment failed. Please try again.');
                    setIsPaymentSuccessful(false);
                    setIsPaymentInitiated(false);
                }
            } catch (error) {
                console.error('Error checking payment status:', error);
                handleApiError(error);
            }
        };

        if (isPaymentInitiated) {
            checkPaymentStatus();
            interval = setInterval(checkPaymentStatus, 5000);
            setTimeout(() => {
                clearInterval(interval);
                setIsPaymentInitiated(false);
            }, 60000);
        }

        return () => clearInterval(interval);
    }, [isPaymentInitiated, ID, isPaymentSuccessful]);

    const handlePayment = async (newData: ChallanDetails) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(ID, accessToken);
            // const paymentStatus = newApplicationData?.renewalData?.challanDetails?.paymentStatus;
            const updatedFormData: FertilizerRetailApplication = {
                ...applicationData,
                renewalData: {
                    ...applicationData.renewalData,
                    challanDetails: {
                        ...applicationData.renewalData?.challanDetails,
                        ...newData,
                        ...(newApplicationData && newApplicationData.renewalData?.challanDetails),
                    },
                    renewalFormData: applicationData.renewalData?.renewalFormData ?? ({} as FertilizersRetailRenewalFormData),
                },
            };
            await updateFertilizersRetailApplication(ID, updatedFormData, accessToken);
            const paymentStatus = 'Success';

            if (paymentStatus !== 'Success') {
                const returnUrl = `${window.location.origin}/api/payment-response`;
                const paymentResponse = await fetch('/api/cfmsPaymentGateway/initiatePayment', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        ...newData,
                        applicationId: ID,
                        returnUrl,
                    }),
                });

                const contentType = paymentResponse.headers.get('content-type');

                if (!paymentResponse.ok) {
                    const errorText = await paymentResponse.text();
                    console.error('Payment Response Error:', errorText);
                    throw new Error(`Failed to initiate payment: ${paymentResponse.statusText} - ${errorText}`);
                }

                if (contentType?.includes('application/json')) {
                    const { paymentUrl } = await paymentResponse.json();
                    if (!paymentUrl) {
                        throw new Error('No payment URL returned from gateway');
                    }
                    const paymentWindow = window.open(
                        paymentUrl,
                        'PaymentWindow',
                        'width=900,height=600,menubar=no,toolbar=no,scrollbars=yes'
                    );
                    if (paymentWindow) {
                        setIsPaymentInitiated(true);
                        const windowCheckInterval = setInterval(() => {
                            try {
                                if (paymentWindow.closed) {
                                    clearInterval(windowCheckInterval);
                                    fetchApplicationData(ID, accessToken);
                                }
                            } catch (error) {
                                console.error('Error checking window status:', error);
                                clearInterval(windowCheckInterval);
                                fetchApplicationData(ID, accessToken);
                            }
                        }, 1000);
                    } else {
                        throw new Error('Failed to open payment window. Please allow pop-ups.');
                    }
                } else {
                    // Handle HTML response (e.g., payment gateway form)
                    const html = await paymentResponse.text();
                    const paymentWindow = window.open(
                        '',
                        'PaymentWindow',
                        'width=900,height=600,menubar=no,toolbar=no,scrollbars=yes'
                    );
                    if (paymentWindow) {
                        paymentWindow.document.write(html);
                        paymentWindow.document.close();
                        setIsPaymentInitiated(true);
                        const windowCheckInterval = setInterval(() => {
                            try {
                                if (paymentWindow.closed) {
                                    clearInterval(windowCheckInterval);
                                    fetchApplicationData(ID, accessToken);
                                }
                            } catch (error) {
                                console.error('Error checking window status:', error);
                                clearInterval(windowCheckInterval);
                                fetchApplicationData(ID, accessToken);
                            }
                        }, 1000);
                    } else {
                        throw new Error('Failed to open payment window. Please allow pop-ups.');
                    }
                }
            } else {
                setIsPaymentSuccessful(true);
                dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
            }
        } catch (error: unknown) {
            console.error('Error initiating payment:', error);
            alert(
                `Failed to initiate payment: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again or allow pop-ups.`
            );
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
        const fetchLicense = async () => {
            if ((applicationData as any).existingLicenseId) {
                const isLateFee = await isLateFeeRenewalByLicenseId((applicationData as any).existingLicenseId);
                if (isLateFee === true) {
                    setIsLateFee(true);
                }
            }
        }
        if (currentStep === 4) {
            fetchLicense();
        } else {
            setIsLateFee(false);
        }
    }, [currentStep]);

    const handlePreviousStep = () => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
        if (currentStep > 1) {
            dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
        }
    };

    const handleEdit = () => {
        if (id) {
            fetchApplicationData(ID, accessToken);
            dispatch(setCurrentStep({ ID, step: 1 }));
        }
    };

    const handleOnSign = () => {
        setIsModalOpen(true);
    };

    return (
        <div className="container my-10">
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px]  border left-0 w-full flex items-center justify-between p-4 drop-shadow-md">
                <div className="container">
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28 ">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / 8) * 100, 100)} className="mt-5" />
                    <Text className="text-sm  mt-4 text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                        Retail marketing renewal application form
                    </Text>
                </div>
            </div>

            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && <RetailRenewalStepOne onNext={handleNextStep} applicationData={applicationData} />}
                {currentStep === 2 && (
                    <RenewalStepTwo
                        selectedType="retail"
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 3 && (
                    <RetailRenewalStepThree
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 4 && (
                    <RetailRenewalStepFour
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        accessToken={accessToken}
                        selectedType={'retail'}
                        isLateFee={isLateFee}
                    />
                )}
                {currentStep === 5 && (
                    <ChallanStepForAll
                        onNext={(data) => handlePayment(data)}
                        challanDetails={applicationData?.renewalData?.challanDetails || ({} as ChallanDetails)}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        isPaymentSuccessful={isPaymentSuccessful}
                        isNewOrRenewal={Type.RENEWAL}
                    />
                )}
                {currentStep === 6 && (
                    <A2LicenseStepSeven
                        onNext={() => {
                            if (applicationData?.renewalData?.renewalFormData) {
                                handleNextStep(applicationData.renewalData.renewalFormData);
                            }
                        }}
                        onPrevious={handlePreviousStep}
                        licenseType={FertilizerLicenseType.RETAIL}
                        type={Type.RENEWAL}
                    />
                )}
                {currentStep === 7 && (
                    <RenewalDocumentUpload
                        licenseType="retail"
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 8 && (
                    <A2LicenseFinalPreview
                        onPrevious={handleEdit}
                        onSign={handleOnSign}
                        url={
                            applicationData.renewalData?.renewalFormData?.requiredDocsForRetailRenewal
                                ?.memorandumOfIntimation?.[0].url
                        }
                    />
                )}
            </div>
            <ConfirmLicenseSubmission
                selectedType="RENEWAL"
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={applicationData?.id}
                accessToken={accessToken}
                isFertilizers={true}
            />
        </div>
    );
}
