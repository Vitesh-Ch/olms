"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/hooks/use-loading";
import { generatePesticidesManufacturingTechnicalsPreview } from "@/actions/pdf-forms/pesticides/manufacturingTechnicals";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { generatePesticidesManufacturingFormulationsPreview } from "@/actions/pdf-forms/pesticides/manufacturingFormulations";

interface PreviewModalProps {
    type:any;
    formData: PesticidesTechnicalFormData | PesticidesFormulationsFormData;
    isOpen: boolean;
    onClose: () => void;
}

const PesticidesStatementPreviewModal: React.FC<PreviewModalProps> = ({ type, formData, isOpen, onClose }) => {
    const { showLoading, hideLoading } = useLoading();
    const [pdfBase64, setPdfBase64] = useState<string | null>(null);
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);

    useEffect(() => {
        const fetchPdfData = async () => {
            try {
                showLoading();
                if (type === "Technical") {
                    const response = await generatePesticidesManufacturingTechnicalsPreview(formData as PesticidesTechnicalFormData);
                    processPdf(response);
                } else if (type === "Formulations") {
                    const response = await generatePesticidesManufacturingFormulationsPreview(formData as PesticidesFormulationsFormData);
                    processPdf(response);
                }
            } catch (error) {
                console.error("Error fetching PDF:", error);
            } finally {
                hideLoading();
            }
        };
    
        const processPdf = (response: any) => {
            const base64String = btoa(
                new Uint8Array(response).reduce((data, byte) => data + String.fromCharCode(byte), "")
            );
            const base64Url = `data:application/pdf;base64,${base64String}`;
            setPdfBase64(base64String);
            setPdfUrl(base64Url);
        };
    
        if (isOpen) fetchPdfData();
    }, [formData, isOpen]);
    

    const handleDownload = () => {
        if (!pdfBase64) {
            alert("Download Failed: No PDF available.");
            return;
        }

        try {
            // Create a Blob and trigger a download
            const byteCharacters = atob(pdfBase64);
            const byteNumbers = new Array(byteCharacters.length)
                .fill(null)
                .map((_, i) => byteCharacters.charCodeAt(i));
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: "application/pdf" });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${"document"}.pdf`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            onClose();
        } catch (error) {
            alert("Download Failed: Could not save the PDF file.");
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
                        title="Responsible Person PDF"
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
                        disabled={!pdfBase64}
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

export default PesticidesStatementPreviewModal;
