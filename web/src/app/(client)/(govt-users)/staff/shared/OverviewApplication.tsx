import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";
import { Button } from '@/components/ui/button';
import { saveAs } from 'file-saver';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { FaDownload } from 'react-icons/fa';

export function OverviewApplication({ url, amendmentUrl }: { url: string, amendmentUrl?: string }) {
  const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
  const [amendmentPdfUrl, setAmendmentPdfUrl] = useState<string | null>(null);

  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();
  useEffect(() => {
    const fetchFile = async () => {
      if (accessToken && url) {
        try {
          showLoading();
          const response = await fetch(`/api/files/${url}`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          });
          const data = await response.json();
          const fileUrl = `data:${data.contentType};base64,${data.base64}`;
          setSignedPdfUrl(fileUrl);
        } catch (error) {
          console.error("Error fetching PDF:", error);
        } finally {
          hideLoading();
        }
      }
    };

    fetchFile();
  }, [accessToken, url]);

  useEffect(() => {
    const fetchFile = async () => {
      if (accessToken && amendmentUrl) {
        try {
          showLoading();
          const response = await fetch(`/api/files/${amendmentUrl}`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          });
          const data = await response.json();
          const fileUrl = `data:${data.contentType};base64,${data.base64}`;
          setAmendmentPdfUrl(fileUrl);
        } catch (error) {
          console.error("Error fetching PDF:", error);
        } finally {
          hideLoading();
        }
      }
    };

    fetchFile();
  }, [accessToken, amendmentUrl]);

  const downloadFile = async (fileUrl: string, fileName: string) => {
    try {
      if (fileUrl.startsWith('data:')) {
        const byteString = atob(fileUrl.split(',')[1]);
        const mimeString = fileUrl.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        const blob = new Blob([ab], { type: mimeString });
        saveAs(blob, fileName);
      } else {
        const link = document.createElement('a');
        link.href = fileUrl;
        link.setAttribute('download', 'Application Overview');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <>
      {amendmentPdfUrl && (
        <div className="w-[100%] h-[600px] mt-8 flex items-center justify-center">
          <iframe
            src={amendmentPdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
            width="100%"
            height="600px"
            title="Amendment PDF"
            style={{
              border: "none",
              backgroundColor: "white",
              display: "block",
            }}
          ></iframe>
        </div>
      )}
      {!amendmentPdfUrl && signedPdfUrl && (
        <div className="w-[100%] h-[600px] mt-8 flex items-center justify-center">
          <iframe
            src={signedPdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
            width="100%"
            height="600px"
            title="Application PDF"
            style={{
              border: "none",
              backgroundColor: "white",
              display: "block",
            }}
          ></iframe>
        </div>
      )}

      {(amendmentPdfUrl || signedPdfUrl) && (
        <div className="flex justify-end mt-4">
          <Button
            className="w-40 h-8 text-olms-primary-white bg-blue-500 text-xs mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none flex justify-between items-center"
            onClick={() =>
              downloadFile(
                amendmentPdfUrl || signedPdfUrl || "",
                `${amendmentPdfUrl ? "amendment" : "application"}.pdf`
              )
            }
          >
            <FaDownload className="mr-2" />
            <span className="flex-grow text-center">Download</span>
          </Button>
        </div>
      )}

    </>
  );
}
