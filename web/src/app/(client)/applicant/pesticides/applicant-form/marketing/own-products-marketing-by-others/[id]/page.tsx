'use client';

import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { PesticidesStepOne } from '../../../pesticides-step-forms/PesticidesStepOne';
import { Check } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { PesticideMarketingByOthersApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import {
    findPesticideMarketingByOthersApplicationById,
    updatePesticideMarketingByOthersApplication,
} from '@/actions/pesticides/state/marketing/own-products-marketing-by-others/pesticideMarketingByOthersApplication';
import { PesticidesMarketingByOthersStepFour } from '../PesticidesMarketingByOthersStepFour';
import { FinalPesticidesMarketingByOthersPreview } from '../PesticidesMarketingbyOthersFinalPreview';
import { PesticidesMarketingStepThree } from '../../pesticides-marketing-step-forms/PesticidesMarketingStepThree';
import { PesticidesMarketingByOthersStepTwo } from '../PesticidesMarketingByOthersStepTwo';
import { PesticidesMarketingStepSeven } from '../../pesticides-marketing-step-forms/PescticidesMarketingStepSeven';
import { PesticidesMarketersStepFive } from '../PesticidesMarketersStepFive';
import { PesticidesMarketingStepFive } from '../../pesticides-marketing-step-forms/PesticidesMarketingStepFive';
import { PesticidesMarketingStepSix } from '../../pesticides-marketing-step-forms/PesticidesMarketingStepSix';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from "@/components/ui/button";

const steps = [
    PesticidesStepOne,
    PesticidesMarketingByOthersStepTwo,
    PesticidesMarketingStepThree,
    PesticidesMarketingByOthersStepFour,
    PesticidesMarketersStepFive,
    PesticidesMarketingStepFive,
    PesticidesMarketingStepSix,
    PesticidesMarketingStepSeven,
];

export default function ApplicationOfOwnProductsMarketingOthers() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<PesticideMarketingByOthersApplication>(
        {} as PesticideMarketingByOthersApplication
    );
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRemark, setSelectedRemark] = useState<{ remarks: string; status: string; } | null>(null);
    const [isRemarksOpen, setIsRemarksOpen] = useState(false);

    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [currentStep]);

    const handleRemarks = (applicationData: PesticideMarketingByOthersApplication) => {
        if (!(applicationData.status === "REJECTED" || applicationData.status === "RETURNED")) {
            return;
        }
        const formData = JSON.parse(JSON.stringify(applicationData?.formData));
        const status = JSON.parse(JSON.stringify(applicationData?.status));
        const remarks = formData.remarks;
        setSelectedRemark({ remarks: remarks, status: status });
        setIsRemarksOpen(true);
    }

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await findPesticideMarketingByOthersApplicationById(id, accessToken);
            setApplicationData(response);
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<PesticideMarketingByOthersFormData>) => {
        if (!applicationData.id) return;
        const updatedFormData: PesticideMarketingByOthersApplication = {
            ...applicationData,
            formData: {
                ...applicationData.formData,
                applicantDetails: {
                    ...applicationData.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                applicantAddress: newData.applicantAddress ?? applicationData.formData?.applicantAddress,

                applicantQualification: {
                    ...applicationData.formData?.applicantQualification,
                    ...newData.applicantQualification,
                },
                chemistQualification: newData.chemistQualification ?? applicationData.formData?.chemistQualification ?? [],
                responsibleQualityPerson:
                    newData.responsibleQualityPerson ?? applicationData.formData?.responsibleQualityPerson ?? [],

                responsibleDayToDayPerson:
                    newData.responsibleDayToDayPerson ?? applicationData.formData?.responsibleDayToDayPerson ?? [],

                responsibleAuthorizedPerson:
                    newData.responsibleAuthorizedPerson ?? applicationData.formData?.responsibleAuthorizedPerson ?? [],

                mainManufacturingUnitWithinAp: {
                    ...applicationData.formData.mainManufacturingUnitWithinAp,
                    ...newData.mainManufacturingUnitWithinAp,
                },
                manufacturingUnitWithinAp:
                    newData.manufacturingUnitWithinAp ?? applicationData.formData?.manufacturingUnitWithinAp ?? [],
                manufacturingUnitsOtherThanAp:
                    newData.manufacturingUnitsOtherThanAp ?? applicationData.formData?.manufacturingUnitsOtherThanAp ?? [],
                coMarketingbyOthersManufacturingUnit:
                    newData.coMarketingbyOthersManufacturingUnit ??
                    applicationData.formData?.coMarketingbyOthersManufacturingUnit ??
                    [],
                distributors: newData.distributors ?? applicationData.formData?.distributors ?? [],
                saleAddress: newData.saleAddress ?? applicationData.formData?.saleAddress ?? [],
                marketingByOthersRequiredDocs: {
                    ...applicationData.formData?.marketingByOthersRequiredDocs,
                    ...newData.marketingByOthersRequiredDocs,
                },
            },
        };

        try {
            showLoading();
            const response = await updatePesticideMarketingByOthersApplication(ID, updatedFormData, accessToken);
            setApplicationData(updatedFormData);
            dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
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

    const handleOnSign = () => {
        setIsModalOpen(true);
    };

    const handleEdit = () => {
        if (id) {
            fetchApplicationData(ID, accessToken);
            dispatch(setCurrentStep({ ID, step: 1 }));
        }
    };

    return (
        <div className="container my-10">
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full drop-shadow-md">
                <div className="container flex flex-col">
                    {/* Progress steps */}
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    {/* Progress bar */}
                    <Progress value={Math.min((currentStep / steps.length) * 100, 100)} className="mt-5" />

                    {/* Title and Remarks button in same row */}
                    <div className="mt-4 flex items-center justify-between">
                        <Text className="text-sm font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                            Pesticide Marketing Permission Licence Application Form

                        </Text>

                        {(applicationData.status === FormStatus.RETURNED || applicationData.status === FormStatus.REJECTED) && (
                            <Button
                                type="button"
                                onClick={() => handleRemarks(applicationData)}
                                className="px-1 bg-green-600 text-white rounded hover:bg-blue-700 text-md font-semibold h-6"
                                style={{
                                    background: "linear-gradient(207deg, red 0%, red 100%)",
                                }}
                            >
                                <span className="flex-grow text-center text-sm">Remarks</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Remarks Modal */}
                {isRemarksOpen && (
                    <OlmsRemarksModal
                        isOpen={isRemarksOpen}
                        onClose={() => setIsRemarksOpen(false)}
                        remarks={selectedRemark}
                    />
                )}
            </div>

            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && (
                    <PesticidesStepOne
                        onNext={handleNextStep}
                        selectedType="marketingByOthers"
                        applicationData={applicationData}
                        subCategory={''}
                    />
                )}
                {currentStep === 2 && (
                    <PesticidesMarketingByOthersStepTwo
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="marketingByOthers"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 3 && (
                    <PesticidesMarketingStepThree
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="marketingByOthers"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 4 && (
                    <PesticidesMarketingByOthersStepFour
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="marketingByOthers"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 5 && (
                    <PesticidesMarketersStepFive
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="marketingByOthers"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 6 && (
                    <PesticidesMarketingStepFive
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="marketingByOthers"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 7 && (
                    <PesticidesMarketingStepSix
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="marketingByOthers"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 8 && (
                    <PesticidesMarketingStepSeven
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="marketingByOthers"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 9 && <FinalPesticidesMarketingByOthersPreview onPrevious={handleEdit} onSign={handleOnSign} />}
            </div>
            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={applicationData.id}
                accessToken={accessToken}
                isPesticides={true}
            />
        </div>
    );
}
