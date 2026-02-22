'use client';

import react, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import StaffConfirmOptModal from '@/components/shared/models/StaffConfirmOptModal';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { PesticidePcoInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import PcoFumigationStepOne from '../pcoFumigationStepOne';
import PcoFumigationStepTwo from '../pcoFumigationStepTwo';

export default function PcoFumigationInspection() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const [applicationData, setApplicationData] = useState<ApplicationStatus>({} as ApplicationStatus);
    const dispatch = useDispatch();
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMobileNumber, setSelectedMobileNumber] = useState<string | undefined>();
    const router = useRouter();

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

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);

    const handleBack = () => {
        if (currentStep !== 1) {
            handlePreviousStep();
        } else {
            router.back();
        }
    };

    const handlePreviousStep = () => {
        if (currentStep > 1) {
            dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
        }
    };
    const handleClose = () => {
        setIsModalOpen(false);
        setSelectedMobileNumber(undefined);
        router.push('/inspection-reports');
    };

    const handleNextStep = async (data: Partial<PesticidePcoInspectionReport>, isConfirmOtp = false) => {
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
                    operatorTrainingDetails: data?.operatorTrainingDetails ?? (applicationData.verificationData as PesticidePcoInspectionReport)?.operatorTrainingDetails ?? [],
                } as PesticidePcoInspectionReport,
            };
            const response = await updateApplicationStatusById(updatedData.id ?? '', updatedData, accessToken);
            setApplicationData(response);
            if (isConfirmOtp) {
                handleOnSign();
            } else {
                dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
            }
            console.log('Dispatched setCurrentStep:', { ID, step: currentStep + 1 });
        } catch (error) {
            console.error('handleNextStep error:', error);
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleOnSign =() =>{
        setIsModalOpen(true)
    }

    return (
        <div className="max-w-full">
            <div className="min-h-screen py-24 sm:py-24 px-4 sm:px-6 lg:px-8">
                <div className="flex items-center space-x-2 mb-4">
                    <ArrowLeft
                        className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
                        onClick={handleBack}
                    />
                    <Text className="text-sm sm:text-base font-semibold text-[#0B5F72]">Back</Text>
                </div>
                <div className="mb-6">
                    <Text className="text-lg sm:text-xl font-semibold text-[#0B5F72]">Inspections Report Form</Text>
                </div>
                <div className="over-flow-auto">
                    {currentStep === 1 && <PcoFumigationStepOne onNext={handleNextStep} applicationData={applicationData} />}
                    {currentStep === 2 && (
                        <PcoFumigationStepTwo
                            onNext={(data) => handleNextStep(data, true)}
                            onPrevious={handlePreviousStep}
                            applicationData={applicationData}
                        />
                    )}

                </div>
                <StaffConfirmOptModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    mobileNumber={session?.user.phoneNumber}
                    applicationId={ID}
                    accessToken={accessToken}
                />
            </div>
        </div>
    );
}
