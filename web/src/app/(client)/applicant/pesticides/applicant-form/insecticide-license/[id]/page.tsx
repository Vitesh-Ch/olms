'use client';

import {
    findInsecticideApplicationById,
    updateInsecticideApplication,
} from '@/actions/pesticides/district/insecticide/insecticideApplication';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { RootState } from '@/redux/store';
import { InsecticideApplication } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { Check } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PesticidesStepEight } from '../../pesticides-step-forms/PesticidesStepEight';
import { PesticidesStepOne } from '../../pesticides-step-forms/PesticidesStepOne';
import { InsecticidelicensePreview } from '../InsecticidelicensePreview';
import { InsecticidelicenseStepFour } from '../InsecticidelicenseStepFour';
import { InsecticidelicenseStepSix } from '../InsecticidelicenseStepSix';
import { InsecticidelicenseStepTwo } from '../InsecticidelicenseStepTwo';
import { InsecticidelicenseStepThree } from '../InsecticidelicenseThree';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from "@/components/ui/button";
import { useShowErrorToast } from '@/components/shared/toasts';


const steps = [
    PesticidesStepOne,
    InsecticidelicenseStepTwo,
    InsecticidelicenseStepThree,
    InsecticidelicenseStepFour,
    PesticidesStepEight,
    InsecticidelicenseStepSix,
    InsecticidelicensePreview,
];

