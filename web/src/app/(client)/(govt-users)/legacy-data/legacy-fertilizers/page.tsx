'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { Department } from '@/sharedutilities/enum/department';
import { FertilizerFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import {
    createLegacyFertilizer,
    getLegacyFertilizerById,
    updateLegacyFertilizer,
} from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { FirmDetails } from '@/sharedinterfaces/additionalInterfaces/firmDetails.interface';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { LegacyFertilizersForm } from './legacy-form/LegacyFertilizerForm';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { LegacyFertilizerType } from '../legacy-interfaces';
import LegacySuccessModal from '../LegacySuccessModal';

export default function LegacySeedsDistrictApplication() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const privileges = session?.user.privileges ?? [];
    const handleApiError = useApiErrorHandler();
    const searchParams = useSearchParams();
    const id = searchParams.get('id') ?? '';
    const oldLicenseNumber = searchParams.get('oldLicenseNumber') ?? '';

    const [applicationData, setApplicationData] = useState<LegacyFertilizerDetails>({} as LegacyFertilizerDetails);
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (id) {
            fetchApplicationData(id);
        }
    }, [id]);

    async function fetchApplicationData(id: string) {
        try {
            showLoading();
            const response = await getLegacyFertilizerById(id, accessToken);
            setApplicationData(response);
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }
    const router = useRouter();

    const handleSubmit = async (newData: LegacyFertilizerType) => {
        const updatedFormData: Partial<LegacyFertilizerDetails> = {
            category: newData.licenseCategory,
            department: Department.FERTILIZERS,
            subCategory: newData.licenseType,
            status: LegacyStatus.PENDING,
            oldLicenseNumber: newData.oldLicenseNumber ?? applicationData.oldLicenseNumber ?? undefined,
            dateOfLicenseIssue: newData.dateOfLicenseIssue ?? applicationData.dateOfLicenseIssue ?? undefined,
            dateOfValidity: newData.dateOfValidity ?? applicationData.dateOfValidity ?? undefined,
            documentUpload: newData.documentUpload ?? applicationData.documentUpload ?? ({} as Document),
            formData: {
                firmDetails: {
                    firmName: newData.firmName ?? applicationData.formData?.firmDetails?.firmName ?? '',
                } as FirmDetails,
                fertilizersQualificationPremisesInfo: {
                    applicantPremises:
                        newData.applicantPremises ??
                        applicationData.formData?.fertilizersQualificationPremisesInfo?.applicantPremises,
                },
            } as FertilizerFormDataType,
        };

        try {
            showLoading();
            let response;
            if (!applicationData.id) {
                response = await createLegacyFertilizer(updatedFormData as LegacyFertilizerDetails, accessToken);
            } else {
                response = await updateLegacyFertilizer(
                    applicationData.id,
                    updatedFormData as LegacyFertilizerDetails,
                    accessToken
                );
            }

            setApplicationData(response);
            setIsModalOpen(true);
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleContinue = () => {
        router.push(`/legacy-data`);
    };

    return (
        <div className="mt-24">
            <div className="mt-20 over-flow-auto">
                <LegacyFertilizersForm
                    onNext={handleSubmit}
                    applicationData={applicationData}
                    oldLicenseNumber={oldLicenseNumber}
                />
            </div>
            <LegacySuccessModal
                isOpen={isModalOpen}
                onContinue={handleContinue}
                onClose={handleContinue}
                licenseNumber={applicationData?.licenseNumber}
                text="New License Number"
                dialogMessage="Licence Updated successfully"
            />
        </div>
    );
}
