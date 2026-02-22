'use client';

import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Check } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';

import { BioPesticidesApplication } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { PesticidesStepOne } from '../../pesticides-step-forms/PesticidesStepOne';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import {
    findBioPesticidesApplicationById,
    updateBioPesticidesApplication,
} from '@/actions/pesticides/state/bioPesticides/bioPesticidesApplication';
import { PesticidesStepTwo } from '../../pesticides-step-forms/PesticidesStepTwo';
import { PesticidesStepThree } from '../../pesticides-step-forms/PesticidesStepThree';
import { BioPesticidesStep4 } from '../BioPesticideStep4';
import { BioPesticideStep5 } from '../BioPesticideStep5';
import { BioPesticideStep6 } from '../BioPesticideStep6';
import { PesticidesManufacturingStepSix } from '../../manufacturing/PesticidesManufacturingStepSix';
import { PesticidesStepSeven } from '../../pesticides-step-forms/PesticidesStepSeven';
import { PesticidesStepEight } from '../../pesticides-step-forms/PesticidesStepEight';
import { BioPesticideStep10 } from '../BioPesticideStep10';
import { FinalBioPesticidePreview } from '../FinalBioPesticidesPreview';
import { SubCategory } from '@/sharedutilities/enum/type';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from "@/components/ui/button";
import { useShowErrorToast } from "@/components/shared/toasts";

const steps = [
    PesticidesStepOne,
    PesticidesStepTwo,
    PesticidesStepThree,
    BioPesticidesStep4,
    BioPesticideStep5,
    BioPesticideStep6,
    PesticidesManufacturingStepSix,
    PesticidesStepSeven,
    PesticidesStepEight,
    BioPesticideStep10,
];

export default function BioPesticidesForm() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<BioPesticidesApplication>({} as BioPesticidesApplication);
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false); // New state for payment status
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
    const [selectedRemark, setSelectedRemark] = useState<{ remarks: string; status: string; } | null>(null);
    const [isRemarksOpen, setIsRemarksOpen] = useState(false);
    const { showErrorToast } = useShowErrorToast();


    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);


    const handleRemarks = (applicationData: BioPesticidesApplication) => {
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
            const response = await findBioPesticidesApplicationById(id, accessToken);
            setApplicationData(response);
            setIsPaymentSuccessful(response?.formData?.challanDetails?.paymentStatus === 'Success');
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<BioPesticidesFormData>) => {
        if (!applicationData.id) return;
        const updatedFormData: BioPesticidesApplication = {
            ...applicationData,
            formData: {
                ...applicationData.formData,
                applicantDetails: {
                    ...applicationData.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                applicantAddress: newData.applicantAddress ?? applicationData.formData?.applicantAddress,
                firmDetails: {
                    ...applicationData.formData?.firmDetails,
                    ...newData.firmDetails,
                },
                manufacturingAddress: newData.manufacturingAddress ?? applicationData.formData?.manufacturingAddress ?? [],
                storageAddress: newData.storageAddress ?? applicationData.formData?.storageAddress ?? [],
                cibrcDetails: newData.cibrcDetails ?? applicationData.formData?.cibrcDetails ?? [],
                applicantQualification: {
                    ...applicationData.formData?.applicantQualification,
                    ...newData.applicantQualification,
                },
                chemistQualification: newData.chemistQualification ?? applicationData.formData?.chemistQualification ?? [],

                responsiblePersonQualification:
                    newData.responsiblePersonQualification ?? applicationData.formData?.responsiblePersonQualification ?? [],

                otherStateLicense: {
                    hasLicense:
                        newData.otherStateLicense?.hasLicense ??
                        applicationData.formData?.otherStateLicense?.hasLicense ??
                        undefined,
                    licenses: newData.otherStateLicense?.licenses ?? applicationData.formData?.otherStateLicense?.licenses ?? [],
                },
                declarationDetails: {
                    ...applicationData.formData?.declarationDetails,
                    ...newData.declarationDetails,
                },
                microbialBioPesticides: {
                    ...applicationData.formData?.microbialBioPesticides,
                    ...newData.microbialBioPesticides,
                },
                botanicalBioPesticides: {
                    ...applicationData.formData?.botanicalBioPesticides,
                    ...newData.botanicalBioPesticides,
                },
                baculovirusesDetails: {
                    ...applicationData.formData?.baculovirusesDetails,
                    ...newData.baculovirusesDetails,
                },
                challanDetails: {
                    ...applicationData.formData?.challanDetails,
                    ...newData.challanDetails,
                },
                bioRequiredDocs: newData.bioRequiredDocs ?? applicationData.formData?.bioRequiredDocs ?? {},
            },
        };

        try {
            showLoading();
            const response = await updateBioPesticidesApplication(ID, updatedFormData, accessToken);
            if ('success' in response) {
                // Handle error case
                showErrorToast(response.error.message);
                handleApiError(response.error);
            }
            else {
                setApplicationData(response);
            }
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
                const status = updatedApp?.formData?.challanDetails?.paymentStatus;
                console.log('Payment Status:', status);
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

    const handlePayment = async (newData: Partial<BioPesticidesFormData>) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(ID, accessToken);
            const paymentStatus = newApplicationData?.formData?.challanDetails?.paymentStatus;
            const updatedFormData: BioPesticidesApplication = {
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
            await updateBioPesticidesApplication(ID, updatedFormData, accessToken);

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


    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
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
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / steps.length) * 100, 100)} className="mt-5" />

                    <div className="mt-4 flex items-center justify-between">
                        <Text className="text-sm font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                            Bio-pesticide manufacturing licence application form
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
                        selectedType="bio-pesticides"
                        applicationData={applicationData}
                        subCategory=""
                    />
                )}
                {currentStep === 2 && (
                    <PesticidesStepTwo
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 3 && (
                    <PesticidesStepThree
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="bio-pesticides"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 4 && (
                    <BioPesticidesStep4
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 5 && (
                    <BioPesticideStep5
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 6 && (
                    <BioPesticideStep6
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 7 && (
                    <PesticidesManufacturingStepSix
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="bio-pesticides"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 8 && (
                    <PesticidesStepSeven
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 9 && (
                    <PesticidesStepEight
                        onNext={handlePayment}
                        onPrevious={handlePreviousStep}
                        selectedType="bio-pesticides"
                        applicationData={applicationData}
                        isPaymentSuccessful={isPaymentSuccessful} // Pass payment status
                    />
                )}
                {currentStep === 10 && (
                    <BioPesticideStep10
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 11 && (
                    <FinalBioPesticidePreview onPrevious={handleEdit} onSign={handleOnSign} type={SubCategory.BIO_PESTICIDE} />
                )}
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
