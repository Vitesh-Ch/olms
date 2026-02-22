"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/hooks/use-loading";

interface OlmsPreviewModalProps<T> {
  isOpen: boolean;
  onClose: () => void;
  generatePdfFunction: () => Promise<T>; // Generic function to fetch PDF data
  fileName: string; // Name for the downloaded file
  transformResponseToBase64?: (response: T) => string; // Optional transformer for custom response handling
}

const OlmsPreviewModal = <T,>({
  isOpen,
  onClose,
  generatePdfFunction,
  fileName,
  transformResponseToBase64,
}: OlmsPreviewModalProps<T>) => {
  const { showLoading, hideLoading } = useLoading();
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchPdfData = async () => {
      try {
        showLoading();
        const response = await generatePdfFunction();
        // Default transformation: assume response is a byte array
        const base64String = transformResponseToBase64
          ? transformResponseToBase64(response)
          : btoa(
              new Uint8Array(response as unknown as ArrayBuffer).reduce(
                (data, byte) => data + String.fromCharCode(byte),
                ""
              )
            );
        const base64Url = `data:application/pdf;base64,${base64String}`;
        setPdfBase64(base64String);
        setPdfUrl(base64Url);
      } catch (error) {
        console.error("Error fetching PDF:", error);
      } finally {
        hideLoading();
      }
    };

    if (isOpen) fetchPdfData();
  }, [isOpen, generatePdfFunction, transformResponseToBase64]);

  const handleDownload = () => {
    if (!pdfBase64) {
      alert("Download Failed: No PDF available.");
      return;
    }

    try {
      const byteCharacters = atob(pdfBase64);
      const byteNumbers = new Array(byteCharacters.length)
        .fill(null)
        .map((_, i) => byteCharacters.charCodeAt(i));
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileName}.pdf`;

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
            title={`${fileName} PDF`}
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

export default OlmsPreviewModal;
