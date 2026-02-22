'use client';

import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Check } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { ChallanStepForAll } from '@/components/shared/challan-step';
import {
    findFertilizersRetailApplicationById,
    updateFertilizersRetailApplication,
} from '@/actions/fertilizers/application/retail/fertilizersRetailApplication';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import {
    FertilizersRetailFormData,
    RetailLicenseType,
} from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerLicenseType } from '@/sharedutilities/enum/fertilizerLicense';
import { ImportedProducts } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { Type } from '@/sharedutilities/enum/type';
import A2LicenseStepOne from '../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicesneStepOne';
import { RetailWholesaleStepTwo } from '../../../applicant-form/step-forms/retail-wholesale-forms/RetailWholesaleStepTwo';
import RetailWholesaleStepThree from '../../../applicant-form/step-forms/retail-wholesale-forms/ReatilWholesaleStepThree';
import { RetailWholesaleStepFour } from '../../../applicant-form/step-forms/retail-wholesale-forms/RetailWholesaleStepFour';
import {
    getLegacyFertilizerById,
    updateLegacyFertilizerApplicant,
} from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizersFormDataTypeForRetailAndWholesale } from '@/sharedinterfaces/seeds/seedsTypes';
import { RetailCheckList } from '../RetailCheckList';
import LicenseSubmissionConfirmation from '@/components/shared/models/licenseSucessModel';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';

export default function ApplicationForRetailLegacyMapping() {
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

    function getRetailType(subCategory?: string) {
        if (!subCategory) {
            return undefined;
        }
        if (subCategory === 'PRIVATE_RETAIL') {
            return RetailLicenseType.PRIVATE_RETAIL;
        } else if (subCategory === 'CO_OPERATIVE_SOCIETY') {
            return RetailLicenseType.CO_OPERATIVE_SOCIETY;
        } else if (subCategory === 'FPO') {
            return RetailLicenseType.FARMER_PRODUCER_ORGANIZATIONS;
        } else if (subCategory === 'RSK') {
            return RetailLicenseType.RSK;
        } else {
            return undefined;
        }
    }

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await getLegacyFertilizerById(id, accessToken);
            console.log('response', response)
            const applicantPremises = (response.formData as FertilizersRetailFormData)?.fertilizersQualificationPremisesInfo
                ?.applicantPremises;

            const existingSaleAddress = (response.formData as FertilizersRetailFormData)?.saleAddress;
            const updatedResponse = {
                ...response,
                formData: {
                    ...response.formData,
                    retailLicenseType: (response.formData as FertilizersRetailFormData).retailLicenseType ? (response.formData as FertilizersRetailFormData).retailLicenseType : getRetailType((response as unknown as FertilizerRetailApplication).subCategory),
                    businessDetails: {
                        ...(applicationData.formData as FertilizersRetailFormData)?.businessDetails,
                        nameOfConcern: response.formData?.firmDetails?.firmName || '',
                    },
                    // toApplyFor: (applicationData.formData as FertilizersRetailFormData)?.toApplyFor ?? false,
                    saleAddress:
                        existingSaleAddress ?? applicantPremises,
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

    const handleNextStep = async (newData: Partial<FertilizersRetailFormData>) => {
        if (!applicationData.id) return;

        const mergedDocs = {
            ...(applicationData.formData as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs,
            ...newData.fertilizersRetailRequiredDocs,
        };

        const isFormFCompleted = mergedDocs.existingFormA2 && mergedDocs.existingFormA2.length > 0;

        const updatedFormData: LegacyFertilizerDetails = {
            ...applicationData,

            status: isFormFCompleted && currentStep === 5 ? LegacyStatus.COMPLETED : applicationData.status,

            formData: {
                ...applicationData.formData,
                retailLicenseType:
                    newData.retailLicenseType ?? (applicationData.formData as FertilizersRetailFormData)?.retailLicenseType,

                applicantDetails: {
                    ...applicationData.formData?.applicantDetails,
                    ...newData.applicantDetails,
                },
                applicantAddress: {
                    ...applicationData.formData?.applicantAddress,
                    ...newData.applicantAddress,
                },
                toApplyFor:
                    newData.toApplyFor ?? (applicationData.formData as FertilizersRetailFormData)?.toApplyFor ?? undefined,
                businessDetails: {
                    ...(applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.businessDetails,
                    ...newData.businessDetails,
                },

                saleAddress: {
                    ...(applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress,
                    ...newData.saleAddress,
                },
                storageAddress: newData.storageAddress ?? applicationData.formData?.storageAddress ?? [],
                fertilizerType:
                    newData.fertilizerType ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType ??
                    [],
                formODetails:
                    newData.formODetails ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formODetails ??
                    [],
                formFDetails:
                    newData.formFDetails ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formFDetails ??
                    [],
                    importedProducts: newData.importedProducts ?? (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.importedProducts ?? [],
                formA2Details:
                    newData.formA2Details ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formA2Details ??
                    [],
                responsiblePerson: newData.responsiblePerson ?? applicationData.formData?.responsiblePerson ?? [],

                fertilizersRetailRequiredDocs: {
                    ...(applicationData.formData as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs,
                    ...newData.fertilizersRetailRequiredDocs,
                },
            },
        };

        try {
            showLoading();
            if (session?.user.id) {
                const response = await updateLegacyFertilizerApplicant(ID, session?.user.id, updatedFormData, accessToken);
                setApplicationData(response);
                if (isFormFCompleted) {
                    handleOnSign();
                }
            }
            dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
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
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full flex items-center justify-between p-4 drop-shadow-md">
                <div className="container">
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28 ">
                        {[1, 2, 3, 4, 5, 6].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / 6) * 100, 100)} className="mt-5" />
                    <Text className="text-sm mt-4 text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                        Retail Marketing License Application Form
                    </Text>
                </div>
            </div>

            <div className="mt-40 over-flow-auto">
                {currentStep === 1 && (
                    <A2LicenseStepOne
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        selectedType={'LegacyMappingWR'}
                    />
                )}
                {currentStep === 2 && (
                    <RetailWholesaleStepTwo
                        selectedType={'retail'}
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        isFromLegacy={true}
                    />
                )}
                {currentStep === 3 && (
                    <RetailWholesaleStepThree
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        isLegacy={true}
                    />
                )}
                {currentStep === 4 && (
                    <RetailWholesaleStepFour
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                        accessToken={accessToken}
                        isFromLegacy={true}
                    />
                )}

                {currentStep === 5 && (
                    <RetailCheckList onNext={handleNextStep} applicationData={applicationData} onPrevious={handlePreviousStep} />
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
