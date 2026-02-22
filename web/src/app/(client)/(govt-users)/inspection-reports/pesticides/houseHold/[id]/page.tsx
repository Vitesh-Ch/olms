'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Text } from '@/components/ui/typography';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import StaffConfirmOptModal from '@/components/shared/models/StaffConfirmOptModal';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { PesticidesNonFumigationInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import HouseHoldInspctionReportOne from '../forms/HouseHoldInspctionReportOne';
import HouseHoldInspctionReportTwo from '../forms/HouseHoldInspectionReportTwo';
import { HouseHoldInspection } from '@/sharedutilities/enum/houseHoldInspection';

export default function PesticidesRetailInspectionForm() {
    const searchParams = useSearchParams();
    const type = searchParams.get('type');
    const { data: session } = useSession();
    const router = useRouter();
    const { id } = useParams();
    const ID = id as string;
    const [applicationData, setApplicationData] = useState<ApplicationStatus>({} as ApplicationStatus);
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const accessToken = session?.accessToken ?? '';
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const dispatch = useDispatch();

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);

    useEffect(() => {
        console.log('Type', type);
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
        if (currentStep > 1) {
            dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
        }
    };

    const handleSubmit = async (data: Partial<PesticidesNonFumigationInspectionReport>, isConfirmOtp = false) => {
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
                } as PesticidesNonFumigationInspectionReport,
            };
            const response = await updateApplicationStatusById(updatedData.id ?? '', updatedData, accessToken);
            console.log('Saved HouseHold', response);
            setApplicationData(response);
            if (response) {
                setIsModalOpen(true);
            } else {
                dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
            }
        } catch (error) {
            console.log('Saved HouseHold', error);
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleClose = () => {
        setIsModalOpen(false);
        router.push('/inspection-reports');
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [currentStep]);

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

                <div className="mt-4 mb-4">
                    <Text className="text-[#008F83] text-lg font-medium">
                        Inspection form for
                        <span className="text-[#008F83] font-bold"> {applicationData?.application?.referenceNo}</span>
                    </Text>
                </div>

                <div>
                    {type === HouseHoldInspection.STOCK_AND_USE ? (
                        <HouseHoldInspctionReportOne onNext={handleSubmit} applicationData={applicationData}  />
                    ) : (
                        <HouseHoldInspctionReportTwo onNext={handleSubmit} applicationData={applicationData} />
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
        </div>
    );
}
