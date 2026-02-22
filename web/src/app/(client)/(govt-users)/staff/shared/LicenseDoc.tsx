"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { DialogDescription } from "@radix-ui/react-dialog";

interface OlmsPreviewModalProps<T> {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  downloadName?: string;
}

const LicenseDoc = <T,>({
  isOpen,
  onClose,
  fileName,
  downloadName,
}: OlmsPreviewModalProps<T>) => {
  const { showLoading, hideLoading } = useLoading();
  const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const lastFileNameRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen || !fileName || !accessToken || lastFileNameRef.current === fileName) return;
    lastFileNameRef.current = fileName;
    showLoading();

    const fullPath = `/api/files/fileByUrl/${encodeURIComponent(fileName)}`;
    console.log("fullPath in license doc model", fullPath);

    fetch(fullPath, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unauthorized or failed to fetch PDF");
        console.log("response in license doc model", response);
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        console.log("blobUrl in license doc model", blobUrl);
        setSignedPdfUrl(blobUrl);
      })
      .catch((err) => {
        console.error("PDF fetch error:", err);
        setError(`Failed to load PDF: ${err.message}`);
      })
      .finally(hideLoading);
  }, [isOpen, fileName, accessToken]);

  const handleDownload = () => {
    if (!signedPdfUrl) {
      alert("Download failed: No file available.");
      return;
    }

    const link = document.createElement("a");
    link.href = signedPdfUrl;
    link.setAttribute("download", downloadName || 'Approved License');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onClose();
  };

  console.log("signedPdfUrl in license doc model", signedPdfUrl);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="px-12 pb-10 pt-[50px]">
        {error ? (
          <p className="text-center text-red-500">{error}</p>
        ) : signedPdfUrl ? (
          <iframe
            src={signedPdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
            width="100%"
            height="550px"
            title={`${fileName} PDF`}
          />
        ) : (
          <p className="text-center">Loading PDF...</p>
        )}
        <DialogTitle></DialogTitle>
        <DialogDescription></DialogDescription>
        <DialogFooter className="flex justify-between items-center mt-2">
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
            disabled={!signedPdfUrl}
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

export default LicenseDoc;