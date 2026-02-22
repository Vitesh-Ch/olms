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
import { ChallanStepForAll } from '@/components/shared/challan-step';
import {
    findFertilizersRetailApplicationById,
    updateFertilizersRetailApplication,
} from '@/actions/fertilizers/application/retail/fertilizersRetailApplication';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import {
    FertilizersRetailFormData,
    RetailLicenseType,
} from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import A2LicenseStepOne from '../../manufacturing/A2-License/A2StepForms/A2LicesneStepOne';
import { A2LicenseStepSeven } from '../../manufacturing/A2-License/A2StepForms/A2LicenseStepSeven';
import { FertilizerLicenseType } from '@/sharedutilities/enum/fertilizerLicense';
import { A2LicenseFinalPreview } from '../../manufacturing/A2-License/A2StepForms/A2LicenseFinalPreview';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { RetailWholesaleStepFour } from '../../step-forms/retail-wholesale-forms/RetailWholesaleStepFour';
import { RetailWholesaleStepTwo } from '../../step-forms/retail-wholesale-forms/RetailWholesaleStepTwo';
import RetailWholesaleStepThree from '../../step-forms/retail-wholesale-forms/ReatilWholesaleStepThree';
import { RetailWholesaleStepSeven } from '../../step-forms/retail-wholesale-forms/RetailWholesaleStepSeven';
import { Type } from '@/sharedutilities/enum/type';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from '@/components/ui/button';

export default function ApplicationFertilizerRetailMarketing() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<FertilizerRetailApplication>({} as FertilizerRetailApplication);
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false); // New state for payment status
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
    const [selectedRemark, setSelectedRemark] = useState<{ remarks: string; status: string } | null>(null);
    const [isRemarksOpen, setIsRemarksOpen] = useState(false);

    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    const handleRemarks = (applicationData: FertilizerRetailApplication) => {
        if (!(applicationData.status === 'REJECTED' || applicationData.status === 'RETURNED')) {
            return;
        }
        const formData = JSON.parse(JSON.stringify(applicationData?.formData));
        const status = JSON.parse(JSON.stringify(applicationData?.status));
        const remarks = formData.remarks;
        setSelectedRemark({ remarks: remarks, status: status });
        setIsRemarksOpen(true);
    };

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await findFertilizersRetailApplicationById(id, accessToken);
            setApplicationData(response);
            setIsPaymentSuccessful(response?.formData?.challanDetails?.paymentStatus === 'Success');
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<FertilizersRetailFormData>) => {
        if (!applicationData.id) return;

        const updatedFormData: FertilizerRetailApplication = {
            ...applicationData,
            formData: {
                ...applicationData.formData,
                retailLicenseType:
                    newData.retailLicenseType ?? applicationData.formData.retailLicenseType ?? ('' as RetailLicenseType),
                applicantDetails: {
                    ...applicationData.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                applicantAddress: {
                    ...applicationData.formData?.applicantAddress,
                    ...newData.applicantAddress,
                },
                toApplyFor: newData.toApplyFor ?? applicationData.formData.toApplyFor ?? undefined,
                businessDetails: {
                    ...applicationData.formData?.businessDetails,
                    ...newData.businessDetails,
                },
                saleAddress: {
                    ...applicationData.formData?.applicantAddress,
                    ...(newData.saleAddress ?? applicationData.formData.saleAddress ?? ({} as Address)),
                },
                storageAddress: newData.storageAddress ?? applicationData.formData?.storageAddress ?? [],
                fertilizerType: newData.fertilizerType ?? applicationData.formData?.fertilizerType ?? [],
                formODetails: newData.formODetails ?? applicationData.formData?.formODetails ?? [],
                formFDetails: newData.formFDetails ?? applicationData.formData?.formFDetails ?? [],
                importedProducts: newData.importedProducts ?? applicationData.formData?.importedProducts ?? [],
                formA2Details: newData.formA2Details ?? applicationData.formData?.formA2Details ?? [],
                responsiblePerson: newData.responsiblePerson ?? applicationData.formData?.responsiblePerson ?? [],
                challanDetails: {
                    ...applicationData.formData?.challanDetails,
                    ...newData.challanDetails,
                },
                fertilizersRetailRequiredDocs: {
                    ...applicationData.formData?.fertilizersRetailRequiredDocs,
                    ...newData.fertilizersRetailRequiredDocs,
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

    const handlePayment = async (newData: Partial<FertilizersRetailFormData>) => {
        try {
            showLoading();
            console.log(newData, 'newData');
            const newApplicationData = await fetchApplicationData(ID, accessToken);
            // const paymentStatus = newApplicationData?.formData?.challanDetails?.paymentStatus;
            const updatedFormData: FertilizerRetailApplication = {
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
            await updateFertilizersRetailApplication(ID, updatedFormData, accessToken);
            const paymentStatus = 'Success';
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
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full drop-shadow-md">
                <div className="container flex flex-col">
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / 9) * 100, 100)} className="mt-5" />

                    <div className="mt-4 flex items-center justify-between">
                        <Text className="text-sm font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                            Retail Marketing License Application Form
                        </Text>

                        {(applicationData.status === FormStatus.RETURNED || applicationData.status === FormStatus.REJECTED) && (
                            <Button
                                type="button"
                                onClick={() => handleRemarks(applicationData)}
                                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-blue-700 text-md font-semibold"
                                style={{
                                    background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                }}
                            >
                                <span className="flex-grow text-center">Remarks</span>
                            </Button>
                        )}
                    </div>
                </div>

                {isRemarksOpen && (
                    <OlmsRemarksModal isOpen={isRemarksOpen} onClose={() => setIsRemarksOpen(false)} remarks={selectedRemark} />
                )}
            </div>

            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && (
                    <A2LicenseStepOne onNext={handleNextStep} applicationData={applicationData} selectedType={'retail'} />
                )}
                {currentStep === 2 && (
                    <RetailWholesaleStepTwo
                        selectedType={'retail'}
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 3 && (
                    <RetailWholesaleStepThree
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 4 && (
                    <RetailWholesaleStepFour
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        accessToken={accessToken}
                        isRetail={true}
                    />
                )}
                {currentStep === 5 && (
                    <ChallanStepForAll
                        onNext={(data) => {
                            const updatedData: Partial<FertilizersRetailFormData> = {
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
                {currentStep === 6 && (
                    <A2LicenseStepSeven
                        onNext={() => handleNextStep(applicationData?.formData)}
                        onPrevious={handlePreviousStep}
                        licenseType={FertilizerLicenseType.RETAIL}
                        type={Type.NEW}
                    />
                )}
                {currentStep === 7 && (
                    <RetailWholesaleStepSeven
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 8 && (
                    <A2LicenseFinalPreview
                        onPrevious={handleEdit}
                        onSign={handleOnSign}
                        url={applicationData.formData?.fertilizersRetailRequiredDocs?.memorandomOfIntimation?.[0]?.url}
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
