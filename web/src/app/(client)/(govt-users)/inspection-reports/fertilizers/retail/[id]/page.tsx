'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Text } from '@/components/ui/typography';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import RetailInspectionFormStep1 from './../components/RetailInspectionFormStep1';
import RetailInspectionFormStep2 from './../components/RetailInspectionFormStep2';
import { FertilizerRetailInspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { GodownInspection } from '../../wholesale/godownInspection';
import { Type } from '@/sharedutilities/enum/type';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { FertilizersRetailInspectionReport } from '@/actions/pdf-forms/fertilisers/reports/fertilizersRetailInspectionReport';
import { godownReports } from '@/actions/pdf-forms/fertilisers/reports/equipmentsReports/godownReorts';
import StaffSubmissionModal from '@/components/shared/models/StaffSubmissionModal';

export default function InspectionForm() {
    const { data: session } = useSession();
    const router = useRouter();
    const { id } = useParams();
    const ID = id as string;
    const [applicationData, setApplicationData] = useState<ApplicationStatus>({} as ApplicationStatus);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const dispatch = useDispatch();
    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const accessToken = session?.accessToken ?? '';

    useEffect(() => {
        if (ID) {
            fetchApplicationData();
        }
    }, [ID, accessToken]);

    const fetchApplicationData = async () => {
        try {
            showLoading();
            const response = await findApplicationStatusById(ID, accessToken);
            setApplicationData((prevData) => {
                const verificationData = response.verificationData as FertilizerRetailInspectionReport | undefined;
                if (
                    verificationData?.godownInspectionDetails &&
                    verificationData?.godownInspectionDetails.length > 0 &&
                    !verificationData?.address
                ) {
                    dispatch(setCurrentStep({ ID, step: 3 }));
                } else if (
                    prevData &&
                    prevData.verificationData &&
                    !(prevData.verificationData as FertilizerRetailInspectionReport).godownInspectionDetails &&
                    currentStep === 3
                ) {
                    // Reset step if condition no longer holds
                    dispatch(setCurrentStep({ ID, step: 1 }));
                }
                return response;
            });
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, [currentStep]);

    const areAddressesEqual = (addr1: Address | undefined, addr2: Address | undefined): boolean => {
        if (!addr1 && !addr2) return true;
        if (!addr1 || !addr2) return false;
        return (['doorNo', 'location', 'vtc', 'mmc', 'subDivision', 'district', 'pinCode', 'coordinates'] as (keyof Address)[])
            .every(key => addr1[key] === addr2[key]);
    };

    const getNextValidStep = (currentStep: number): number => {
        const reportData = applicationData.verificationData as Partial<FertilizerRetailInspectionReport>;
        return currentStep === 2 && reportData?.address && !reportData?.godownInspectionDetails
            ? 3
            : Math.min(currentStep + 1, 3);
    };

    const handleNextStep = async (data: Partial<FertilizerRetailInspectionReport>, type: 'retail' | 'godown') => {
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
                    godownInspectionDetails: data.godownInspectionDetails ??
                        (applicationData.verificationData as FertilizerRetailInspectionReport)?.godownInspectionDetails,
                } as FertilizerRetailInspectionReport,
            };

            const response = await updateApplicationStatusById(updatedData.id ?? '', updatedData, accessToken);

            if (response && type === 'retail') {
                const reportData = applicationData.verificationData as FertilizerRetailInspectionReport;
                const appType = applicationData.application?.applicationForm?.type;
                const isNew = appType === Type.NEW;
                const isAddressSameOrEmpty =
                    (reportData?.godownInspectionDetails?.length === 1 && areAddressesEqual(reportData?.address, reportData?.godownInspectionDetails?.[0]?.address)) ||
                    (reportData &&
                        (!('godownInspectionDetails' in reportData) ||
                            !reportData.godownInspectionDetails ||
                            reportData?.godownInspectionDetails?.length === 0));

                if (isAddressSameOrEmpty && (isNew || (!isNew && currentStep === 2))) {
                    const result = await FertilizersRetailInspectionReport((response as ApplicationStatus).id || '', accessToken, StepStatus.INSPECTION_COMPLETED);
                    if (result.response) {
                        const updatedResponse = await updateApplicationStatusById(updatedData.id ?? '', result.response, accessToken);
                        setApplicationData(updatedResponse as ApplicationStatus);
                    }
                    handleOnSign();
                    return;
                }
                const result = await FertilizersRetailInspectionReport((response as ApplicationStatus).id || '', accessToken);
                if (result.response) {
                    const updatedResponse = await updateApplicationStatusById(updatedData.id ?? '', result.response, accessToken);
                    setApplicationData(updatedResponse as ApplicationStatus);
                }

                const nextStep = getNextValidStep(currentStep);
                dispatch(
                    setCurrentStep({
                        ID,
                        step: isNew ? nextStep + 1 : nextStep,
                    })
                );
            } else if (response && type === 'godown' && updatedData.id) {
                const godownDetails = (updatedData.verificationData as FertilizerRetailInspectionReport).godownInspectionDetails;
                if (!updatedData.id || !godownDetails) return;
                const result = await godownReports(updatedData.id, accessToken, godownDetails);
                if (result?.isSigned) {
                    handleOnSign();
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handlePreviousStep = () => {
        fetchApplicationData();
        const reportData = applicationData.verificationData as Partial<FertilizerRetailInspectionReport>;
        const prevStep = currentStep === 3 && !reportData?.godownInspectionDetails ? 2 : currentStep - 1;
        if (prevStep >= 1) {
            dispatch(setCurrentStep({ ID, step: prevStep }));
        }
    };

    const handleBack = () => {
        currentStep === 1 ? router.push('/inspection-reports') : handlePreviousStep();
    };

    const handleClose = () => {
        setIsModalOpen(false);
        router.push('/inspection-reports');
    };

    const handleOnSign = () => {
        setIsModalOpen(true);
    };

    return (
        <div className="max-w-full min-h-screen py-24 px-4 sm:px-6 lg:px-8">
            {currentStep === 1 && (
                <div className="flex items-center space-x-2 mb-4">
                    <ArrowLeft
                        className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
                        onClick={handleBack}
                    />
                    <Text className="text-sm sm:text-base font-semibold text-[#0B5F72]">Back</Text>
                </div>
            )}

            {currentStep === 1 && (
                <RetailInspectionFormStep1 onNext={(data) => handleNextStep(data, 'retail')} applicationData={applicationData} />
            )}
            {currentStep === 2 && (
                <RetailInspectionFormStep2
                    applicationData={applicationData}
                    onNext={(data) => handleNextStep(data, 'retail')}
                    onPrevious={handlePreviousStep}
                />
            )}
            {currentStep === 3 && (applicationData.verificationData as Partial<FertilizerRetailInspectionReport>)?.godownInspectionDetails && (
                <GodownInspection
                    applicationData={applicationData}
                    onNext={(data) => handleNextStep(data as Partial<FertilizerRetailInspectionReport>, 'godown')}
                    onPrevious={handleBack}
                    inspectionData={applicationData.verificationData as FertilizerRetailInspectionReport}
                />
            )}

            {/* <StaffConfirmOptModal
                isOpen={isModalOpen}
                onClose={handleClose}
                mobileNumber={session?.user.phoneNumber}
                applicationId={ID}
                accessToken={accessToken}
                filePath="inspection-reports"
                stopRoute={true}
                onSafeClose={() => setIsModalOpen(false)}
            /> */}
            <StaffSubmissionModal
                isOpen={isModalOpen}
                onClose={handleClose}
                applicationId={ID}
                stopRoute={true}
            />
        </div>
    );
}
