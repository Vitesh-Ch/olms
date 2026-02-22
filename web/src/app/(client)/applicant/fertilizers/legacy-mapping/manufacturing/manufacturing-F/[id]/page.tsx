'use client';

import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Check } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useLoading } from '@/hooks/use-loading';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import {
    FertilizersManufacturingFLicenseFormData,
    RequiredDocsForFLicense,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';

import { FirmDetails } from '@/sharedinterfaces/additionalInterfaces/firmDetails.interface';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import {
    getLegacyFertilizerById,
    updateLegacyFertilizerApplicant,
} from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { FertilizerStepTwo } from '../../../../applicant-form/step-forms/FertlizerStepTwo';
import { FertilizerStepThree } from '../../../../applicant-form/step-forms/FertilizerStepThree';
import { FertilizerStepFour } from '../../../../applicant-form/step-forms/FertilizerStepFour';
import { FertilizerStepFive } from '../../../../applicant-form/step-forms/FertilizerStepFive';
import { CheckListForF } from '../CheckListForF';
import FertilizerStepOne from '../../../../applicant-form/step-forms/FertilizerStepOne';
import LicenseSubmissionConfirmation from '@/components/shared/models/licenseSucessModel';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';

const steps = [FertilizerStepOne, FertilizerStepThree, FertilizerStepFour, FertilizerStepFive, CheckListForF];

export default function ApplicationForFLegacyMapping() {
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
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false); // New state for payment status

    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await getLegacyFertilizerById(id, accessToken);
            console.log('FertlizerResponse', response);
            setApplicationData(response);
            setIsPaymentSuccessful(response?.formData?.challanDetails?.paymentStatus === 'Success');
            return response;
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<FertilizersManufacturingFLicenseFormData>) => {
        if (!applicationData.id) return;

        const mergedDocs = {
            ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.requiredDocsForFLicense,
            ...newData.requiredDocsForFLicense,
        };

        const isFormFCompleted = mergedDocs.copyOfExixtingFormF && mergedDocs.copyOfExixtingFormF.length > 0;

        const updatedFormData: LegacyFertilizerDetails = {
            ...applicationData,
            status: isFormFCompleted && currentStep === 5 ? LegacyStatus.COMPLETED : LegacyStatus.PENDING,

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
                    firmName:
                        newData?.firmDetails?.firmName ??
                        (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.firmDetails?.firmName ??
                        '',
                } as FirmDetails,

                fertilizersQualificationPremisesInfo: {
                    ...newData.fertilizersQualificationPremisesInfo,
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)
                        ?.fertilizersQualificationPremisesInfo,
                },

                premisesAddress: {
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.premisesAddress,
                    ...newData.premisesAddress,
                },

                manufacturingUnitName:
                    newData.manufacturingUnitName ??
                    (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.manufacturingUnitName ??
                    '',

                fLicenseSubCategories:
                    newData.fLicenseSubCategories ??
                    (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.fLicenseSubCategories ??
                    '',

                storageAddress: newData.storageAddress ?? applicationData.formData?.storageAddress ?? [],

                isNewComer:
                    newData.isNewComer ??
                    (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.isNewComer ??
                    false,

                order1985:
                    newData.order1985 ??
                    (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.order1985 ??
                    false,

                productWithInAPStore:
                    newData.productWithInAPStore ??
                    (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.productWithInAPStore ??
                    [],

                productWithOtherThanAP:
                    newData.productWithOtherThanAP ??
                    (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.productWithOtherThanAP ??
                    [],

                responsiblePerson:
                    newData.responsiblePerson ??
                    (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.responsiblePerson ??
                    [],

                chemistDetails:
                    newData.chemistDetails ??
                    (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.chemistDetails ??
                    [],

                registrationAuthority: {
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.registrationAuthority,
                    ...newData.registrationAuthority,
                },

                businessExperience: {
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.businessExperience,
                    ...newData.businessExperience,
                },

                fertilizersQuantity: {
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.fertilizersQuantity,
                    ...newData.fertilizersQuantity,
                },

                fertilizerPreparationDetails: {
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.fertilizerPreparationDetails,
                    ...newData.fertilizerPreparationDetails,
                },

                fertilizerYearlyUsages: {
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.fertilizerYearlyUsages,
                    ...newData.fertilizerYearlyUsages,
                },

                fertilizersMixture: {
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.fertilizersMixture,
                    ...newData.fertilizersMixture,
                },

                certificateRenewalReason: {
                    ...(applicationData.formData as FertilizersManufacturingFLicenseFormData)?.certificateRenewalReason,
                    ...newData.certificateRenewalReason,
                },

                requiredDocsForFLicense: {
                    ...(newData.requiredDocsForFLicense ?? {}),
                    ...((applicationData.formData as FertilizersManufacturingFLicenseFormData)?.requiredDocsForFLicense ?? {}),
                } as RequiredDocsForFLicense,
            },
        };

        try {
            showLoading();
            if (session?.user.id) {
                const response = await updateLegacyFertilizerApplicant(ID, session?.user.id, updatedFormData, accessToken);
                setApplicationData(response);
                console.log('This is Response Button Click', response);
                if (isFormFCompleted && currentStep === 5) {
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
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-40 ">
                        {[1, 2, 3, 4, 5].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / steps.length) * 100, 100)} className="mt-5" />
                    <Text className="text-sm  mt-4 text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                        Manufacturing ‘F’ licence application form
                    </Text>
                </div>
            </div>

            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && (
                    <FertilizerStepOne onNext={handleNextStep} applicationData={applicationData} selectedType={'LegacyMapping'} />
                )}
                {/* {currentStep === 2 && (
                    <FertilizerStepTwo
                        onNext={handleNextStep}
                        fertilizersApplication={applicationData}
                        onPrevious={handlePreviousStep}
                    />
                )} */}
                {currentStep === 2 && (
                    <FertilizerStepThree
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        applicationId={applicationData.id}
                        accessToken={accessToken}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 3 && (
                    <FertilizerStepFour
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        applicationId={applicationData.id}
                        accessToken={accessToken}
                        onPrevious={handlePreviousStep}
                    />
                )}
                {currentStep === 4 && (
                    <FertilizerStepFive
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        isFertilizerMapping={true}
                    />
                )}

                {currentStep === 5 && (
                    <CheckListForF onNext={handleNextStep} applicationData={applicationData} onPrevious={handlePreviousStep} />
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
