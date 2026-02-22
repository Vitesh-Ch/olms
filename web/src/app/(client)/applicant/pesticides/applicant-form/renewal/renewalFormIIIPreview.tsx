import { Button } from "@/components/ui/button";
import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Level } from "@prisma/client";
import { PesticidesRenewalFormData } from "@/sharedinterfaces/pesticides/renewal/pesticidesRenewalApplication";
import Checklist from "../../../seeds/applicant-form/step-forms/checkList";
import { PesticidesApplication } from "@/sharedinterfaces/seeds/seedsTypes";
import { Category } from "@/sharedutilities/enum/category";
import { findLicenseByID } from "@/actions/license/license";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { getFileByUrl } from "@/actions/documents/uploadedImage";

export function PesticidesRenewalFormIIIPreview({
    onPreview,
    level,
    onPrevious,
    pesticidesRenewalData
}: {
    onPreview: () => void;
    level: Level;
    onPrevious: () => void;
    pesticidesRenewalData: PesticidesApplication
}) {
    const [formData, setFormData] = useState<PesticidesRenewalFormData | null>(null);
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [isCheckListOpen, setIsCheckListOpen] = useState(false);
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? "";
    const { showLoading, hideLoading } = useLoading();
    const searchParams = useSearchParams();
    const id = searchParams.get('licenseId') || "";
    const category = searchParams.get('category') || "";
    const subCategory = searchParams.get('subCategory') || ""

    const fetchData = useCallback(async () => {
        try {
            showLoading();
            let response;
            if (level === Level.STATE && (category === Category.PCO) || (category === Category.COMMERCIAL_PCO_NON_FUMIGATION)) {
                response = await findLicenseByID(id);
            }
            if (!response) {
                throw new Error(`Invalid category: ${category}`);
            }

            const formData = JSON.parse(JSON.stringify(response.licenseData)) as PesticidesFumigationFormData;
            const fileUrl = formData?.licenseDoc?.url;
            if (!fileUrl) return alert("No PDF available.");
            const file = await getFileByUrl(fileUrl, accessToken);
            if (!file) return alert("No PDF available.");
            // const pdfBytes = new Uint8Array(response.pdf);
            if (!file.base64) {
                alert("No PDF available.");
                return;
            }
            const pdfBytes = Uint8Array.from(atob(file.base64), c => c.charCodeAt(0));

            const blob = new Blob([pdfBytes], { type: "application/pdf" });
            const url = URL.createObjectURL(blob);
            setPdfUrl(url);
            //  setFormData(formData);
        } catch (error) {
            console.error("Error fetching JSON:", error);
        } finally {
            hideLoading();
        }
    }, [id, accessToken]);

    const previousNextStep = useCallback(() => {
        onPrevious();
    }, [onPrevious]);

    useEffect(() => {
        if (id && accessToken) {
            fetchData();
        }
    }, [fetchData]);

    const handleDownload = () => {
        if (!pdfUrl) {
            alert("Download Failed: No PDF available.");
            return;
        }

        try {
            const link = document.createElement("a");
            link.href = pdfUrl;
            link.download = "Form III.pdf";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            alert("Download Failed: Could not save the PDF file.");
            console.error("Download error:", error);
        }
    };
    const getDocumentsData = () => {
        return [];
    };

    return (
        <div >
            <div>
                <div className="flex justify-cente justify-end">
                    <Button
                        className="h-10 w-48 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none"
                        style={{
                            background: "linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)",
                        }}
                        onClick={() => setIsCheckListOpen(true)}
                    >
                        Required Documents
                    </Button>
                    <Checklist
                        docList={getDocumentsData()}
                        open={isCheckListOpen}
                        onClose={() => setIsCheckListOpen(false)}
                    />
                </div>

                <Text className="mb-7 text-lg font-semibold text-[#FF0000]">
                    Download FORM-III, sign it manually, and re-upload it in the 'List of Required Documents' step.
                </Text>

                <div className="flex justify-center">
                    <div className="w-[100%] h-[600px] ">
                        {pdfUrl && (
                            <div>
                                <iframe
                                    src={
                                        pdfUrl +
                                        "#toolbar=0&navpanes=0&statusbar=0" +
                                        "#toolbar=0&navpanes=0&statusbar=0"
                                    }
                                    width="100%"
                                    height="600px"
                                    title="Application PDF"
                                ></iframe>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex  mt-6 justify-end">
                    <Button
                        onClick={handleDownload}
                        className="h-10 w-48 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none"
                        style={{
                            background:
                                "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box ",
                        }}
                    >
                        Download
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
                    className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                    onClick={onPreview}
                    style={{
                        background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                    }}
                >
                    <span className="flex-grow text-center">Next</span>
                    <ChevronRight style={{ width: "30px", height: "30px" }} />
                </Button>
            </div>
        </div >
    );
}