export default function ApplicationOfInsecticidelicense() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<InsecticideApplication>({} as InsecticideApplication);
    // const [applicationData, setApplicationData] = useState<InsecticideApplication | { success: boolean; error: Error }>({} as InsecticideApplication);
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
    const [selectedRemark, setSelectedRemark] = useState<{ remarks: string; status: string; } | null>(null);
    const [isRemarksOpen, setIsRemarksOpen] = useState(false);
    const { showErrorToast } = useShowErrorToast();


    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [currentStep]);

    const handleRemarks = (applicationData: InsecticideApplication) => {
        if (!(applicationData.status === "REJECTED" || applicationData.status === "RETURNED")) {
            return;
        }
        const formData = JSON.parse(JSON.stringify(applicationData?.formData));
        const status = JSON.parse(JSON.stringify(applicationData?.status));
        const remarks = formData.remarks;
        setSelectedRemark({ remarks: remarks, status: status });
        setIsRemarksOpen(true);
    }

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await findInsecticideApplicationById(id, accessToken);
            setApplicationData(response);
            setIsPaymentSuccessful(response?.formData?.challanDetails?.paymentStatus === 'Success');
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<InsecticideFormData>) => {
        if (!applicationData.id) return;
        const updatedFormData: InsecticideApplication = {
            ...applicationData,
            formData: {
                ...applicationData.formData,
                applicantDetails: {
                    ...applicationData.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                applicantAddress: newData.applicantAddress ?? applicationData.formData?.applicantAddress,
                insecticideFirmDetails: {
                    ...applicationData.formData?.insecticideFirmDetails,
                    ...newData.insecticideFirmDetails,
                },
                stockedAddress: {
                    ...applicationData.formData?.stockedAddress,
                    ...newData.stockedAddress,
                },
                insecticideApplicantQualification: {
                    ...applicationData.formData?.insecticideApplicantQualification,
                    ...newData.insecticideApplicantQualification,
                },
                isPartnerDetails: newData.isPartnerDetails ?? applicationData.formData?.isPartnerDetails ?? false ,
                partnerDetails: newData.partnerDetails ?? applicationData.formData?.partnerDetails ?? [],
                insecticideResponsiblePerson:
                    newData.insecticideResponsiblePerson ?? applicationData.formData?.insecticideResponsiblePerson ?? [],
                godownAddress: newData.godownAddress ?? applicationData.formData?.godownAddress ?? [],
                salePointAddress: {
                    ...applicationData.formData?.salePointAddress,
                    ...newData.salePointAddress,
                },
                challanDetails: {
                    ...applicationData.formData?.challanDetails,
                    ...newData.challanDetails,
                },
                insecticideRequiredDocs: {
                    ...applicationData.formData?.insecticideRequiredDocs,
                    ...newData.insecticideRequiredDocs,
                },
            },
        };

        try {
            showLoading();
            const response = await updateInsecticideApplication(ID, updatedFormData, accessToken);
            // setApplicationData(response as InsecticideApplication);

            if ('success' in response) {
                // Handle error case
                showErrorToast(response.error.message);
                handleApiError(response.error);
            } else {
                // Response is InsecticideApplication
                setApplicationData(response as InsecticideApplication);
                dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
            }
            console.log("response for insecticide", response)
            dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
        } catch (error: any) {
            showErrorToast(error.message);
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
                const status = updatedApp?.formData?.challanDetails?.paymentStatus;
                console.log('Current Payment Status:', status);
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

    const handlePayment = async (newData: Partial<InsecticideFormData>) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(ID, accessToken);
            const paymentStatus = newApplicationData?.formData?.challanDetails?.paymentStatus;
            const updatedFormData: InsecticideApplication = {
                ...applicationData,
                formData: {
                    ...applicationData.formData,
                    challanDetails: {
                        ...applicationData.formData?.challanDetails,
                        ...newData.challanDetails,
                        ...newApplicationData?.formData?.challanDetails,
                    },
                },
            };
            await updateInsecticideApplication(ID, updatedFormData, accessToken);
            // const paymentStatus = 'Success';
            if (paymentStatus !== 'Success') {
                console.log('Payment not successful, initiating payment process...');
                const returnUrl = `${window.location.origin}/api/payment-response`;
                const paymentResponse = await fetch('/api/cfmsPaymentGateway/initiatePayment', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        ...newData.challanDetails,
                        applicationId: ID,
                        returnUrl,
                    }),
                });

                console.log('Payment Response Status:', paymentResponse.status);
                console.log('Payment Response Headers:', [...paymentResponse.headers.entries()]);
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


    const handlePreviousStep = () => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
        if (currentStep > 1) {
            dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
        }
    };

    const handleOnSign = () => {
        setIsModalOpen(true);
    };

    const handleEdit = () => {
        if (id) {
            fetchApplicationData(ID, accessToken);
            dispatch(setCurrentStep({ ID, step: 1 }));
        }
    };

    return (
        <div className="container my-10">
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full drop-shadow-md">
                <div className="container flex flex-col">
                    {/* Progress steps */}
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28">
                        {[1, 2, 3, 4, 5, 6].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    {/* Progress bar */}
                    <Progress value={Math.min((currentStep / steps.length) * 100, 100)} className="mt-5" />

                    {/* Title and Remarks button in same row */}
                    <div className="mt-4 flex items-center justify-between">
                        <Text className="text-sm font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                            Insecticide License Application Form
                        </Text>

                        {(applicationData.status === FormStatus.RETURNED || applicationData.status === FormStatus.REJECTED) && (
                            <Button
                                type="button"
                                onClick={() => handleRemarks(applicationData)}
                                className="px-1 bg-green-600 text-white rounded hover:bg-blue-700 text-md font-semibold h-6"
                                style={{
                                    background: "linear-gradient(207deg, red 0%, red 100%)",
                                }}
                            >
                                <span className="flex-grow text-center text-sm">Remarks</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Remarks Modal */}
                {isRemarksOpen && (
                    <OlmsRemarksModal
                        isOpen={isRemarksOpen}
                        onClose={() => setIsRemarksOpen(false)}
                        remarks={selectedRemark}
                    />
                )}
            </div>


            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && (
                    <PesticidesStepOne
                        onNext={handleNextStep}
                        selectedType="insecticide"
                        applicationData={applicationData}
                        subCategory={''}
                    />
                )}
                {currentStep === 2 && (
                    <InsecticidelicenseStepTwo
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 3 && (
                    <InsecticidelicenseStepThree
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 4 && (
                    <InsecticidelicenseStepFour
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep == 5 && (
                    <PesticidesStepEight
                        onNext={handlePayment}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                        selectedType={'retail'}
                        isPaymentSuccessful={isPaymentSuccessful} // Pass payment status
                    />
                )}
                {currentStep === 6 && (
                    <InsecticidelicenseStepSix
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 7 && <InsecticidelicensePreview onSign={handleOnSign} onPrevious={handleEdit} />}
            </div>
            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={applicationData.id}
                accessToken={accessToken}
                isPesticides={true}
            />
        </div>
    );
}
