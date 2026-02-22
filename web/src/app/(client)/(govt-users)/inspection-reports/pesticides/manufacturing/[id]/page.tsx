'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Check } from 'lucide-react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Text } from '@/components/ui/typography';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import StaffConfirmOptModal from '@/components/shared/models/StaffConfirmOptModal';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { PesticidesManufacturingInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import ManufacturingInspectionStepOne from '../forms/ManufacturingInspectionStepOne';
import ManufacturigInspectionStepTwo from '../forms/ManufacturingInspectionStepTwo';
import ManufacturingInspectionStepThree from '../forms/ManufacturingInspectionStepThree';
import ManufacturingInspectionStepFour from '../forms/ManufacturingInspectionStepFour';
import ManufacturingInspectionStepFive from '../forms/ManufacturingInspectionStepFive';
export default function PesticidesManufacturingInspectionForm() {
    const { data: session } = useSession();
    const router = useRouter();
    const accessToken = session?.accessToken ?? '';

    const { id } = useParams();
    const ID = id as string;

    const [applicationData, setApplicationData] = useState<ApplicationStatus>({} as ApplicationStatus);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const dispatch = useDispatch();

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);

    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id, accessToken]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await findApplicationStatusById(id, accessToken);
            setApplicationData(response);
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleBack = () => {
        if (currentStep !== 1) {
            handlePreviousStep();
        } else {
            router.push('/inspection-reports');
        }
    };

    const handlePreviousStep = () => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
        if (currentStep > 1) {
            dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
        }
    };

    const handleNextStep = async (data: Partial<PesticidesManufacturingInspectionReport>, isConfirmOtp = false) => {
        try {
            showLoading();
            const updatedData: ApplicationStatus = {
                ...applicationData,
                verificationData: {
                    ...applicationData.verificationData,
                    ...data,
                    saleInspectionDetails: {
                        ...applicationData.verificationData?.saleInspectionDetails,
                        ...data.saleInspectionDetails,
                    },
                } as PesticidesManufacturingInspectionReport,
            };
            const response = await updateApplicationStatusById(updatedData.id ?? '', updatedData, accessToken);
            console.log('responsedsfds', response);
            setApplicationData(response);
            if (isConfirmOtp) {
                handleOnSign();
            } else {
                dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
            }
        } catch (error) {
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

    const handleClose = () => {
        setIsModalOpen(false);
        router.push('/inspection-reports');
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [currentStep]);

    const handleOnSign = () => {
        setIsModalOpen(true);
    };

    return (
        <div className="max-w-full">
            <div className="mt-20">
                <div className="flex items-center space-x-2 mb-4 mt-4">
                    <ArrowLeft
                        className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
                        onClick={handleBack}
                    />
                    <Text className="text-sm sm:text-base font-semibold text-[#0B5F72]">Back</Text>
                </div>
                <Text className="text-sm sm:text-base font-semibold text-[#0B5F72]">
                    Inspection form for{' '}
                    <span className="text-sm sm:text-base font-bold text-[#0B5F72]">
                        {applicationData.application?.referenceNo}
                    </span>
                </Text>
            </div>

            <div className="mt-10 over-flow-auto">
                {currentStep === 1 && (
                    <ManufacturingInspectionStepOne
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrev={handleBack}
                    />
                )}
                {currentStep === 2 && (
                    <ManufacturigInspectionStepTwo
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrev={handleBack}
                    />
                )}
                {currentStep === 3 && (
                    <ManufacturingInspectionStepThree
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrev={handleBack}
                    />
                )}
                {currentStep === 4 && (
                    <ManufacturingInspectionStepFour
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrev={handleBack}
                    />
                )}
                {currentStep === 5 && (
                    <ManufacturingInspectionStepFive
                        onNext={(data) => handleNextStep(data, true)}
                        applicationData={applicationData}
                        onPrev={handleBack}
                    />
                )}
            </div>

            <StaffConfirmOptModal
                isOpen={isModalOpen}
                onClose={handleClose}
                mobileNumber={session?.user.phoneNumber}
                applicationId={ID}
                accessToken={accessToken}
                filePath="inspection-reports"
            />
        </div>
    );
}
