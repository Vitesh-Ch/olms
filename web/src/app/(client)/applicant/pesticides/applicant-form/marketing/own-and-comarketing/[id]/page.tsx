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
import { PesticideCoMarketingApplication } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import {
    findPesticideCoMarketingApplicationById,
    updatePesticideCoMarketingApplication,
} from '@/actions/pesticides/state/marketing/co-marketing/pesticideCoMarketingApplication';
import { PesticidesComarketingStepTwo } from '../PesticidesComarketingStepTwo';
import { PesticidesComarketingStepFour } from '../PesticidesComarketingStepFour';
import { FinalPesticidesCoMarketingPreview } from '../PesticidesCoMarketingFinalFormPreview';
import { PesticidesMarketingStepThree } from '../../pesticides-marketing-step-forms/PesticidesMarketingStepThree';
import { PesticidesMarketingStepFive } from '../../pesticides-marketing-step-forms/PesticidesMarketingStepFive';
import { PesticidesMarketingStepSix } from '../../pesticides-marketing-step-forms/PesticidesMarketingStepSix';
import { PesticidesMarketingStepSeven } from '../../pesticides-marketing-step-forms/PescticidesMarketingStepSeven';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from "@/components/ui/button";

const steps = [
    PesticidesStepOne,
    PesticidesComarketingStepTwo,
    PesticidesMarketingStepThree,
    PesticidesComarketingStepFour,
    PesticidesMarketingStepFive,
    PesticidesMarketingStepSix,
    PesticidesMarketingStepSeven,
];

export default function ApplicationOfOwnAndComarketing() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<PesticideCoMarketingApplication>(
        {} as PesticideCoMarketingApplication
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

    const handleRemarks = (applicationData: PesticideCoMarketingApplication) => {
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
            const response = await findPesticideCoMarketingApplicationById(id, accessToken);
            setApplicationData(response);
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [currentStep]);

    const handleNextStep = async (newData: Partial<PesticideCoMarketingFormData>) => {
        if (!applicationData.id) return;
        const updatedFormData: PesticideCoMarketingApplication = {
            ...applicationData,
            formData: {
                ...applicationData.formData,
                applicantDetails: {
                    ...applicationData.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                applicantAddress: newData.applicantAddress ?? applicationData.formData?.applicantAddress,
                mainManufactureUnitDetails: {
                    ...applicationData.formData?.mainManufactureUnitDetails,
                    ...newData.mainManufactureUnitDetails,
                },
                ownManufactureUnitDetails:
                    newData.ownManufactureUnitDetails ?? applicationData.formData?.ownManufactureUnitDetails ?? [],
                otherManufactureUnitDetails:
                    newData.otherManufactureUnitDetails ?? applicationData.formData?.otherManufactureUnitDetails ?? [],
                coMarketingManufactureUnitDetails:
                    newData.coMarketingManufactureUnitDetails ??
                    applicationData.formData?.coMarketingManufactureUnitDetails ??
                    [],
                applicantQualification: {
                    ...applicationData.formData?.applicantQualification,
                    ...newData.applicantQualification,
                },
                chemistQualification: newData.chemistQualification ?? applicationData.formData?.chemistQualification ?? [],
                distributors: newData.distributors ?? applicationData.formData?.distributors ?? [],
                responsibleQualityPerson:
                    newData.responsibleQualityPerson ?? applicationData.formData?.responsibleQualityPerson ?? [],

                responsibleDayToDayPerson:
                    newData.responsibleDayToDayPerson ?? applicationData.formData?.responsibleDayToDayPerson ?? [],

                responsibleAuthorizedPerson:
                    newData.responsibleAuthorizedPerson ?? applicationData.formData?.responsibleAuthorizedPerson ?? [],

                saleAddress: newData.saleAddress ?? applicationData.formData?.saleAddress ?? [],
                coMarketingApRequiredDocs: {
                    ...applicationData.formData?.coMarketingApRequiredDocs,
                    ...newData.coMarketingApRequiredDocs,
                },
            },
        };

        try {
            showLoading();
            const response = await updatePesticideCoMarketingApplication(ID, updatedFormData, accessToken);
            setApplicationData(response);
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
                        {[1, 2, 3, 4, 5, 6, 7].map((step) => (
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
                            Pesticide Marketing (Own and Co-Marketing) Licence Application Form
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
                        selectedType="own-and-co-marketing"
                        applicationData={applicationData}
                        subCategory={''}
                    />
                )}
                {currentStep === 2 && (
                    <PesticidesComarketingStepTwo
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="own-and-co-marketing"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 3 && (
                    <PesticidesMarketingStepThree
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="own-and-co-marketing"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 4 && (
                    <PesticidesComarketingStepFour
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="own-and-co-marketing"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 5 && (
                    <PesticidesMarketingStepFive
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="own-and-co-marketing"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 6 && (
                    <PesticidesMarketingStepSix
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="own-and-co-marketing"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 7 && (
                    <PesticidesMarketingStepSeven
                        onNext={handleNextStep}
                        onPrevious={handlePreviousStep}
                        selectedType="own-and-co-marketing"
                        applicationData={applicationData}
                    />
                )}
                {currentStep === 8 && <FinalPesticidesCoMarketingPreview onSign={handleOnSign} onPrevious={handleEdit} />}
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
