'use client';

import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Check } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useLoading } from '@/hooks/use-loading';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import FertilizerStepOne from '../../../step-forms/FertilizerStepOne';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import {
    FertilizersManufacturingFLicenseFormData,
    RequiredDocsForFLicense,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import {
    findFertilizersFLicenseApplicationById,
    updateFertilizersFLicenseApplication,
} from '@/actions/fertilizers/application/manufacturing/manufacturingFLicenseApplication';
import { FertilizerStepThree } from '../../../step-forms/FertilizerStepThree';
import { FertilizerStepFour } from '../../../step-forms/FertilizerStepFour';
import { FertilizerStepFive } from '../../../step-forms/FertilizerStepFive';
import { FertilizerStepSeven } from '../../../step-forms/FertilizerStepSeven';
import { FertilizerStepEight } from '../../../step-forms/FertilizerStepEight';
import { FirmDetails } from '@/sharedinterfaces/additionalInterfaces/firmDetails.interface';
import { FertilizerStepTwo } from '../../../step-forms/FertlizerStepTwo';
import { FlicenseFinalFormPreview } from '../../../manufacturingFlicense/FlicenseFinalPreview';
import { Type } from '@/sharedutilities/enum/type';
import { ChallanStepForAll } from '@/components/shared/challan-step';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from '@/components/ui/button';

const steps = [
    FertilizerStepOne,
    FertilizerStepTwo,
    FertilizerStepThree,
    FertilizerStepFour,
    FertilizerStepFive,
    ChallanStepForAll,
    FertilizerStepSeven,
    FertilizerStepEight,
    FlicenseFinalFormPreview,
];

export default function ApplicationFertilizerForm() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<FertilizersManufacturingFLicenseApplication>(
        {} as FertilizersManufacturingFLicenseApplication
    );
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

    const handleRemarks = (applicationData: FertilizersManufacturingFLicenseApplication) => {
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
            const response = await findFertilizersFLicenseApplicationById(id, accessToken);
            setApplicationData(response);
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<FertilizersManufacturingFLicenseFormData>) => {
        if (!applicationData.id) return;

        const updatedFormData: FertilizersManufacturingFLicenseApplication = {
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

                firmDetails: {
                    ...(applicationData.formData?.firmDetails ?? {}),
                    ...(newData.firmDetails ?? {}),
                } as FirmDetails,

                fertilizersQualificationPremisesInfo: {
                    ...applicationData.formData?.fertilizersQualificationPremisesInfo,
                    ...newData.fertilizersQualificationPremisesInfo,
                },

                premisesAddress: {
                    ...applicationData.formData?.premisesAddress,
                    ...newData.premisesAddress,
                },

                firmName: newData.firmName ?? applicationData.formData?.firmName ?? '',

                fLicenseSubCategories: newData.fLicenseSubCategories ?? applicationData.formData?.fLicenseSubCategories ?? '',

                storageAddress: newData.storageAddress ?? applicationData.formData?.storageAddress ?? [],

                isNewComer: newData.isNewComer ?? applicationData.formData?.isNewComer ?? false,

                order1985: newData.order1985 ?? applicationData.formData?.order1985 ?? false,

                productWithInAPStore: newData.productWithInAPStore ?? applicationData.formData?.productWithInAPStore ?? [],

                productWithOtherThanAP: newData.productWithOtherThanAP ?? applicationData.formData?.productWithOtherThanAP ?? [],

                responsiblePerson: newData.responsiblePerson ?? applicationData.formData?.responsiblePerson ?? [],

                chemistDetails: newData.chemistDetails ?? applicationData.formData?.chemistDetails ?? [],

                registrationAuthority: {
                    ...applicationData.formData?.registrationAuthority,
                    ...newData.registrationAuthority,
                },

                businessExperience: {
                    ...applicationData.formData?.businessExperience,
                    ...newData.businessExperience,
                },

                fertilizersQuantity: {
                    ...applicationData.formData?.fertilizersQuantity,
                    ...newData.fertilizersQuantity,
                },

                fertilizerPreparationDetails: {
                    ...applicationData.formData?.fertilizerPreparationDetails,
                    ...newData.fertilizerPreparationDetails,
                },

                fertilizerYearlyUsages: {
                    ...applicationData.formData?.fertilizerYearlyUsages,
                    ...newData.fertilizerYearlyUsages,
                },

                certificateRenewalReason: {
                    ...applicationData.formData?.certificateRenewalReason,
                    ...newData.certificateRenewalReason,
                },

                fertilizersMixture: {
                    ...applicationData.formData?.fertilizersMixture,
                    ...newData.fertilizersMixture,
                },

                challanDetails: {
                    ...applicationData.formData?.challanDetails,
                    ...newData.challanDetails,
                },

                requiredDocsForFLicense: {
                    ...(applicationData.formData?.requiredDocsForFLicense ?? {}),
                    ...(newData.requiredDocsForFLicense ?? {}),
                } as RequiredDocsForFLicense,
            },
        };

        try {
            showLoading();
            console.log('Checking Responsible Person', updatedFormData);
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
                console.log('Updated Application Data UseEffect:', updatedApp);
                const status = updatedApp?.formData?.challanDetails?.paymentStatus;
                console.log('Current Payment Status:', status);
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
            const timeout = setTimeout(() => {
                checkPaymentStatus();
                interval = setInterval(checkPaymentStatus, 5000);
            }, 3000); // slight delay for DB sync

            setTimeout(() => {
                clearInterval(interval);
                setIsPaymentInitiated(false);
            }, 60000);

            return () => {
                clearTimeout(timeout);
                clearInterval(interval);
            };
        }
    }, [isPaymentInitiated, ID, isPaymentSuccessful]);

    const handlePayment = async (newData: Partial<FertilizersManufacturingFLicenseFormData>) => {
        try {
            showLoading();
            const newApplicationData = await fetchApplicationData(ID, accessToken);
            // const paymentStatus = newApplicationData?.formData?.challanDetails?.paymentStatus;
            const updatedFormData: FertilizersManufacturingFLicenseApplication = {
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
            await updateFertilizersFLicenseApplication(ID, updatedFormData, accessToken);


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
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / steps.length) * 100, 100)} className="mt-5" />

                    <div className="mt-4 flex items-center justify-between">
                        <Text className="text-sm font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                            Manufacturing ‘F’ licence application form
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
                    <FertilizerStepOne onNext={handleNextStep} applicationData={applicationData} selectedType={'FLicence'} />
                )}
                {currentStep === 2 && (
                    <FertilizerStepTwo
                        onNext={handleNextStep}
                        fertilizersApplication={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 3 && (
                    <FertilizerStepThree
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        applicationId={applicationData.id}
                        accessToken={accessToken}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 4 && (
                    <FertilizerStepFour
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        applicationId={applicationData.id}
                        accessToken={accessToken}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 5 && (
                    <FertilizerStepFive
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        isFertilizerMapping={false}
                    />
                )}
                {currentStep === 6 && (
                    <ChallanStepForAll
                        onNext={(data) => {
                            const updatedData: Partial<FertilizersManufacturingFLicenseFormData> = {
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
                    <FertilizerStepSeven
                        onNext={() => handleNextStep(applicationData?.formData)}
                        onPrevious={handlePreviousStep}
                        selectedType={Type.NEW}
                    />
                )}
                {currentStep === 8 && (
                    <FertilizerStepEight
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 9 && (
                    <FlicenseFinalFormPreview
                        onSign={handleOnSign}
                        applicationData={applicationData}
                        onPrevious={handleEdit}
                        selectedType="NEW"
                    />
                )}
            </div>
            <ConfirmLicenseSubmission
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
