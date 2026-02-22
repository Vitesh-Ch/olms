'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import FertilizersManufacturingFLicenseAmendmentsForm from './manufacturing/fLicenseAmendmentForm';
import {
    findFertilizersAmendmentLicenseApplicationById,
    updateFertilizersManufacturingAmendment,
} from '@/actions/fertilizers/amendment/manufaturingAmendments';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { ChallanDetailsForm } from './amendmentOptions/challanDetailsForm';
import { CommonDialog } from '../applicant-form/CommonDialog';
import { FertilizersAmendmentDialog } from '../applicant-form/fertilizerAmendmentPopup';
import { SubCategory } from '@/sharedutilities/enum/type';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { RequiredDocsList } from './manufacturing/RequiredDocsList';
import { Category } from '@/sharedutilities/enum/category';

export default function FertlizersManufacturingAmendmentForm() {
    const searchParams = useSearchParams();
    const formParam = searchParams.get('form');
    const applicationId = searchParams.get('applicationId') as string;
    const isCancellationOnly = searchParams.get('isCancellationOnly');
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const form: Form = formParam ? JSON.parse(decodeURIComponent(formParam)) : {};
    const [amendmentApplication, setAmendmentApplication] = useState<FertilizerApplicationDataType>(
        {} as FertilizerApplicationDataType
    );

    const handleApiError = useApiErrorHandler();
    const { showLoading, hideLoading } = useLoading();

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [amendmentPopUp, setAmendmentPopUp] = useState(false);
    const [showChallanDialog, setShowChallanDialog] = useState<boolean>(false);
    const [newAmendment, setNewAmendment] = useState<boolean>(false);

    const [submittedData, setSubmittedData] = useState<FertilizersManufacturingLicenseAmendments>();
    const [length, setLength] = useState<number>();

    const currentStep = useSelector((state: RootState) => state.step.steps[applicationId] || 1);
    const dispatch = useDispatch();

    useEffect(() => {
        if (form.id && applicationId) {
            fetchApplicationData(applicationId, accessToken);
        }
    }, [form.id]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            let response: FertilizerApplicationDataType;
            if (id) {
                response = await findFertilizersAmendmentLicenseApplicationById(id, accessToken);
                setAmendmentApplication(response);
                return response;
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNext = async (newData: FertilizersManufacturingLicenseAmendments, length?: number) => {
        setNewAmendment(false);
        try {
            showLoading();
            if (!applicationId) return;

            const cleanAmendmentApplication: FertilizerApplicationDataType = {
                ...amendmentApplication,
                amendmentData: {
                    ...amendmentApplication.amendmentData,
                    ...newData,
                },
            };
            const response = await updateFertilizersManufacturingAmendment(
                applicationId,
                cleanAmendmentApplication,
                accessToken
            );
            setAmendmentApplication(response);

            const isCancellation = response.amendmentData?.firmType?.includes('Cancellation of License');

            if (isCancellation) {
                setIsModalOpen(true);
            }

            if (currentStep === 1 && (length === 0 || length === 1)) {
                dispatch(setCurrentStep({ ID: applicationId, step: 2 }));
            } else if (currentStep === 2) {
                setShowChallanDialog(true);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleBack = () => {
        if (form.id && applicationId) {
            fetchApplicationData(applicationId, accessToken);
        }
        dispatch(setCurrentStep({ ID: applicationId, step: currentStep - 1 }));
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;

        const checkPaymentStatus = async () => {
            try {
                const updatedApp = await fetchApplicationData(applicationId || "", accessToken);
                const status = updatedApp?.amendmentData?.challanDetails?.paymentStatus;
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
    }, [isPaymentInitiated, applicationId, isPaymentSuccessful]);

    const handlePayment = async (
        newData: Partial<FertilizersManufacturingLicenseAmendments>
    ) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(applicationId || "", accessToken);
            // const paymentStatus = newApplicationData?.amendmentData?.challanDetails?.paymentStatus;
            const updatedFormData: any = {
                ...amendmentApplication,
                amendmentData: {
                    ...amendmentApplication.amendmentData,
                    challanDetails: {
                        ...amendmentApplication.amendmentData?.challanDetails,
                        ...newData.challanDetails,
                        ...newApplicationData?.amendmentData?.challanDetails,
                    },
                },
            };

            await updateFertilizersManufacturingAmendment(
                applicationId || "",
                updatedFormData,
                accessToken,
            );
            // setAmendmentApplication(updatedApplication);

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
                        ...newData.challanDetails,
                        applicationId: amendmentApplication?.id || "",
                        returnUrl,
                    }),
                });
                const contentType = paymentResponse.headers.get('Content-Type');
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
                                    fetchApplicationData(applicationId || "", accessToken);
                                }
                            } catch (error) {
                                console.error('Error checking window status:', error);
                                clearInterval(windowCheckInterval);
                                fetchApplicationData(applicationId || '', accessToken);
                            }
                        }, 1000);
                    } else {
                        throw new Error('Failed to open payment window. Please allow pop-ups.');
                    }
                } else {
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
                                if (paymentWindow.closed && applicationId) {
                                    clearInterval(windowCheckInterval);
                                    fetchApplicationData(applicationId, accessToken);
                                }
                            } catch (error) {
                                console.error('Error checking window status:', error);
                                clearInterval(windowCheckInterval);
                                fetchApplicationData(applicationId || '', accessToken);
                            }
                        }, 1000);
                    } else {
                        throw new Error('Failed to open payment window. Please allow pop-ups.');
                    }
                }
            } else {
                setIsPaymentSuccessful(true);
                setIsModalOpen(true);
            }
        } catch (error) {
            alert('Failed to initiate payment. Please try again or allow pop-ups.');
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleNewAmendment = async () => {
        if (submittedData) {
            await handleNext(submittedData, length)
        }
        setAmendmentPopUp(false);
        setNewAmendment(true);
    };

    const handleContinueToPay = async() => {
        if (submittedData) {
            await handleNext(submittedData, length)
        }
        setAmendmentPopUp(false);
        dispatch(setCurrentStep({ ID: applicationId, step: 2 }));
    };

    const handlePayChallan = async () => {
        setShowChallanDialog(false);
        dispatch(setCurrentStep({ ID: applicationId, step: 3 }));
    };

    return (
        <div>
            <div className="over-flow-auto">
                {currentStep === 1 && (
                    <FertilizersManufacturingFLicenseAmendmentsForm
                        onNext={(data, length) => {
                            setSubmittedData(data);
                            setLength(length);
                            if (data?.firmType?.includes('Cancellation of License')) {
                                handleNext(data, length);
                            } else {
                                if (length > 1) {
                                    setAmendmentPopUp(true);
                                } else {
                                    handleNext(data, length);
                                }
                            }
                        }}
                        amendmentApplication={amendmentApplication as FertilizerApplicationDataType}
                        subCategory={form.subCategory as SubCategory}
                        category={form.category as Category}
                        newAmendment={newAmendment}
                        isCancellationOnly={isCancellationOnly === 'true'}
                    />
                )}
                {currentStep === 2 && (
                    <RequiredDocsList
                        onPrevious={handleBack}
                        onNext={(data) => handleNext(data)}
                        amendmentApplication={amendmentApplication as FertilizerApplicationDataType}
                        subCategory={form.subCategory as SubCategory}
                        category={form.category as Category}
                    />
                )}
                {currentStep === 3 && (
                    <ChallanDetailsForm
                        onPrevious={handleBack}
                        onNext={handlePayment}
                        amendmentApplication={amendmentApplication as FertilizerApplicationDataType}
                        isPaymentSuccessful={isPaymentSuccessful}
                    />
                )}
            </div>

            <FertilizersAmendmentDialog
                open={amendmentPopUp}
                onOpenChange={setAmendmentPopUp}
                message="Would you like to add new amendment?"
                onConfirm={handleNewAmendment}
                onCancel={handleContinueToPay}
                confirmText="Submit"
            />
            <CommonDialog
                open={showChallanDialog}
                onClose={() => setShowChallanDialog(false)}
                titleTop="Click to pay the challan"
                titleBottom={form.category !== Category.RETAIL ? 'Rs.2,000/-' : 'Rs.1,000/-'}
                imageSrc="/api/image?name=challan.svg"
                imageAlt="Pay Challan"
                buttonText="Pay challan now"
                onButtonClick={() => {
                    handlePayChallan();
                }}
            />
            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={amendmentApplication?.id}
                accessToken={accessToken}
                isAmendment={true}
                isFertilizerAemendment={true}
            />
        </div>
    );
}