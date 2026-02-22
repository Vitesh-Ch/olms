"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/hooks/use-loading";
import { FormType, SubCategory } from "@/sharedutilities/enum/type";
import { getFileByUrl } from "@/actions/documents/uploadedImage";
import { getDocumentUrl } from "@/actions/license/downloadHistory";
import { Department } from "@/sharedutilities/enum/department";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import { Category } from "@/sharedutilities/enum/category";
import { Level } from "@/sharedutilities/enum/level";
import { useShowErrorToast } from "@/components/shared/toasts";
import { findLatestRenewalApplicationByLicenseId } from "@/actions/application/application";
import { SeedsRenewalApplication } from "@/sharedinterfaces/seeds/renewal/renewalAmendment";

interface PreviewModalProps {
    token: string;
    isOpen: boolean;
    onClose: () => void;
    fileUrl: string;
}

const OlmsBeforePreview: React.FC<PreviewModalProps> = ({
    token,
    isOpen,
    onClose,
    fileUrl
}) => {
    const { showLoading, hideLoading } = useLoading();
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const { showErrorToast } = useShowErrorToast();
    const [fileName, setFileName] = useState<string>('');


    useEffect(() => {
        const fetchPdfData = async () => {
            try {
                showLoading();
                let blobUrl: string;
                let fileName: string;
                // Handle Form B preview (existing logic)

                const response = await getFileByUrl(fileUrl, token, true);
                if (!response || !response.arrayBuffer) {
                    showErrorToast("Failed to load file");
                    throw new Error("Failed to load file");
                }
                console.log('response', response);

                const blob = new Blob([response.arrayBuffer as ArrayBuffer], { type: response.contentType });
                blobUrl = URL.createObjectURL(blob);
                fileName = `License.pdf`;

                setFileName(fileName);
                setPdfUrl(blobUrl);
            } catch (error) {
                showErrorToast("Failed to load file");
                console.error("Error fetching PDF:", error);
            } finally {
                hideLoading();
            }
        };

        if (isOpen) fetchPdfData();
        return () => {
            if (pdfUrl) {
                URL.revokeObjectURL(pdfUrl);
                setPdfUrl(null);
            }
        };
    }, [token, isOpen]);

    const handleDownload = () => {
        if (!pdfUrl) {
            showErrorToast("Download Failed: No PDF available.");
            return;
        }

        try {
            const link = document.createElement("a");
            link.href = pdfUrl;
            link.download = "License.pdf";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            onClose();
        } catch (error) {
            showErrorToast("Download Failed: Could not save the PDF file.");
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="px-12 pb-10 pt-[50px]">
                {pdfUrl ? (
                    <iframe
                        src={pdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                        width="100%"
                        height="550px"
                    ></iframe>
                ) : (
                    <p className="text-center">Loading PDF...</p>
                )}
                <DialogTitle></DialogTitle>
                <DialogFooter className="flex justify-between items-center mt-4">
                    <Button
                        onClick={onClose}
                        className="w-auto rounded-[5px] text-white shadow-md hover:opacity-90"
                        style={{
                            background:
                                "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box",
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDownload}
                        disabled={!pdfUrl}
                        className="w-auto rounded-[5px] text-white shadow-md hover:opacity-90"
                        style={{
                            background:
                                "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box",
                        }}
                    >
                        Download
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default OlmsBeforePreview;