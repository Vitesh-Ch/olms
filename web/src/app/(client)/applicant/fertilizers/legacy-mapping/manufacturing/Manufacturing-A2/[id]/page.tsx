'use client';

import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Check } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';

import {
    getLegacyFertilizerById,
    updateLegacyFertilizerApplicant,
} from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import A2LicenseStepOne from '../../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicesneStepOne';
import { A2LicenseStepTwo } from '../../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicesneStepTwo';
import { A2LicenseStepFour } from '../../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicenseStepFour';
import { A2LicenseStepFive } from '../../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicenseStepFive';
import { CheckListForA2 } from '../CheckListForA2';
import LicenseSubmissionConfirmation from '@/components/shared/models/licenseSucessModel';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import A2LicenseLegacyStepThree from '../steps/A2LicenseLegacyStepThree';

export default function ApplicationForA2LegacyMapping() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { id } = useParams();
    const ID = id as string;

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    const dispatch = useDispatch();
    const [applicationData, setApplicationData] = useState<LegacyFertilizerDetails>({} as LegacyFertilizerDetails);

    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await getLegacyFertilizerById(id, accessToken);
            const applicantPremises = (response.formData as FertilizersManufacturingA2LicenseFormData)
                ?.fertilizersQualificationPremisesInfo?.applicantPremises;

            const existingSaleAddress = (applicationData.formData as FertilizersManufacturingA2LicenseFormData)
                ?.addressOfManufacturingUnit;
            const updatedResponse = {
                ...response,
                formData: {
                    ...response.formData,
                    businessDetails: {
                        ...(applicationData.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails,
                        nameOfConcern: (response.formData as FertilizersManufacturingA2LicenseFormData)?.firmDetails?.firmName || '',
                    },
                    addressOfManufacturingUnit: existingSaleAddress ?? applicantPremises,
                },
            };
            setApplicationData(updatedResponse);
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        if (!applicationData.id) return;
        const mergedDocs = {
            ...(applicationData.formData as FertilizersManufacturingA2LicenseFormData)?.requiredDocsForA2License,
            ...newData.requiredDocsForA2License,
        };

        const isFormFCompleted = mergedDocs.existingFormA2 && mergedDocs.existingFormA2.length > 0;
        const updatedFormData: LegacyFertilizerDetails = {
            ...applicationData,
            status: isFormFCompleted && currentStep === 6 ? LegacyStatus.COMPLETED : LegacyStatus.PENDING,

            formData: {
                ...applicationData.formData,
                applicantDetails: {
                    ...applicationData?.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                applicantAddress: {
                    ...(applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.applicantAddress,
                    ...newData.applicantAddress,
                },
                firmDetails: {
                    ...(applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.firmDetails,
                    ...newData.firmDetails,
                },
                businessDetails: {
                    ...(applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails,
                    ...newData.businessDetails,
                },
                productDetails:
                    newData.productDetails ??
                    (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.productDetails ??
                    [],
                fertilizersType:
                    newData.fertilizersType ??
                    (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.fertilizersType ??
                    [],
                formODetails:
                    newData.formODetails ??
                    (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formODetails ??
                    [],
                formFDetails:
                    newData.formFDetails ??
                    (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formFDetails ??
                    [],
                importedProducts: newData.importedProducts ?? (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.importedProducts ?? [],
                formA2Details:
                    newData.formA2Details ??
                    (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formA2Details ??
                    [],
                addressOfManufacturingUnit: {
                    ...(applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.addressOfManufacturingUnit,
                    ...newData.addressOfManufacturingUnit,
                },
                storageAddress: newData.storageAddress ?? applicationData?.formData?.storageAddress ?? [],
                responsiblePerson: newData.responsiblePerson ?? applicationData?.formData?.responsiblePerson ?? [],
                chemistDetails:
                    newData.chemistDetails ??
                    (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.chemistDetails ??
                    [],
                challanDetails: {
                    ...(applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.challanDetails,
                    ...newData.challanDetails,
                },
                requiredDocsForA2License: {
                    ...(applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.requiredDocsForA2License,
                    ...newData.requiredDocsForA2License,
                },
                a2LicenseSubCategories:
                    newData.a2LicenseSubCategories ??
                    (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.a2LicenseSubCategories ??
                    [],
            } as FertilizersManufacturingA2LicenseFormData,
        };

        try {
            showLoading();
            if (session?.user.id) {
                const response = await updateLegacyFertilizerApplicant(ID, session?.user.id, updatedFormData, accessToken);
                console.log('StepTree', response);
                setApplicationData(response);
                if (isFormFCompleted) {
                    handleOnSign();
                } else {
                    dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
                }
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

    return (
        <div className="container my-10">
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full flex items-center justify-between p-4 drop-shadow-md">
                <div className="container">
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28 ">
                        {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / 7) * 100, 100)} className="mt-5" />
                    <Text className="text-sm mt-4 text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                        Manufacturing A2 License Application Form
                    </Text>
                </div>
            </div>

            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && (
                    <A2LicenseStepOne onNext={handleNextStep} applicationData={applicationData} selectedType={'LegacyMapping'} />
                )}
                {currentStep === 2 && (
                    <A2LicenseStepTwo
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        selectedType={'LegacyMapping'}
                    />
                )}
                {currentStep === 3 && (
                    <A2LicenseLegacyStepThree
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 4 && (
                    <A2LicenseStepFour
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        applicationId={applicationData.id}
                        accessToken={accessToken}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 5 && (
                    <A2LicenseStepFive
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        applicationId={applicationData.id}
                        accessToken={accessToken}
                        isLegacy={true}
                    />
                )}
                {currentStep === 6 && (
                    <CheckListForA2 onNext={handleNextStep} applicationData={applicationData} onPrevious={handlePreviousStep} />
                )}
            </div>
            <LicenseSubmissionConfirmation
                isOpen={isModalOpen}
                selectedType={''}
                onClose={() => setIsModalOpen(false)}
                applicationId={applicationData?.formData?.applicantDetails?.id ?? ''}
                isFertilizerLegacyMapping={true}
            />
        </div>
    );
}
