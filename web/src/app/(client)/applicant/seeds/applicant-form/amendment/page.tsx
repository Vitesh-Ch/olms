'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import {
    ChangeOfFirmName,
    DistrictAmendmentType,
    StateAmendmentType,
} from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import StateAmendmentsForm from '../amendment/state/StateAmendmentForm';
import { ChallanDetailsForm } from './options/ChallanDetailsForm';
import { useSession } from 'next-auth/react';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { SubCategory } from '@/sharedutilities/enum/type';
import { updateSeedsDistrictAmendment } from '@/actions/seeds/amendment/district/districtSeedsAmendment';
import { updateSeedsStateNotifiedAmendment } from '@/actions/seeds/amendment/state/notified/stateNotifiedSeedsApplication';
import { updateSeedsStateNonNotifiedAmendment } from '@/actions/seeds/amendment/state/non-notified/stateNonNotifiedSeedsApplication';
import DistrictAmendmentsForm from './district/DistrictAmendmentForm';
import { updateSeedsStateBothAmendment } from '@/actions/seeds/amendment/state/both/stateSeedsBothApplication';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { findSeedsDistrictApplicationById } from '@/actions/seeds/application/district/districtSeedsApplication';
import { findSeedsStateNotifiedApplicationById } from '@/actions/seeds/application/state/notified/stateNotifiedSeedsApplication';
import { findSeedsStateNonNotifiedApplicationById } from '@/actions/seeds/application/state/non-notified/stateNonNotifiedSeedsApplication';
import { findSeedsStateBothApplicationById } from '@/actions/seeds/application/state/both/stateSeedsBothApplication';
import { SeedsApplicationType, SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { useShowErrorToast } from '@/components/shared/toasts';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { FormStatus } from '@prisma/client';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';

export default function ApplicationSeedForm() {
    const searchParams = useSearchParams();
    const formParam = searchParams.get('form');
    const applicationId = searchParams.get('applicationId');
    const isCancellationOnly = searchParams.get('isCancellationOnly');
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);

    const form = formParam ? JSON.parse(decodeURIComponent(formParam)) : {};
    const [amendmentApplication, setAmendmentApplication] = useState<SeedsApplicationType>({} as SeedsApplicationType);
    const [showChallan, setShowChallan] = useState<boolean>(false);
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
    const handleApiError = useApiErrorHandler();
    const { showLoading, hideLoading } = useLoading();
    const { showErrorToast } = useShowErrorToast();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';

    useEffect(() => {
        if (form.id) {
            fetchApplicationData(form, accessToken);
        }
    }, [form.id]);
    async function fetchApplicationData(form: Form, accessToken: string) {
        try {
            showLoading();
            let response: SeedsApplicationType | undefined = undefined;
            if (form.department == Department.SEEDS && applicationId) {
                if (form.level == Level.DISTRICT) {
                    response = await findSeedsDistrictApplicationById(applicationId, accessToken);
                    setAmendmentApplication(response);
                } else if (form.level == Level.STATE) {
                    if (form.subCategory === SubCategory.NOTIFIED) {
                        response = await findSeedsStateNotifiedApplicationById(applicationId, accessToken);
                        setAmendmentApplication(response);
                    } else if (form.subCategory === SubCategory.NON_NOTIFIED) {
                        response = await findSeedsStateNonNotifiedApplicationById(applicationId, accessToken);
                        setAmendmentApplication(response);
                    } else {
                        response = await findSeedsStateBothApplicationById(applicationId, accessToken);
                        setAmendmentApplication(response);
                    }
                }
            }
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNext = async (newData: Partial<DistrictAmendmentType> | Partial<StateAmendmentType>, isReset?: boolean) => {
        try {
            let updatedApplication: SeedsApplicationType = amendmentApplication;
            setAmendmentApplication((prev) => {
                if (!prev) return prev;
                updatedApplication = {
                    ...prev,
                    amendmentData: {
                        ...(prev.amendmentData ?? {}),
                        ...newData,
                        challanDetails: prev.amendmentData?.challanDetails ?? newData.challanDetails ?? ({} as ChallanDetails),
                    },
                } as SeedsApplicationType;

                return updatedApplication;
            });

            const cleanAmendmentApplication = JSON.parse(JSON.stringify(updatedApplication));

            showLoading();
            if (!applicationId) {
                return;
            }

            // if (!updatedApplication) {
            //     return;
            // }

            let response: any;
            if (form.department == Department.SEEDS) {
                if (form.level == Level.DISTRICT) {
                    console.log('cleanAmendmentApplication', cleanAmendmentApplication);

                    response = await updateSeedsDistrictAmendment(applicationId, cleanAmendmentApplication, accessToken);
                    console.log('cleanAmendmentApplicationresponse', response);
                } else if (form.level == Level.STATE) {
                    if (form.subCategory === SubCategory.NOTIFIED) {
                        response = await updateSeedsStateNotifiedAmendment(applicationId, cleanAmendmentApplication, accessToken);
                    } else if (form.subCategory === SubCategory.NON_NOTIFIED) {
                        response = await updateSeedsStateNonNotifiedAmendment(
                            applicationId,
                            cleanAmendmentApplication,
                            accessToken
                        );
                    } else {
                        response = await updateSeedsStateBothAmendment(applicationId, cleanAmendmentApplication, accessToken);
                    }
                }
                if (response?.error?.message) {
                    showErrorToast(response?.error?.message);
                } else {
                    const shouldShowConfirmModal =
                        updatedApplication?.amendmentData?.firmType === 'Request Cancellation of the License' || isReset;

                    if (shouldShowConfirmModal) {
                        setIsModalOpen(true);
                        setShowChallan(false);
                    } else {
                        setIsModalOpen(false);
                        setShowChallan(true);
                    }

                    // setShowChallan(
                    //     updatedApplication?.amendmentData?.firmType === 'Request Cancellation of the License' || isReset
                    //         ? false
                    //         : true
                    // );
                }
            }
        } catch (error: Error | any) {
            showErrorToast(error.message);
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const updateAmendementApplication = async (
        formType: Form,
        id: string,
        accessToken: string,
        updatedFormData: SeedsApplicationType
    ) => {
        try {
            let response: any;
            const cleanAmendmentApplication = JSON.parse(JSON.stringify(updatedFormData));

            if (formType.department === Department.SEEDS) {
                if (formType.level === Level.DISTRICT) {
                    response = await updateSeedsDistrictAmendment(id, cleanAmendmentApplication, accessToken);
                } else if (formType.level === Level.STATE) {
                    if (formType.subCategory === SubCategory.NOTIFIED) {
                        response = await updateSeedsStateNotifiedAmendment(id, cleanAmendmentApplication, accessToken);
                    } else if (formType.subCategory === SubCategory.NON_NOTIFIED) {
                        response = await updateSeedsStateNonNotifiedAmendment(id, cleanAmendmentApplication, accessToken);
                    } else {
                        response = await updateSeedsStateBothAmendment(id, cleanAmendmentApplication, accessToken);
                    }
                }
            }
            if (response?.error?.message) {
                showErrorToast(response?.error?.message);
            }
            return response;
        } catch (error) {
            console.error('Error updating amendment application:', error);
            throw error;
        }
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            setAmendmentApplication(amendmentApplication);
        }
    }, [amendmentApplication?.amendmentData]);

    useEffect(() => {
        let interval: NodeJS.Timeout;

        const checkPaymentStatus = async () => {
            try {
                const updatedApp = await fetchApplicationData(form, accessToken);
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
    const handlePayment = async (newData: Partial<DistrictAmendmentType> | Partial<StateAmendmentType>) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(form, accessToken);
            const updatedFormData: any = {
                ...amendmentApplication,
                amendmentData: {
                    ...amendmentApplication.amendmentData,
                    challanDetails: {
                        ...amendmentApplication.amendmentData?.challanDetails,
                        ...newData.challanDetails,
                        ...(newApplicationData && newApplicationData?.amendmentData?.challanDetails),
                    },
                },
            };

            const updatedApplication = await updateAmendementApplication(form, applicationId || '', accessToken, updatedFormData);
            setAmendmentApplication(updatedApplication);

            const paymentStatus = updatedApplication?.amendmentData?.challanDetails?.paymentStatus;
            if (paymentStatus === 'Success') {
                setIsPaymentSuccessful(true);
                setIsModalOpen(true); // Open modal immediately on success
                return;
            }

            const returnUrl = `${window.location.origin}/api/payment-response`;
            const paymentResponse = await fetch('/api/cfmsPaymentGateway/initiatePayment', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...newData.challanDetails,
                    applicationId: amendmentApplication?.id || '',
                    returnUrl,
                }),
            });

            if (!paymentResponse.ok) {
                const errorText = await paymentResponse.text();
                throw new Error(`Failed to initiate payment: ${paymentResponse.statusText} - ${errorText}`);
            }

            const contentType = paymentResponse.headers.get('content-type');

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
                    const windowCheckInterval = setInterval(async () => {
                        try {
                            if (paymentWindow.closed && applicationId) {
                                clearInterval(windowCheckInterval);
                                setIsPaymentInitiated(false);
                                // Fetch updated application data immediately after window closes
                                const updatedApp = await fetchApplicationData(form, accessToken);
                                const status = updatedApp?.amendmentData?.challanDetails?.paymentStatus;
                                if (status === 'Success') {
                                    setIsPaymentSuccessful(true);
                                    setIsModalOpen(true); // Open modal on successful payment
                                } else if (status === 'Failed') {
                                    showErrorToast('Payment failed. Please try again.');
                                    setIsPaymentSuccessful(false);
                                }
                            }
                        } catch (error) {
                            console.error('Error checking payment status:', error);
                            handleApiError(error);
                            clearInterval(windowCheckInterval);
                            setIsPaymentInitiated(false);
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
                    const windowCheckInterval = setInterval(async () => {
                        try {
                            if (paymentWindow.closed && applicationId) {
                                clearInterval(windowCheckInterval);
                                setIsPaymentInitiated(false);
                                // Fetch updated application data immediately after window closes
                                const updatedApp = await fetchApplicationData(form, accessToken);
                                const status = updatedApp?.amendmentData?.challanDetails?.paymentStatus;
                                if (status === 'Success') {
                                    setIsPaymentSuccessful(true);
                                    setIsModalOpen(true); // Open modal on successful payment
                                } else if (status === 'Failed') {
                                    showErrorToast('Payment failed. Please try again.');
                                    setIsPaymentSuccessful(false);
                                }
                            }
                        } catch (error) {
                            console.error('Error checking payment status:', error);
                            handleApiError(error);
                            clearInterval(windowCheckInterval);
                            setIsPaymentInitiated(false);
                        }
                    }, 1000);
                } else {
                    throw new Error('Failed to open payment window. Please allow pop-ups.');
                }
            }
        } catch (error) {
            console.error('Error initiating payment:', error);
            showErrorToast('Failed to initiate payment. Please try again or allow pop-ups.');
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleBack = () => {
        setShowChallan(false);
        if (form.id) {
            fetchApplicationData(form, accessToken);
        }
    };

    return (
        <div>
            <div>
                {!showChallan ? (
                    form.level === 'STATE' ? (
                        <StateAmendmentsForm
                            onNext={handleNext}
                            amendmentApplication={amendmentApplication as SeedsStateApplicationType}
                            isCancellationOnly={isCancellationOnly === 'true'}
                        />
                    ) : (
                        <DistrictAmendmentsForm
                            onNext={handleNext}
                            amendmentApplication={amendmentApplication as SeedsDistrictApplication}
                            isCancellationOnly={isCancellationOnly === 'true'}
                        />
                    )
                ) : (
                    <ChallanDetailsForm
                        onPrevious={handleBack}
                        onNext={handlePayment}
                        amendmentApplication={amendmentApplication as SeedsApplicationType}
                        isSeedsAmendment={true}
                    />
                )}
            </div>
            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={amendmentApplication?.id}
                accessToken={accessToken}
                isAmendment={true}
                isPesticideAmendment={false}
            />
        </div>
    );
}
