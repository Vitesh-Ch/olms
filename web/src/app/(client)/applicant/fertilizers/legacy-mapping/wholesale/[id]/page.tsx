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

import { FertilizersWholesaleFormData, WholeSaleLicenseType } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import {
    getLegacyFertilizerById,
    updateLegacyFertilizerApplicant,
} from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { RetailWholesaleStepTwo } from '../../../applicant-form/step-forms/retail-wholesale-forms/RetailWholesaleStepTwo';
import A2LicenseStepOne from '../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicesneStepOne';
import RetailWholesaleStepThree from '../../../applicant-form/step-forms/retail-wholesale-forms/ReatilWholesaleStepThree';
import { RetailWholesaleStepFour } from '../../../applicant-form/step-forms/retail-wholesale-forms/RetailWholesaleStepFour';
import { A2LicenseStepSeven } from '../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicenseStepSeven';
import { RetailWholesaleStepSeven } from '../../../applicant-form/step-forms/retail-wholesale-forms/RetailWholesaleStepSeven';
import { A2LicenseFinalPreview } from '../../../applicant-form/manufacturing/A2-License/A2StepForms/A2LicenseFinalPreview';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizersFormDataTypeForRetailAndWholesale } from '@/sharedinterfaces/seeds/seedsTypes';
import { WholesaleCheckList } from '../WholesaleCheckList';
import LicenseSubmissionConfirmation from '@/components/shared/models/licenseSucessModel';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';

const steps = [
    A2LicenseStepOne,
    RetailWholesaleStepTwo,
    RetailWholesaleStepThree,
    RetailWholesaleStepFour,
    A2LicenseStepSeven,
    RetailWholesaleStepSeven,
    A2LicenseFinalPreview,
];

export default function ApplicationForWholeSaleMapping() {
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

    function getWholesaleType(subCategory?: string) {
        if (!subCategory) {
            return undefined;
        }
        if (subCategory === 'WHOLESALE_STATE') {
            return WholeSaleLicenseType.WHOLESALE_STATE;
        } else if (subCategory === 'WHOLESALE_DISTRICT') {
            return WholeSaleLicenseType.WHOLESALE_DISTRICT;
        } else if (subCategory === 'WHOLESALE_DIVISIONAL') {
            return WholeSaleLicenseType.WHOLESALE_DIVISIONAL;
        } else {
            return undefined;
        }
    }

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await getLegacyFertilizerById(id, accessToken);
            const applicantPremises = (response.formData as FertilizersWholesaleFormData)?.fertilizersQualificationPremisesInfo
                ?.applicantPremises;

            const existingSaleAddress = (response.formData as FertilizersWholesaleFormData)?.saleAddress;
            const updatedResponse = {
                ...response,
                formData: {
                    ...response.formData,
                    wholesaleLicenseType: (response.formData as FertilizersWholesaleFormData).wholesaleLicenseType ? (response.formData as FertilizersWholesaleFormData).wholesaleLicenseType : getWholesaleType((response as unknown as FertilizersWholesaleApplication).subCategory),
                    businessDetails: {
                        ...(applicationData.formData as FertilizersWholesaleFormData)?.businessDetails,
                        nameOfConcern: response.formData?.firmDetails?.firmName || '',
                    },
                    saleAddress:
                        existingSaleAddress && Object.keys(existingSaleAddress).length > 0
                            ? existingSaleAddress
                            : applicantPremises || {} as Address,
                },
            };
            console.log('updatedResponse', updatedResponse);
            setApplicationData(updatedResponse);
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNextStep = async (newData: Partial<FertilizersWholesaleFormData>) => {
        if (!applicationData.id) return;
        const mergedDocs = {
            ...(applicationData.formData as FertilizersWholesaleFormData)?.requiredDocsForWholesale,
            ...newData.requiredDocsForWholesale,
        };

        const isFormFCompleted = mergedDocs.existingFormA2 && mergedDocs.existingFormA2.length > 0;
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
                wholesaleLicenseType:
                    newData.wholesaleLicenseType ??
                    (applicationData.formData as FertilizersWholesaleFormData)?.wholesaleLicenseType,
                businessDetails: {
                    ...(applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.businessDetails,
                    ...newData.businessDetails,
                },
                saleAddress: {
                    ...(applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress,
                    ...newData.saleAddress,
                },
                fertilizerType:
                    newData.fertilizerType ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType ??
                    [],
                storageAddress:
                    newData.storageAddress ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.storageAddress ??
                    [],
                formODetails:
                    newData.formODetails ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formODetails ??
                    [],
                formFDetails:
                    newData.formFDetails ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formFDetails ??
                    [],
                importedProducts:
                    newData.importedProducts ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.importedProducts,
                formA2Details:
                    newData.formA2Details ??
                    (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formA2Details ??
                    [],
                responsiblePerson: newData.responsiblePerson ?? applicationData.formData?.responsiblePerson ?? [],

                requiredDocsForWholesale: {
                    ...(applicationData.formData as FertilizersWholesaleFormData)?.requiredDocsForWholesale,
                    ...newData.requiredDocsForWholesale,
                },
                pdf: newData.pdf ?? (applicationData.formData as FertilizersWholesaleFormData)?.pdf,
                snapShot:
                    newData.snapShot ?? (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.snapShot,
                licenseDoc:
                    newData.licenseDoc ?? (applicationData.formData as FertilizersFormDataTypeForRetailAndWholesale)?.licenseDoc,
            },
        };

        try {
            showLoading();
            if (session?.user.id) {
                console.log('This is NextStep Button Click', updatedFormData);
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

    const handleOnSign = () => {
        setIsModalOpen(true);
    };

    return (
        <div className="container my-10">
            <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full flex items-center justify-between p-4 drop-shadow-md">
                <div className="container">
                    <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-24 xl:gap-x-36 ">
                        {[1, 2, 3, 4, 5].map((step) => (
                            <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                                {currentStep > step ? <Check size={20} /> : step}
                            </p>
                        ))}
                    </div>

                    <Progress value={Math.min((currentStep / 5) * 100, 100)} className="mt-5" />
                    <Text className="text-sm mt-4 text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
                        Wholesale Marketing licence application form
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
                        selectedType={'wholesale'}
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
                        isFromLegacy={true}
                    />
                )}

                {currentStep === 5 && (
                    <WholesaleCheckList
                        onNext={handleNextStep}
                        applicationData={applicationData}
                        onPrevious={handlePreviousStep}
                    />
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
