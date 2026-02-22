'use client';

import React, { useEffect, useState } from 'react';
import { redirect, useSearchParams } from 'next/navigation';
import { SeedsRenewalApplication, SeedsRenewalFormData } from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import ChallanDetailsForm from './challanDetailsRenewal';
import RenewalDistrictRequiredDocs from './renewalDistrictRequiredDocs';
import { RenewalFormCPreview } from './renewalFormCPreview';
import { useSession } from 'next-auth/react';
import RenewalStateRequiredDocs from './renewalStateRequiredDocs';
import { RenewalFormCSignedPreview } from './renewalFormCSignedPreview';
import OTPScreen from '@/components/shared/otp-screen';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { findSeedsRenewalApplicationById, updateSeedsRenewalApplication } from '@/actions/renewal/seeds/seedsRenewal';
import { Level } from '@/sharedutilities/enum/level';
import { SeedsApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { RenewalStepOne } from './RenewalStepOne';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { FirmDetails } from '@/sharedinterfaces/additionalInterfaces/firmDetails.interface';
import { findApplicationByID } from '@/actions/application/application';
import { seedsDistrictPdfSnapshot } from '@/actions/pdf-forms/seed/form-A/district/seedsDistrictSnapshot';
import { SubCategory } from '@/sharedutilities/enum/type';
import { seedsBothPdfSnapshot } from '@/actions/pdf-forms/seed/form-A/state/both/stateBothSnapshot';
import { seedsNonNotifiedPdfSnapshot } from '@/actions/pdf-forms/seed/form-A/state/non-notified/stateNonNotifiedSnapshot';
import { seedsNotifiedPdfSnapshot } from '@/actions/pdf-forms/seed/form-A/state/notified/stateNotifiedSnapshot';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';

const steps = [RenewalFormCPreview, ChallanDetailsForm, RenewalDistrictRequiredDocs];

export default function RenewalForm() {
    const searchParams = useSearchParams();
    const formParam = searchParams.get('form');
    const form = formParam ? JSON.parse(decodeURIComponent(formParam)) : {};
    const id = searchParams.get('id') ?? '';
    const level = searchParams.get('level');
    const isLegacy = searchParams.get('isLegacy');
    const isChallanaHide = searchParams.get('isChallana');
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false); // New state for payment status
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);

    const handleApiError = useApiErrorHandler();
    const [currentStep, setCurrentStep] = useState(1);
    const [renewalApplicationData, setRenewalApplicationData] = useState<SeedsApplicationType>({} as SeedsApplicationType);
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (id) {
            fetchApplicationData(id, accessToken);
        }
    }, [id]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await findSeedsRenewalApplicationById(id, accessToken);
            setRenewalApplicationData(response);
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNext = async (newData: Partial<SeedsRenewalApplication>) => {
        if (!renewalApplicationData) return;
        if (!id) return;

        try {
            showLoading();
            const updatedApplication: SeedsApplicationType = {
                ...renewalApplicationData,
                renewalData: {
                    ...renewalApplicationData.renewalData,
                    id: renewalApplicationData.renewalData?.id || '',
                    challanDetails:
                        renewalApplicationData.renewalData?.challanDetails ?? newData.challanDetails ?? ({} as ChallanDetails),
                    formData: {
                        // Ensure formData exists by providing a fallback object
                        ...(renewalApplicationData.renewalData?.formData || {}),
                        // Merge applicantDetails safely
                        applicantDetails: {
                            ...(renewalApplicationData.renewalData?.formData?.applicantDetails || {}),
                            ...(newData.formData?.applicantDetails || {}),
                        } as Applicant,
                        // Merge postalAddress safely
                        postalAddress: {
                            ...(renewalApplicationData.renewalData?.formData?.postalAddress || {}),
                            ...(newData.formData?.postalAddress || {}),
                        } as Address,
                        // Merge firmDetails safely
                        firmDetails: {
                            ...(renewalApplicationData.renewalData?.formData?.firmDetails || {}),
                            ...(newData.formData?.firmDetails || {}),
                        } as FirmDetails,
                        // Merge saleAddress safely
                        saleAddress: {
                            ...(renewalApplicationData.renewalData?.formData?.saleAddress || {}),
                            ...(newData.formData?.saleAddress || {}),
                        } as Address,
                        // Use new storage addresses directly to prevent duplication
                        storageAddresses:
                            newData.formData?.storageAddresses ||
                            renewalApplicationData.renewalData?.formData?.storageAddresses ||
                            [],

                        responsiblePersons:
                            newData.formData?.responsiblePersons ||
                            renewalApplicationData.renewalData?.formData?.responsiblePersons ||
                            [],
                        notifiedKinds:
                            newData.formData?.notifiedKinds || renewalApplicationData.renewalData?.formData?.notifiedKinds || [],

                        nonNotifiedVarieties:
                            newData.formData?.nonNotifiedVarieties ||
                            renewalApplicationData.renewalData?.formData?.nonNotifiedVarieties ||
                            [],
                        // Use new processing addresses directly to prevent duplication
                        processingAddresses:
                            newData.formData?.processingAddresses ||
                            renewalApplicationData.renewalData?.formData?.processingAddresses ||
                            [],
                        // Merge rdPersonalDetails safely
                        rdPersonalDetails: {
                            ...(renewalApplicationData.renewalData?.formData?.rdPersonalDetails || {}),
                            ...(newData.formData?.rdPersonalDetails || {}),
                        },
                        // Use new rAndDFarm data directly to prevent duplication
                        rAndDFarm: newData.formData?.rAndDFarm || renewalApplicationData.renewalData?.formData?.rAndDFarm || [],
                        // Merge requiredDocsForDistrict safely
                        requiredDocsForDistrict: {
                            ...(renewalApplicationData.renewalData?.formData?.requiredDocsForDistrict || {}),
                            ...(newData.formData?.requiredDocsForDistrict || {}),
                        },
                        isVerified:
                            newData.formData?.isVerified ?? renewalApplicationData?.renewalData?.formData.isVerified ?? undefined,
                        // Merge requiredDocsForState safely
                        requiredDocsForState: {
                            ...(renewalApplicationData.renewalData?.formData?.requiredDocsForState || {}),
                            ...(newData.formData?.requiredDocsForState || {}),
                        },
                    } as SeedsRenewalFormData,
                },
            };
            if (isLegacy && currentStep === 1 && level === Level.DISTRICT) {
                updatedApplication.formData.firmDetails = {
                    ...renewalApplicationData.formData?.firmDetails,
                    ...(newData.formData?.firmDetails as FirmDetails),
                } as FirmDetails;
                updatedApplication.formData.postalAddress = newData.formData?.postalAddress as Address;
                updatedApplication.formData.saleAddress = newData.formData?.saleAddress as Address;
                (updatedApplication.formData.applicantDetails = {
                    ...renewalApplicationData.formData?.applicantDetails,
                    ...(newData.formData?.applicantDetails as Applicant),
                }),
                    (updatedApplication.formData.storageAddresses = newData.formData?.storageAddresses || []);
            }

            const finalRenewalApplication = JSON.parse(JSON.stringify(updatedApplication));
            const response = await updateSeedsRenewalApplication(
                id,
                finalRenewalApplication as SeedsApplicationType,
                accessToken
            );

            setRenewalApplicationData(response);
            setCurrentStep((prev) => prev + 1);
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
                const updatedApp = await fetchApplicationData(id, accessToken);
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
    }, [isPaymentInitiated, id, isPaymentSuccessful]);

    const handlePayment = async (newData: Partial<SeedsRenewalApplication>) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(id, accessToken);
            const paymentStatus = newApplicationData?.renewalData?.challanDetails?.paymentStatus;
            const updatedFormData: SeedsApplicationType = {
                ...renewalApplicationData,
                renewalData: {
                    ...renewalApplicationData.renewalData,
                    id: renewalApplicationData.renewalData?.id || '',

                    challanDetails: {
                        ...renewalApplicationData.renewalData?.challanDetails,
                        ...newData.challanDetails,
                        ...(newApplicationData && newApplicationData?.renewalData?.challanDetails),
                    },
                    formData: {
                        ...renewalApplicationData.renewalData?.formData,
                        requiredDocsForDistrict: {
                            ...(renewalApplicationData.renewalData?.formData?.requiredDocsForDistrict || {}),
                            ...(newData.formData?.requiredDocsForDistrict || {}),
                        },
                    } as SeedsRenewalFormData,
                },
            };
            await updateSeedsRenewalApplication(id, updatedFormData, accessToken);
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
                        applicationId: id,
                        returnUrl, // Include returnUrl in the request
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
                                    fetchApplicationData(id, accessToken);
                                }
                            } catch (error) {
                                console.error('Error checking window status:', error);
                                clearInterval(windowCheckInterval);
                                fetchApplicationData(id, accessToken);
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
                                    fetchApplicationData(id, accessToken);
                                }
                            } catch (error) {
                                console.error('Error checking window status:', error);
                                clearInterval(windowCheckInterval);
                                fetchApplicationData(id, accessToken);
                            }
                        }, 1000);
                    } else {
                        throw new Error('Failed to open payment window. Please allow pop-ups.');
                    }
                }
            } else {
                setIsPaymentSuccessful(true);
                setCurrentStep((prev) => prev + 1);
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

    const handlePrevious = async () => {
        if (currentStep === 1) {
            redirect(`/applicant/my-licence`);
        }
        if (id) {
            try {
                fetchApplicationData(id, accessToken);
            } catch (error) {
                handleApiError(error);
            } finally {
                hideLoading();
            }
        }
        setCurrentStep((prevStep) => Math.max(1, prevStep - 1));
    };

    const handleOpenOTP = async () => {
        try {
            if (isLegacy) {
                const application = await findApplicationByID(id);
                if (!application) {
                    throw new Error('Application not found');
                }
                const subCategory = application?.applicationForm?.subCategory || '';
                if (level === Level.DISTRICT) {
                    await seedsDistrictPdfSnapshot(application.id, accessToken);
                } else if (level === Level.STATE && subCategory === SubCategory.BOTH) {
                    await seedsBothPdfSnapshot(application.id, accessToken);
                } else if (level === Level.STATE && subCategory === SubCategory.NON_NOTIFIED) {
                    await seedsNonNotifiedPdfSnapshot(application.id, accessToken);
                } else {
                    await seedsNotifiedPdfSnapshot(application.id, accessToken);
                }
            }
            setIsModalOpen(true);
        } catch (error) {
            handleApiError(error);
        }
    };

    const handlePreview = async () => {
        const application = await findApplicationByID(id);
        handleNext(JSON.parse(JSON.stringify(application.renewalData as Partial<SeedsRenewalApplication>)));
    };

    return (
        <div className="container my-20 mt-10">
            <Text className="text-xl text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100 mb-4 mr-12 mt-8">
                Seed Licence Renewal Form
            </Text>

            <div className="overflow-auto">
                {currentStep === 1 && (
                    <RenewalStepOne
                        level={level as Level}
                        onPrevious={handlePrevious}
                        onNext={handleNext}
                        renewalApplicationData={renewalApplicationData as SeedsApplicationType as any}
                    />
                )}

                {currentStep === 2 && (
                    <RenewalFormCPreview
                        onPreview={handlePreview}
                        level={level as Level}
                        onPrevious={handlePrevious}
                    />
                )}

                {isChallanaHide ? (
                    <>
                        {currentStep === 3 &&
                            (level === Level.DISTRICT ? (
                                <RenewalDistrictRequiredDocs
                                    onNext={handleNext}
                                    onPrevious={handlePrevious}
                                    renewalApplicationData={renewalApplicationData as SeedsApplicationType}
                                />
                            ) : (
                                <RenewalStateRequiredDocs
                                    onNext={handleNext}
                                    onPrevious={handlePrevious}
                                    renewalApplicationData={renewalApplicationData as SeedsApplicationType}
                                />
                            ))}

                        {currentStep === 4 && (
                            <RenewalFormCSignedPreview
                                onNext={handleOpenOTP}
                                onPrevious={handlePrevious}
                                level={level as Level}
                                renewalApplicationData={renewalApplicationData as SeedsApplicationType}
                            />
                        )}
                    </>
                ) : (
                    <>
                        {currentStep === 3 && (
                            <ChallanDetailsForm
                                onNext={handlePayment}
                                onPrevious={handlePrevious}
                                renewalApplicationData={renewalApplicationData as SeedsApplicationType}
                            />
                        )}

                        {currentStep === 4 &&
                            (level === Level.DISTRICT ? (
                                <RenewalDistrictRequiredDocs
                                    onNext={handleNext}
                                    onPrevious={handlePrevious}
                                    renewalApplicationData={renewalApplicationData as SeedsApplicationType}
                                />
                            ) : (
                                <RenewalStateRequiredDocs
                                    onNext={handleNext}
                                    onPrevious={handlePrevious}
                                    renewalApplicationData={renewalApplicationData as SeedsApplicationType}
                                />
                            ))}

                        {currentStep === 5 && (
                            <RenewalFormCSignedPreview
                                onNext={handleOpenOTP}
                                onPrevious={handlePrevious}
                                level={level as Level}
                                renewalApplicationData={renewalApplicationData as SeedsApplicationType}
                            />
                        )}
                    </>
                )}
            </div>


            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={id}
                accessToken={accessToken}
                selectedType="RENEWAL"
            />
        </div>
    );
}
