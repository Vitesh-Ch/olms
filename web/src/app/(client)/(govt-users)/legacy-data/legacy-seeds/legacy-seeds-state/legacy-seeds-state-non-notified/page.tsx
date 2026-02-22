'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { LegacyForm } from '../../legacy-forms/LegacyForm';
import { LegacySeedsDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { createLegacySeed, getLegacySeedById, updateLegacySeed } from '@/actions/legacy/seeds/seedsLegacyApplication';
import { Level } from '@/sharedutilities/enum/level';
import { Category } from '@/sharedutilities/enum/category';
import { Department } from '@/sharedutilities/enum/department';
import { SubCategory } from '@/sharedutilities/enum/type';
import { SeedsFormDataType, SeedsStateFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { LegacySeedsType } from '../../../legacy-interfaces';
import LegacySuccessModal from '../../../LegacySuccessModal';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { useShowErrorToast } from "@/components/shared/toasts";

const seedsPrivilegesForUpdate = [Privilege.SEEDS_LEGACY_UPDATE];

export default function LegacySeedsStateNonNotifiedApplication() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const privileges = session?.user.privileges ?? [];
    const hasUpdatePrivilege = privileges.some((privilege) => seedsPrivilegesForUpdate.includes(privilege));
    const handleApiError = useApiErrorHandler();
    const router = useRouter();
    const searchParams = useSearchParams();
    const encodedId = searchParams.get('id') ?? '';
    // const id = searchParams.get("id") ?? "";
    // const id = getDecryptedId(encodedId); // Decode the ID
    const [applicationData, setApplicationData] = useState<LegacySeedsDetails>({} as LegacySeedsDetails);
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDisabled, setIsViewMode] = useState(false);
    const trashIcon = searchParams.get('icon');
    const isUpdate = searchParams.get('isUpdate');

    const [id, setId] = useState<string>('');
    const { showErrorToast } = useShowErrorToast();

    useEffect(() => {
        const storedId = localStorage.getItem('legacy-seeds-id');
        if (storedId) {
            const decodedId = atob(decodeURIComponent(storedId));
            setId(decodedId);
            localStorage.removeItem('legacy-seeds-id'); // Clear after use
        }
    }, []);
    useEffect(() => {
        if (id) {
            fetchApplicationData(id, accessToken);
            if (isUpdate === 'true') {
                setIsViewMode(false);
            } else {
                setIsViewMode(true);
            }
        }
    }, [id]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await getLegacySeedById(id, accessToken);
            setApplicationData(response);
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleSubmit = async (newData: Partial<LegacySeedsType>) => {
        const updatedFormData: Partial<LegacySeedsDetails> = {
            ...applicationData,
            id: applicationData.id,
            level: Level.STATE,
            category: Category.MARKETING,
            department: Department.SEEDS,
            subCategory: SubCategory.NON_NOTIFIED,
            status: hasUpdatePrivilege ? LegacyStatus.COMPLETED : LegacyStatus.PENDING,
            licenseNumber: newData.licenseNumber ?? applicationData.licenseNumber ?? undefined,
            dateOfLicenseIssue: newData.dateOfLicenseIssue ?? applicationData.dateOfLicenseIssue ?? undefined,
            dateOfValidity: newData.dateOfValidity ?? applicationData.dateOfValidity ?? undefined,
            documentUpload:
                newData.documentUpload ?? newData.documentUpload ?? applicationData.documentUpload ?? ({} as Document),
            licenseData: {
                postalAddress: newData.applicantPostalAddress ?? applicationData.licenseData.postalAddress,
                applicantDetails: {
                    mobileNumber: newData.phoneNumber ?? applicationData.licenseData.applicantDetails.mobileNumber ?? '',
                    aadharNumber: newData.aadharNumber ?? applicationData.licenseData.applicantDetails.aadharNumber ?? '',
                    fullName: newData.applicantFullName ?? applicationData.licenseData.applicantDetails.fullName ?? '',
                },
                firmDetails: {
                    firmName: newData.firmName ?? applicationData.licenseData.firmDetails.firmName ?? '',
                },
                saleAddress: newData.saleAddress ? newData.saleAddress : applicationData.licenseData.saleAddress,
                storageAddresses: newData.storageAddresses ?? applicationData.licenseData.storageAddresses ?? [],
                processingAddresses:
                    newData?.processingAddresses ??
                    (applicationData.licenseData as SeedsStateFormDataType).processingAddresses ??
                    [],
                responsiblePersons: newData.responsiblePersons ?? applicationData.licenseData.responsiblePersons ?? [],
                nonNotifiedVarieties:
                    newData.nonNotifiedVarieties ??
                    (applicationData.licenseData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData)
                        .nonNotifiedVarieties ??
                    [],
            } as SeedsFormDataType,
        };

        try {
            showLoading();
            let response: LegacySeedsDetails | { success: boolean; error: { message: string; }; };
            if (hasUpdatePrivilege && applicationData.id) {
                console.log('updatedFormData', updatedFormData);
                response = await updateLegacySeed(
                    id, // Use decrypted ID
                    updatedFormData as LegacySeedsDetails,
                    accessToken
                );
            } else {
                response = await createLegacySeed(updatedFormData as LegacySeedsDetails, accessToken);
                if ('error' in response) {
                    showErrorToast(response?.error?.message);
                }
            }
            if ('id' in response && !('error' in response)) {
                setApplicationData(response as LegacySeedsDetails);
                setIsModalOpen(true);
            }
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
                <LegacyForm
                    onNext={handleSubmit}
                    selectedType="non-notified"
                    category={Category.MARKETING}
                    subCategory={SubCategory.NON_NOTIFIED}
                    applicationData={applicationData}
                    isDisabled={isDisabled}
                    isIcon={trashIcon || ''}
                    isApproved={isUpdate || ''}
                />
            </div>
            <LegacySuccessModal
                isOpen={isModalOpen}
                onContinue={handleContinue}
                onClose={handleContinue}
                licenseNumber={applicationData?.licenseNumber}
                text="License Number"
                dialogMessage="Licence Submitted successfully"
            />
        </div>
    );
}
