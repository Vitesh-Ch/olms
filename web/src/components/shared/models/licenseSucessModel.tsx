'use client';

import { generateDistrictFormA } from '@/actions/pdf-forms/seed/form-A/district/districtFormA';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { useSession } from 'next-auth/react';
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Image from 'next/image';
import { getReferenceNo } from '@/actions/application/application';
import { sendError } from '@/actions/utils/error/sendError';
import { generateStateBothFormA } from '@/actions/pdf-forms/seed/form-A/state/both/bothFormA';
import { generateStateNonNotifiedFormA } from '@/actions/pdf-forms/seed/form-A/state/non-notified/stateNonNotifiedFormA';
import { generateStateNotifiedFormA } from '@/actions/pdf-forms/seed/form-A/state/notified/stateNotifiedFormA';
import { Text } from '@/components/ui/typography';
import { findLicenseByID } from '@/actions/license/license';
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';

interface LicenseSubmissionProp {
    isOpen: boolean;
    onClose: () => void;
    applicationId: string;
    selectedType: string;
    isAmendment?: boolean;
    isReport?: boolean;
    isPesticides?: boolean;
    isFertilizers?: boolean;
    isPesticideAmendment?: boolean;
    isFertilizerAemendment?: boolean;
    isFertilizerLegacyMapping?: boolean;
    isFormC?: boolean;
}

const LicenseSubmissionConfirmation: React.FC<LicenseSubmissionProp> = ({
    isOpen,
    onClose,
    applicationId,
    selectedType,
    isAmendment = false,
    isReport = false,
    isPesticides = false,
    isFertilizers,
    isPesticideAmendment = false,
    isFertilizerAemendment = false,
    isFertilizerLegacyMapping = false,
    isFormC = false,
}) => {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [referenceId, setReferenceId] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const router = useRouter();

    const searchParams = useSearchParams();
    const ID = searchParams.get('licenseId');
    const [applicationForm, setApplicationForm] = useState<ApplicationForm>();

    useEffect(() => {
        if (!ID) return;

        const fetchApplication = async () => {
            try {
                const application: any = await findLicenseByID(ID);
                console.log(application, 'application');
                const application_form = application.applications[0].applicationForm;
                setApplicationForm(application_form);
            } catch (error) {
                console.error('Error fetching application:', error);
            }
        };

        fetchApplication();
    }, [ID]);

    const formGenerators: Record<string, (id: string, token: string, flag: boolean) => Promise<FormPdfWithData>> = {
        State_Non_Notified: generateStateNonNotifiedFormA,
        district: generateDistrictFormA,
        State_Notified: generateStateNotifiedFormA,
        State_Both: generateStateBothFormA,
    };

    const handleClose = () => {
        onClose();
        if (selectedType === 'REPORTS') {
            // router.push("/applicant/reports");
            router.push(
                `/applicant/reports?id=${ID}&department=${applicationForm?.department}&level=${applicationForm?.level}&category=${applicationForm?.category}&subCategory=${applicationForm?.subCategory}`
            );
        } else {
            {
                if (!isFormC) {
                    router.push('/applicant/home');
                }
            }
        }
    };

    useEffect(() => {
        const fetchReferenceId = async () => {
            try {
                const referenceNo = await getReferenceNo(applicationId, accessToken);
                setReferenceId(referenceNo);
            } catch (err) {
                sendError('Failed to fetch application ID', 404);
            } finally {
                setLoading(false);
            }
        };

        if (applicationId) {
            fetchReferenceId();
        }
    }, [applicationId]);

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className=" p-10 center-[23px] center-[30px]  bg-white border border-[#008F83] rounded-[5px] opacity-100">
                <DialogHeader>
                    <DialogTitle className="mt-7 text-center font-semibold text-[29px] leading-[30px] text-[#0B5F72] opacity-100">
                        {!isAmendment
                            ? isReport
                                ? 'Seeds report submitted successfully!'
                                : isFertilizerLegacyMapping
                                    ? 'Your application has been linked sucessfully.'
                                    : isPesticides
                                        ? (selectedType === 'RENEWAL' && isPesticides) ? "Pesticides license renewal application submitted successfully" : 'Pesticides license application submitted successfully'
                                        : isFertilizers
                                            ? (selectedType === 'RENEWAL') ? 'Fertilizers license renewal application submitted successfully' : 'Fertilizers license application submitted successfully'
                                            : isFormC ? "Mobile number verified successfully" : 'Seed license application submitted successfully'
                            : isPesticideAmendment
                                ? 'Pesticides amendment submitted successfully'
                                : isFertilizerAemendment
                                    ? 'Fertilizers amendment submitted successfully'
                                    : 'Seed amendment submitted successfully'}
                    </DialogTitle>

                    <div className="flex justify-center items-start h-40">
                        <Image
                            src="/api/image?name=applicationSubmitted.png"
                            width={180}
                            height={180}
                            alt="Approved"
                            className="max-w-full max-h-full rounded-[10px] object-cover"
                        />
                    </div>
                    {referenceId && (
                        <div className="text-center mt-1">
                            <Text className="inline-block w-278% h-20% text-[#0B5F72] font-bold">
                                Your Application Id: <span className="text-[#FE6347]">{referenceId}</span>
                            </Text>
                        </div>
                    )}
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
};

export default LicenseSubmissionConfirmation;
