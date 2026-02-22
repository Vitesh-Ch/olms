'use client';

import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { StepForm1 } from '../../../step-forms/step-form1';
import { StepForm2 } from '../../../step-forms/step-form2';
import { StepForm3 } from '../../../step-forms/step-form3';
import { StepForm4 } from '../../../step-forms/step-form4';
import { Check } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { StepForm5 } from '../../../step-forms/step-form5';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { SeedsStateNonNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import {
    findSeedsStateNonNotifiedApplicationById,
    updateSeedsStateNonNotifiedApplication,
} from '@/actions/seeds/application/state/non-notified/stateNonNotifiedSeedsApplication';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { FinalNonNotifiedFormAPreview } from '../non-notified-formA-preview';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { useLoading } from '@/hooks/use-loading';
import { StepFormSevenStateNonNotified } from '../StepSevenStateNonNotified';
import { StepForm6 } from '../../../step-forms/step-form6';
import { Document } from '@/sharedinterfaces/document/document.interface';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from "@/components/ui/button";
import { Level } from '@/sharedutilities/enum/level';

const steps = [StepForm1, StepForm2, StepForm3, StepForm4, StepForm5, StepForm6, StepFormSevenStateNonNotified];

export default function ApplicationSeedForm() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;
    const { showLoading, hideLoading } = useLoading();

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<SeedsStateNonNotifiedApplication>(
        {} as SeedsStateNonNotifiedApplication
    );
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false); // New state for payment status
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
    const [selectedRemark, setSelectedRemark] = useState<{ remarks: string; status: string; } | null>(null);
    const [isRemarksOpen, setIsRemarksOpen] = useState(false);

    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    const handleRemarks = (applicationData: SeedsStateNonNotifiedApplication) => {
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
            const response = await findSeedsStateNonNotifiedApplicationById(id, accessToken);
            setApplicationData(response);
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [currentStep]);

    const handleNextStep = async (newData: Partial<SeedsStateNonNotifiedFormData>) => {
        if (!applicationData) return;

        const updatedFormData: SeedsStateNonNotifiedApplication = {
            ...applicationData,
            formData: {
                ...applicationData.formData,
                applicantDetails: {
                    ...applicationData.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                postalAddress: {
                    ...applicationData.formData?.postalAddress,
                    ...newData.postalAddress,
                },
                permanentAddress: {
                    ...applicationData.formData?.permanentAddress,
                    ...newData.permanentAddress,
                },
                firmDetails: {
                    ...applicationData.formData?.firmDetails,
                    ...newData.firmDetails,
                },
                saleAddress: {
                    ...applicationData.formData?.saleAddress,
                    ...newData.saleAddress,
                },
                storageAddresses: newData.storageAddresses ?? applicationData.formData?.storageAddresses ?? [],
                processingAddresses: newData.processingAddresses ?? applicationData.formData?.processingAddresses ?? [],
                convictedDetails: {
                    ...applicationData.formData?.convictedDetails,
                    ...newData.convictedDetails,
                },
                responsiblePersons: newData.responsiblePersons ?? applicationData.formData?.responsiblePersons ?? [],
                rdPersonalDetails: {
                    ...applicationData.formData?.rdPersonalDetails,
                    ...newData.rdPersonalDetails,
                },
                rdPersonalFacilities: {
                    ...applicationData.formData?.rdPersonalFacilities,
                    ...newData.rdPersonalFacilities,
                },
                challanDetails: {
                    ...applicationData.formData?.challanDetails,
                    ...newData.challanDetails,
                },
                rdGermplasmDetails: newData.rdGermplasmDetails ?? applicationData.formData?.rdGermplasmDetails ?? [],
                // rdSeedMultiplicationFarm:
                //   newData.rdSeedMultiplicationFarm ??
                //   applicationData.formData?.rdSeedMultiplicationFarm ??
                //   [],
                // growOutTestingFarmDetails:
                //   newData.growOutTestingFarmDetails ??
                //   applicationData.formData?.growOutTestingFarmDetails ??
                //   [],
                rAndDFarm: newData.rAndDFarm ?? applicationData.formData?.rAndDFarm ?? [],
                // researchFarm:
                //   newData.researchFarm ?? applicationData.formData?.researchFarm ?? [],
                // seedProcessingRegistration:
                //   newData.seedProcessingRegistration ??
                //   applicationData.formData?.seedProcessingRegistration ??
                //   [],
                seedTestingLaboratories:
                    newData.seedTestingLaboratories !== undefined
                        ? newData.seedTestingLaboratories
                        : (applicationData.formData?.seedTestingLaboratories ?? undefined),
                detailedRDFacilitiesDoc:
                    newData.detailedRDFacilitiesDoc ?? applicationData.formData?.detailedRDFacilitiesDoc ?? ({} as Document),
                nonNotifiedVarieties: newData.nonNotifiedVarieties ?? applicationData.formData?.nonNotifiedVarieties ?? [],
                breederDetails: newData.breederDetails ?? applicationData.formData?.breederDetails ?? [],
                nonNotifiedRequiredDocuments:
                    newData.nonNotifiedRequiredDocuments ?? applicationData.formData?.nonNotifiedRequiredDocuments ?? [],
            },
        };

        try {
            showLoading();
            const response = await updateSeedsStateNonNotifiedApplication(ID, updatedFormData, accessToken);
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
                    setIsPaymentInitiated(false);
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

    const handlePayment = async (newData: Partial<SeedsStateNonNotifiedFormData>) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(ID, accessToken);
            const paymentStatus = newApplicationData?.formData?.challanDetails?.paymentStatus;
            if (newApplicationData && paymentStatus !== 'Success') {
                const updatedFormData: SeedsStateNonNotifiedApplication = {
                    ...applicationData,
                    formData: {
                        ...applicationData.formData,
                        challanDetails: {
                            ...applicationData.formData?.challanDetails,
                            ...newData.challanDetails,
                            ...newApplicationData.formData?.challanDetails,
                        },
                    },
                };
                await updateSeedsStateNonNotifiedApplication(ID, updatedFormData, accessToken);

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

    const handleOnSign = () => {
        setIsModalOpen(true);
    };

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

    const stepNames = ['Applicant', 'Firm', 'Responsible Person', 'Seed Details', 'Challan', 'Form-A', 'Documents'];

    return (
        <div className="container my-20">
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full drop-shadow-md">
                <div className="container flex flex-col">
                    {/* Progress steps */}
                    <div className="w-full flex flex-row items-center justify-center gap-x-1 md:gap-x-3 lg:gap-x-7 xl:gap-x-[90px]">
                        {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                            <div key={step} className="flex flex-col items-center justify-center gap-x-2 gap-y-2">
                                <p className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                    {currentStep > step ? <Check size={20} /> : step}
                                </p>
                                <p className="text-xs lg:text-sm mx-2 font-medium">{stepNames[step - 1]}</p>
                            </div>
                        ))}
                    </div>

                    {/* Progress bar */}
                    <Progress value={Math.min((currentStep / steps.length) * 100, 100)} className="mt-5" />

                    {/* Title and Remarks button in same row */}
                    <div className="mt-4 flex items-center justify-between">
                        <Text className="text-sm font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                            Seed state non notified licence application form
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

                {/* Remarks Modal */}
                {isRemarksOpen && (
                    <OlmsRemarksModal
                        isOpen={isRemarksOpen}
                        onClose={() => setIsRemarksOpen(false)}
                        remarks={selectedRemark}
                    />
                )}
            </div>


            <div className="mt-44 over-flow-auto">
                {currentStep === 1 && (
                    <StepForm1 onNext={handleNextStep} selectedType="State_Non_Notified" applicationData={applicationData} />
                )}
                {currentStep === 2 && (
                    <StepForm2
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="State_Non_Notified"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 3 && (
                    <StepForm3
                        accessToken={accessToken}
                        applicationId={id as string}
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="State_Non_Notified"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 4 && (
                    <StepForm4
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="State_Non_Notified"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 5 && (
                    <StepForm5
                        onNext={handlePayment}
                        onPrevious={handlePreviousStep}
                        selectedType="State_Non_Notified"
                        applicationData={applicationData}
                        level={Level.STATE}
                        isPaymentSuccessful={isPaymentSuccessful} // Pass payment status
                    />
                )}
                {currentStep === 6 && (
                    <StepForm6
                        onNext={() => handleNextStep(applicationData?.formData)}
                        onPrevious={handlePreviousStep}
                        selectedType="State_Non_Notified"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 7 && (
                    <StepFormSevenStateNonNotified
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 8 && (
                    <FinalNonNotifiedFormAPreview
                        onPrevious={handleEdit}
                        onSign={handleOnSign}
                        applicationData={applicationData}
                    />
                )}
            </div>
            <ConfirmLicenseSubmission
                selectedType="State_Non_Notified"
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={applicationData.id}
                accessToken={accessToken}
            />
        </div>
    );
}
