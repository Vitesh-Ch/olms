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
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import {
    findFertilizersA2LicenseApplicationById,
    updateFertilizersA2LicenseApplication,
} from '@/actions/fertilizers/application/manufacturing/manufacturingA2LIcenseApplication';
import A2LicenseStepOne from '../A2StepForms/A2LicesneStepOne';
import { A2LicenseStepTwo } from '../A2StepForms/A2LicesneStepTwo';
import A2LicenseStepThree from '../A2StepForms/A2LicenseStepThree';
import { A2LicenseStepFour } from '../A2StepForms/A2LicenseStepFour';
import { A2LicenseStepFive } from '../A2StepForms/A2LicenseStepFive';
import { ChallanStepForAll } from '@/components/shared/challan-step';
import { A2LicenseStepSeven } from '../A2StepForms/A2LicenseStepSeven';
import { A2LicenseStepEight } from '../A2StepForms/A2LicenseStepEight';
import { A2LicenseFinalPreview } from '../A2StepForms/A2LicenseFinalPreview';
import { FertilizerLicenseType } from '@/sharedutilities/enum/fertilizerLicense';
import { Type } from '@/sharedutilities/enum/type';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from "@/components/ui/button";

export default function ApplicationFertilizerFormA2() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;
    const [selectedRemark, setSelectedRemark] = useState<{ remarks: string; status: string; } | null>(null);
    const [isRemarksOpen, setIsRemarksOpen] = useState(false);
    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<FertilizerManufacturingA2LicenseApplication>(
        {} as FertilizerManufacturingA2LicenseApplication
    );
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false); // New state for payment status
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);

    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await findFertilizersA2LicenseApplicationById(id, accessToken);
            setApplicationData(response);
            setIsPaymentSuccessful(response?.formData?.challanDetails?.paymentStatus === 'Success');
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleRemarks = (applicationData: FertilizerManufacturingA2LicenseApplication) => {
        if (!(applicationData.status === "REJECTED" || applicationData.status === "RETURNED")) {
            console.log("status is not rejected or returned", applicationData.status);
            return;
        }
        const formData = JSON.parse(JSON.stringify(applicationData?.formData));
        const status = JSON.parse(JSON.stringify(applicationData?.status));
        const remarks = formData.remarks;
        setSelectedRemark({ remarks: remarks, status: status });
        setIsRemarksOpen(true);

    }

    const handleNextStep = async (newData: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        if (!applicationData.id) return;

        const updatedFormData: FertilizerManufacturingA2LicenseApplication = {
            ...applicationData,
            formData: {
                ...applicationData.formData,
                applicantDetails: {
                    ...applicationData.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                applicantAddress: {
                    ...applicationData.formData?.applicantAddress,
                    ...newData.applicantAddress,
                },
                businessDetails: {
                    ...applicationData.formData?.businessDetails,
                    ...newData.businessDetails,
                },
                productDetails: newData.productDetails ?? applicationData.formData?.productDetails ?? [],
                fertilizersType: newData.fertilizersType ?? applicationData.formData.fertilizersType ?? [],
                formODetails: newData.formODetails ?? applicationData.formData?.formODetails ?? [],
                formFDetails: newData.formFDetails ?? applicationData.formData?.formFDetails ?? [],
                importedProducts: newData.importedProducts ?? applicationData.formData?.importedProducts ?? [],
                formA2Details: newData.formA2Details ?? applicationData.formData?.formA2Details ?? [],
                addressOfManufacturingUnit: {
                    ...applicationData.formData?.addressOfManufacturingUnit,
                    ...newData.addressOfManufacturingUnit,
                },
                storageAddress: newData.storageAddress ?? applicationData.formData?.storageAddress ?? [],
                responsiblePerson: newData.responsiblePerson ?? applicationData.formData?.responsiblePerson ?? [],
                chemistDetails: newData.chemistDetails ?? applicationData.formData?.chemistDetails ?? [],
                challanDetails: {
                    ...applicationData.formData?.challanDetails,
                    ...newData.challanDetails,
                },
                requiredDocsForA2License: {
                    ...applicationData.formData?.requiredDocsForA2License,
                    ...newData.requiredDocsForA2License,
                },
                a2LicenseSubCategories: newData.a2LicenseSubCategories ?? applicationData.formData?.a2LicenseSubCategories ?? [],
            },
        };

        try {
            showLoading();
            const response = await updateFertilizersA2LicenseApplication(ID, updatedFormData, accessToken);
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
                const status = updatedApp?.formData?.challanDetails?.paymentStatus;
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

    const handlePayment = async (newData: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(ID, accessToken);
            // const paymentStatus = newApplicationData?.formData?.challanDetails?.paymentStatus;
            const updatedFormData: FertilizerManufacturingA2LicenseApplication = {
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
            await updateFertilizersA2LicenseApplication(ID, updatedFormData, accessToken);
            const paymentStatus='Success'
            console.log('Current Payment Status:', paymentStatus);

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
            alert(`Failed to initiate payment: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again or allow pop-ups.`);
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
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full drop-shadow-md">
                <div className="container flex flex-col">
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / 9) * 100, 100)} className="mt-5" />

                    <div className="mt-4 flex items-center justify-between">
                        <Text className="text-sm font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                            Manufacturing A2 License Application Form
                        </Text>

                        {(applicationData.status === FormStatus.RETURNED || applicationData.status === FormStatus.REJECTED) && (
                            <Button
                                type="button"
                                onClick={() => handleRemarks(applicationData)}
                                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-blue-700 text-md font-semibold"
                                style={{
                                    background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                                }}
                            >
                                <span className="flex-grow text-center">Remarks</span>
                            </Button>
                        )}
                    </div>
                </div>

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
                    <A2LicenseStepOne onNext={handleNextStep} applicationData={applicationData} selectedType={'A2Licence'} />
                )}
                {currentStep === 2 && (
                    <A2LicenseStepTwo onNext={handleNextStep} applicationData={applicationData} onPrevious={handlePreviousStep} />
                )}
                {currentStep === 3 && (
                    <A2LicenseStepThree
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 4 && (
                    <A2LicenseStepFour
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        applicationId={applicationData.id}
                        accessToken={accessToken}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 5 && (
                    <A2LicenseStepFive
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        applicationId={applicationData.id}
                        accessToken={accessToken}
                    />
                )}
                {currentStep === 6 && (
                    <ChallanStepForAll
                        onNext={(data) => {
                            const updatedData: Partial<FertilizersManufacturingA2LicenseFormData> = {
                                ...applicationData?.formData,
                                challanDetails: {
                                    ...applicationData?.formData?.challanDetails,
                                    ...data,
                                },
                            };
                            // handleNextStep(updatedData);
                            handlePayment(updatedData);
                        }}
                        challanDetails={applicationData?.formData?.challanDetails}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        isPaymentSuccessful={isPaymentSuccessful}
                        isNewOrRenewal={Type.NEW}
                    />
                )}
                {currentStep === 7 && (
                    <A2LicenseStepSeven
                        onNext={() => handleNextStep(applicationData?.formData)}
                        onPrevious={handlePreviousStep}
                        type={Type.NEW}
                        licenseType={FertilizerLicenseType.A2}
                    />
                )}
                {currentStep === 8 && (
                    <A2LicenseStepEight
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 9 && (
                    <A2LicenseFinalPreview
                        onPrevious={handleEdit}
                        onSign={handleOnSign}
                        url={applicationData.formData?.requiredDocsForA2License?.memorandumFormD?.[0].url}
                    />
                )}
            </div>
            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={applicationData?.id}
                accessToken={accessToken}
                isFertilizers
            />
        </div>
    );
}
