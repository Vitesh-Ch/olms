"use client";

import { Button } from "@/components/ui/button";
import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { SeedsRenewalApplication, SeedsRenewalFormData } from "@/sharedinterfaces/seeds/renewal/renewalAmendment";
import Checklist from "../step-forms/checkList";
import { Level } from "@/sharedutilities/enum/level";
import { License } from "../../../../../../../../mobile/shared/interfaces/checkList/checkListType";
import { StateRenewalLicense } from "../../../../../../../../mobile/shared/interfaces/checkList/seeds/state/stateRenewalLicense";
import { DistrictRenewalLicense } from "../../../../../../../../mobile/shared/interfaces/checkList/seeds/district/districtRenewalLicense";
import ConfirmLicenseSubmission from "@/components/shared/models/confirmLicenseSubmission";
import { findApplicationByID } from "@/actions/application/application";
import { generateRenewalFormC } from "@/actions/pdf-forms/seed/form-C/formC";
import { useApiErrorHandler, useApiSuccessHandler } from "@/components/utils/error-handles";

export function RenewalFormCPreview({
    onPreview,
    level,
    onPrevious,
}: {
    onPreview: () => void;
    level: Level;
    onPrevious: () => void;
}) {
    const [formData, setFormData] = useState<SeedsRenewalFormData | null>(null);
    const [pdfUrl, setPdfUrl] = useState<string>('');
    const [isCheckListOpen, setIsCheckListOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? "";
    const { showLoading, hideLoading } = useLoading();
    const searchParams = useSearchParams();
    const id = searchParams.get("licenseId") || "";
    const applicationId = searchParams.get("id") || "";
    const handleApiError = useApiErrorHandler();
    const showSuccessToast = useApiSuccessHandler();
    const [fileName, setFileName] = useState<string>('');
    const [isVerified, setIsVerified] = useState<boolean>();


    const fetchData = useCallback(async (verifiedOtp = false) => {
        if (!id || !accessToken || !applicationId) {
            handleApiError("Missing license ID, access token, or application ID");
            return;
        }
        console.log('applicationId in renewalFormCPreview', applicationId);
        const application = await findApplicationByID(applicationId);
        if (!application) {
            handleApiError("Renewal data not found");
            return;
        }

        try {
            showLoading();
            const type = level === Level.DISTRICT ? "DISTRICT" : "STATE";
            let response;
            let url;

            if (verifiedOtp) {
                const application = await findApplicationByID(applicationId);
                if (!application) {
                    setError("Renewal data not found");
                    return;
                }
                const applicationInFormCDocs = (application.renewalData as unknown as SeedsRenewalApplication)?.formData?.requiredDocsForDistrict?.applicationInFormC;
                const applicationInFormCDocsState = (application.renewalData as unknown as SeedsRenewalApplication)?.formData?.requiredDocsForState?.applicationInFormC;

                url = type === 'DISTRICT'
                    ? applicationInFormCDocs && Array.isArray(applicationInFormCDocs)
                        ? applicationInFormCDocs[0]?.url
                        : ''
                    : applicationInFormCDocsState && Array.isArray(applicationInFormCDocsState)
                        ? applicationInFormCDocsState[0]?.url
                        : '';

                if (!url) {
                    setError("PDF URL not found");
                    return;
                }

                setFileName(url);
                response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(url)}`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                });
            } else {
                const urlResult = await generateRenewalFormC(id, accessToken, level, applicationId);
                const apiUrl = `/api/files/fileByUrl/${encodeURIComponent(urlResult)}`;
                response = await fetch(apiUrl, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                });
                setFileName(urlResult);
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error ${response.status}`);
            }

            const pdfBlob = await response.blob();
            const pdfUrl = URL.createObjectURL(pdfBlob);
            setPdfUrl(pdfUrl);
        } catch (error: any) {
            const errorMessage = "Failed to load PDF. Please try again.";
            handleApiError(errorMessage)
        } finally {
            hideLoading();
        }
    }, [id]);


    useEffect(() => {
        const fetchApplication = async () => {
            const application = await findApplicationByID(applicationId);
            if (!application) {
                handleApiError("Renewal data not found");
                return;
            }
            if ((application.renewalData as unknown as SeedsRenewalApplication)?.formData?.isVerified) {
                setIsVerified(true)
                fetchData(true);
            } else {
                fetchData(false);
            }
        };

        fetchApplication();
    }, [isVerified]);


    const previousNextStep = useCallback(() => {
        onPrevious();
    }, [onPrevious]);

    const handleDownload = () => {
        if (!pdfUrl) {
            handleApiError("Download Failed: No PDF available.");
            return;
        }
        try {
            const link = document.createElement("a");
            link.href = pdfUrl;
            link.download = "Form C.pdf";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            handleApiError("Download Failed: Could not save the PDF file.");
        }
    };


    const handleDigitalSign = () => {
        if (!session?.user.phoneNumber) {
            handleApiError("Phone number is not available. Please ensure your profile has a valid phone number.");
            return;
        }
        if (!pdfUrl) {
            handleApiError("Please wait for the PDF to load before signing.");
            return;
        }
        setIsModalOpen(true);
    };

    const handleOtpSuccess = () => {
        setIsVerified(true);
        setIsModalOpen(false);
        showSuccessToast("OTP verification and digital signature successful!!");
    };

    const handleNext = () => {
        if (isVerified) {
            onPreview();
        }
    };

    return (
        <div>
            <div>
                <div className="flex justify-center">
                    <div className="w-[100%] h-[600px]">
                        {error ? (
                            <Text className="text-center text-red-500">{error}</Text>
                        ) : pdfUrl ? (
                            <iframe
                                src={`${pdfUrl}#toolbar=0&navpanes=0&statusbar=0`}
                                width="100%"
                                height="600px"
                                title="Application PDF"
                            ></iframe>
                        ) : (
                            <Text className="text-center">Loading PDF...</Text>
                        )}
                    </div>
                </div>

                <div className="flex mt-6 justify-end">
                    <Button
                        onClick={handleDownload}
                        className="mr-5 h-10 w-48 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none"
                        style={{
                            background: "linear-gradient(248deg, #4BBA5C 0%, #008F83 100%)",
                        }}
                    >
                        Download PDF
                    </Button>
                    <Button
                        onClick={handleDigitalSign}
                        className="h-10 w-48 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none"
                        style={{
                            background: isVerified
                                ? "gray"
                                : "linear-gradient(248deg, #4BBA5C 0%, #008F83 100%)",
                        }}
                        disabled={isVerified}
                    >
                        Digital Sign
                    </Button>
                </div>
            </div>
            <div className="mt-20 mb-20 flex items-center justify-end">
                <Button
                    onClick={previousNextStep}
                    type="button"
                    className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                >
                    <ChevronLeft style={{ width: "30px", height: "30px" }} />
                    <span className="flex-grow text-center">Back</span>
                </Button>

                <Button
                    type="submit"
                    className="mt-7 h-14 w-48 rounded-md px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                    style={{
                        background: isVerified
                            ? "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)"
                            : "gray",
                    }}
                    onClick={handleNext}
                    disabled={!isVerified}
                >
                    <span className="flex-grow text-center">Next</span>
                    <ChevronRight style={{ width: "30px", height: "30px" }} />
                </Button>
            </div>

            <ConfirmLicenseSubmission
                selectedType="renewal"
                isOpen={isModalOpen}
                onOtpSuccess={handleOtpSuccess}
                onClose={() => {
                    setIsModalOpen(false);
                }}
                mobileNumber={session?.user.phoneNumber}
                applicationId={applicationId}
                accessToken={accessToken}
                isFormC={true}
                licenseId={id}
                fileName={fileName}
                level={level}
            />
        </div>
    );
}