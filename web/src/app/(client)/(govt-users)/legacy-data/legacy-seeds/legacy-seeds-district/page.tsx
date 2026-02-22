'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { LegacyForm } from '../legacy-forms/LegacyForm';
import { LegacySeedsDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { createLegacySeed, getLegacySeedById, updateLegacySeed } from '@/actions/legacy/seeds/seedsLegacyApplication';
import { Level } from '@/sharedutilities/enum/level';
import { Category } from '@/sharedutilities/enum/category';
import { Department } from '@/sharedutilities/enum/department';
import { SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { LegacySeedsType } from '../../legacy-interfaces';
import LegacySuccessModal from '../../LegacySuccessModal';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';
import { useShowErrorToast } from "@/components/shared/toasts";

const seedsPrivilegesForUpdate = [Privilege.SEEDS_LEGACY_UPDATE];

export default function LegacySeedsDistrictApplication() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const privileges = session?.user.privileges ?? [];
    const hasUpdatePrivilege = privileges.some((privilege) => seedsPrivilegesForUpdate.includes(privilege));

    const handleApiError = useApiErrorHandler();
    const searchParams = useSearchParams();
    const encodedId = searchParams.get('id') ?? '';
    // const id = getDecryptedId(encodedId); // Decode the ID
    //   const searchParams = useSearchParams();
    // const id = searchParams.get("id") ?? "";
    const [applicationData, setApplicationData] = useState<LegacySeedsDetails>({} as LegacySeedsDetails);
    const isSubmit = searchParams.get('isSubmit');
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
            localStorage.removeItem('legacy-seeds-id');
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
    }, [id, isUpdate]);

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

    const router = useRouter();
    const handleSubmit = async (newData: LegacySeedsType) => {
        console.log('Form Data:', newData);
        const updatedFormData: Partial<LegacySeedsDetails> = {
            ...applicationData,
            level: Level.DISTRICT,
            category: Category.MARKETING,
            department: Department.SEEDS,
            subCategory: undefined,
            status: hasUpdatePrivilege ? LegacyStatus.COMPLETED : LegacyStatus.PENDING,
            licenseNumber: newData.licenseNumber ?? applicationData.licenseNumber ?? undefined,
            dateOfLicenseIssue: newData.dateOfLicenseIssue ?? applicationData.dateOfLicenseIssue ?? undefined,
            dateOfValidity: newData.dateOfValidity ?? applicationData.dateOfValidity ?? undefined,
            documentUpload: newData.documentUpload ?? applicationData.documentUpload ?? ({} as Document),
            licenseData: {
                postalAddress: newData.applicantPostalAddress ?? applicationData.licenseData.postalAddress,
                applicantDetails: {
                    emailID: newData.emailID ?? applicationData.licenseData.applicantDetails.emailID,
                    mobileNumber: newData.phoneNumber ?? applicationData.licenseData.applicantDetails.mobileNumber ?? '',
                    aadharNumber: newData.aadharNumber ?? applicationData.licenseData.applicantDetails.aadharNumber ?? '',
                    fullName: newData.applicantFullName ?? applicationData.licenseData.applicantDetails.fullName ?? '',
                },
                firmDetails: {
                    firmName: newData.firmName ?? applicationData.licenseData.firmDetails.firmName ?? '',
                },
                saleAddress: newData.saleAddress ? newData.saleAddress : applicationData.licenseData.saleAddress,
                storageAddresses: newData.storageAddresses ?? applicationData.licenseData.storageAddresses ?? [],
                responsiblePersons: newData.responsiblePersons ?? applicationData.licenseData.responsiblePersons ?? [],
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
        setIsModalOpen(false);
        router.push(`/legacy-data`);
    };

    return (
        <div className="mt-24">
            <div className="mt-20 over-flow-auto">
                <LegacyForm
                    onNext={handleSubmit}
                    selectedType="district"
                    category={Category.MARKETING}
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
