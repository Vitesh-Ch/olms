'use client';

import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Check } from 'lucide-react';
import { useParams, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';

import { useLoading } from '@/hooks/use-loading';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { RequiredDocsForFLicense } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import {
    findFertilizersFLicenseApplicationById,
    updateFertilizersFLicenseApplication,
} from '@/actions/fertilizers/application/manufacturing/manufacturingFLicenseApplication';
import { FertilizerManufacturingFLicenseRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import StepOneFFR from '../step-forms/StepOneFFR';
import { StepThreeFFR } from '../step-forms/stepThreeFFR';
import { StepFourFRR } from '../step-forms/stepFourFFR';
import StepTwoFFR from '../step-forms/StepTwoFFR';
import { StepFiveFFR } from '../step-forms/StepFiveFFR';
import { StepSixFFR } from '../step-forms/StepSixFFR';
import { FertilizerStepSeven } from '../../../applicant-form/step-forms/FertilizerStepSeven';
import { StepEightFFR } from '../step-forms/StepEightFFR';
import { FlicenseFinalFormPreview } from '../../../applicant-form/manufacturingFlicense/FlicenseFinalPreview';
import { Type } from '@/sharedutilities/enum/type';
import { ChallanStepForAll } from '@/components/shared/challan-step';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import { isLateFeeRenewalByLicenseId } from '@/actions/license/license';

const steps = [
    StepOneFFR,
    StepTwoFFR,
    StepThreeFFR,
    StepFourFRR,
    StepFiveFFR,
    StepSixFFR,
    FertilizerStepSeven,
    StepEightFFR,
    FlicenseFinalFormPreview,
];

export default function ApplicationFertilizerRenewalForm() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const searchParams = useSearchParams();
    let selectedType = '';

    const ID = id as string;
    const isLegacy = searchParams.get('isLegacy') ?? false;

    if (isLegacy) {
        selectedType = 'LegacyMapping';
    } else {
        selectedType = 'FLicence';
    }

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<FertilizersManufacturingFLicenseApplication>(
        {} as FertilizersManufacturingFLicenseApplication
    );
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);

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
            const response = await findFertilizersFLicenseApplicationById(id, accessToken);
            setApplicationData(response);
            console.log('RenewalRepsone', response);
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => {
        if (!applicationData.id) return;
        const updatedFormData: FertilizersManufacturingFLicenseApplication = {
            ...applicationData,
            renewalData: {
                ...applicationData.renewalData,
                challanDetails: applicationData.renewalData?.challanDetails ?? ({} as ChallanDetails),
                renewalFormData: {
                    ...applicationData.renewalData?.renewalFormData,
                    firmName: newData.firmName ?? applicationData.formData?.firmDetails?.firmName ?? '',
                    applicantDetails: {
                        ...applicationData.renewalData?.renewalFormData?.applicantDetails,
                        ...newData.applicantDetails,
                    },
                    isQualified: newData.isQualified ?? applicationData.renewalData?.renewalFormData?.isQualified ?? false,
                    isApplicantNewComer:
                        newData.isApplicantNewComer ?? applicationData.renewalData?.renewalFormData?.isApplicantNewComer ?? false,
                    isApplicantAddressChange:
                        newData.isApplicantAddressChange ??
                        applicationData.renewalData?.renewalFormData?.isApplicantAddressChange ??
                        false,
                    isManufacturer:
                        newData.isManufacturer ?? applicationData?.renewalData?.renewalFormData.isManufacturer ?? undefined,
                    isPremisesAddressChange:
                        newData.isPremisesAddressChange ??
                        applicationData.renewalData?.renewalFormData?.isPremisesAddressChange ??
                        false,
                    addNewPerson: newData.addNewPerson ?? applicationData.renewalData?.renewalFormData?.addNewPerson,
                    responsiblePerson:
                        newData.responsiblePerson ?? applicationData.renewalData?.renewalFormData?.responsiblePerson ?? [],
                    newPersonResponsible:
                        newData.newPersonResponsible ?? applicationData.renewalData?.renewalFormData?.newPersonResponsible ?? [],
                    chemistDetails: newData.chemistDetails ?? applicationData.renewalData?.renewalFormData?.chemistDetails ?? [],
                    newChemist: newData.newChemist ?? applicationData.renewalData?.renewalFormData?.newChemist ?? [],
                    fLicenseSubCategories:
                        newData.fLicenseSubCategories ??
                        applicationData.renewalData?.renewalFormData?.fLicenseSubCategories ??
                        [],
                    exsistingData: {
                        ...applicationData.renewalData?.renewalFormData?.exsistingData,
                        ...newData.exsistingData,
                    },
                    praposedData: {
                        ...applicationData.renewalData?.renewalFormData?.praposedData,
                        ...newData.praposedData,
                    },
                    fRenewalRequiredDocs: newData.fRenewalRequiredDocs ?? applicationData.renewalData?.renewalFormData?.fRenewalRequiredDocs ?? {} as RequiredDocsForFLicense,
                },
            },
        };

        try {
            showLoading();
            const response = await updateFertilizersFLicenseApplication(ID, updatedFormData, accessToken);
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
            const updatedFormData: FertilizersManufacturingFLicenseApplication = {
                ...applicationData,
                renewalData: {
                    ...applicationData.renewalData,
                    challanDetails: {
                        ...applicationData.formData?.challanDetails,
                        ...newData,
                        ...(newApplicationData && newApplicationData.renewalData?.challanDetails),
                    },
                    renewalFormData:
                        applicationData.renewalData?.renewalFormData ?? ({} as FertilizerManufacturingFLicenseRenewalFormData),
                },
            };
            await updateFertilizersFLicenseApplication(ID, updatedFormData, accessToken);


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
        if (currentStep === 5) {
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
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / steps.length) * 100, 100)} className="mt-5" />
                    <Text className="text-sm  mt-4 text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                        Manufacturing ‘F’ licence renewal application form
                    </Text>
                </div>
            </div>

            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && (
                    <StepOneFFR onNext={handleNextStep} applicationData={applicationData} selectedType={selectedType} />
                )}
                {currentStep === 2 && (
                    <StepTwoFFR onNext={handleNextStep} applicationData={applicationData} onPrevious={handlePreviousStep} />
                )}
                {currentStep === 3 && (
                    <StepThreeFFR onNext={handleNextStep} onPrevious={handlePreviousStep} applicationData={applicationData} />
                )}
                {currentStep === 4 && (
                    <StepFourFRR
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        selectedType={selectedType}
                    />
                )}

                {currentStep === 5 && (
                    <StepFiveFFR onNext={handleNextStep} applicationData={applicationData} onPrevious={handlePreviousStep} isLateFee={isLateFee} />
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
                    <FertilizerStepSeven
                        onNext={() =>
                            handleNextStep(
                                applicationData?.renewalData?.renewalFormData as FertilizerManufacturingFLicenseRenewalFormData
                            )
                        }
                        onPrevious={handlePreviousStep}
                        selectedType={Type.RENEWAL}
                    />
                )}
                {currentStep === 8 && (
                    <StepEightFFR onNext={handleNextStep} applicationData={applicationData} onPrevious={handlePreviousStep} />
                )}
                {currentStep === 9 && (
                    <FlicenseFinalFormPreview
                        onSign={handleOnSign}
                        applicationData={applicationData}
                        onPrevious={handleEdit}
                        selectedType="RENEWAL"
                    />
                )}
            </div>
            <ConfirmLicenseSubmission
                isFertilizers={true}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={applicationData?.id}
                accessToken={accessToken}
                selectedType='RENEWAL'
            />
        </div>
    );
}
