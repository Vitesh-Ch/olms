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
import {
    findFertilizersA2LicenseApplicationById,
    updateFertilizersA2LicenseApplication,
} from '@/actions/fertilizers/application/manufacturing/manufacturingA2LIcenseApplication';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { StepTwoFertilizersA2Renewal } from '../step-forms/StepTwoFertilizersA2Renewal';
import { StepFiveFertilizersA2Renewal } from '../step-forms/StepFiveFertilizersA2Renewal';
import { StepSixFFR } from '../../manufacturingFRenewal/step-forms/StepSixFFR';
import { RequiredDocsForA2License } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { StepSevenFertilizersA2Renewal } from '../step-forms/StepSevenFertilizersA2Renewal';
import { A2licenseFinalFormPreview } from '../../../applicant-form/manufacturing/A2-License/A2FinalPreview';
import StepThreeFertilizersA2Renewal from '../step-forms/StepThreeFertilizersA2Renewal';
import { StepFourFertilizersA2Renewal } from '../step-forms/StepFourFertilizersA2Renewal';
import StepOneFertilizersA2Renewal from '../step-forms/StepOneFertilizersA2Renewal';
import { Type } from '@/sharedutilities/enum/type';
import { A2LicenseStepSeven } from '../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicenseStepSeven';
import { FertilizerLicenseType } from '@/sharedutilities/enum/fertilizerLicense';
import { ChallanStepForAll } from '@/components/shared/challan-step';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';

const steps = [
    StepOneFertilizersA2Renewal,
    StepTwoFertilizersA2Renewal,
    StepThreeFertilizersA2Renewal,
    StepFourFertilizersA2Renewal,
    StepSixFFR,
    StepSevenFertilizersA2Renewal,
    A2LicenseStepSeven,
    StepSevenFertilizersA2Renewal,
    A2licenseFinalFormPreview,
];

export default function ApplicationFertilizerA2RenewalForm() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<FertilizerManufacturingA2LicenseApplication>(
        {} as FertilizerManufacturingA2LicenseApplication
    );
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false); // New state for payment status
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);

    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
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
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<ManufacturingA2RenewalFormData>) => {
        if (!applicationData.id) return;

        const updatedFormData: FertilizerManufacturingA2LicenseApplication = {
            ...applicationData,
            renewalData: {
                ...applicationData.renewalData,
                challanDetails: applicationData.renewalData?.challanDetails ?? ({} as ChallanDetails),
                renewalFormData: {
                    ...applicationData.renewalData?.renewalFormData,
                    applicantDetails: {
                        ...applicationData.renewalData?.renewalFormData?.applicantDetails,
                        ...newData.applicantDetails,
                    } as Applicant,

                    addNewPerson: newData.addNewPerson ?? applicationData.renewalData?.renewalFormData?.addNewPerson,

                    responsiblePerson:
                        newData.responsiblePerson ?? applicationData.renewalData?.renewalFormData?.responsiblePerson ?? [],

                    chemistDetails: newData.chemistDetails ?? applicationData.renewalData?.renewalFormData?.chemistDetails ?? [],

                    newChemist: newData.newChemist ?? applicationData.renewalData?.renewalFormData?.newChemist ?? [],

                    exsistingData: {
                        ...applicationData.renewalData?.renewalFormData?.exsistingData,
                        ...newData.exsistingData,
                    },

                    praposedData: {
                        ...applicationData.renewalData?.renewalFormData?.praposedData,
                        ...newData.praposedData,
                    },

                    a2RenewalRequiredDocs: newData.a2RenewalRequiredDocs ?? applicationData.renewalData?.renewalFormData?.a2RenewalRequiredDocs ?? {} as RequiredDocsForA2License,
                },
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
            const updatedFormData: FertilizerManufacturingA2LicenseApplication = {
                ...applicationData,
                renewalData: {
                    ...applicationData.renewalData,
                    challanDetails: {
                        ...applicationData.renewalData?.challanDetails,
                        ...newData,
                        ...(newApplicationData && newApplicationData.renewalData?.challanDetails),
                    },
                    renewalFormData: applicationData.renewalData?.renewalFormData ?? ({} as ManufacturingA2RenewalFormData),
                },
            };
            await updateFertilizersA2LicenseApplication(ID, updatedFormData, accessToken);
            const paymentStatus = 'Success';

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
                        ...newData,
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
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / steps.length) * 100, 100)} className="mt-5" />
                    <Text className="text-sm  mt-4 text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                        Manufacturing ‘A2’ Licence Renewal Application Form
                    </Text>
                </div>
            </div>

            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && <StepOneFertilizersA2Renewal onNext={handleNextStep} applicationData={applicationData} />}
                {currentStep === 2 && (
                    <StepTwoFertilizersA2Renewal
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 3 && (
                    <StepThreeFertilizersA2Renewal
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 4 && (
                    <StepFourFertilizersA2Renewal
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 5 && (
                    <StepFiveFertilizersA2Renewal
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        selectedType={'A2Licence'}
                    />
                )}
                {currentStep === 6 && (
                    // <StepSixFFR
                    //     onNext={handleNextStep}
                    //     applicationData={applicationData}
                    //     onPrevious={handlePreviousStep}
                    //     selectedType="Fertilizers"
                    // />
                    <ChallanStepForAll
                        onNext={(data) => handlePayment(data)}
                        challanDetails={applicationData?.renewalData?.challanDetails || {}}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        isPaymentSuccessful={isPaymentSuccessful}
                        isNewOrRenewal={Type.RENEWAL}

                    />
                )}

                {currentStep === 7 && (
                    <A2LicenseStepSeven
                        onNext={() => {
                            if (applicationData?.renewalData?.renewalFormData) {
                                handleNextStep(applicationData.renewalData.renewalFormData);
                            }
                        }}
                        onPrevious={handlePreviousStep}
                        licenseType={FertilizerLicenseType.A2}
                        type={Type.RENEWAL}
                    />
                )}

                {currentStep === 8 && (
                    <StepSevenFertilizersA2Renewal
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 9 && (
                    <A2licenseFinalFormPreview
                        onSign={handleOnSign}
                        applicationData={applicationData}
                        onPrevious={handleEdit}
                        selectedType="A2RENEWAL"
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
