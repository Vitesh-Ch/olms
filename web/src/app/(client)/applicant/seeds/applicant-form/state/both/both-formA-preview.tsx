import { Button } from "@/components/ui/button";
import { useLoading } from "@/hooks/use-loading";
import { SeedsStateBothApplication } from "@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { seedsBothPdfSnapshot } from "@/actions/pdf-forms/seed/form-A/state/both/stateBothSnapshot";

export function FinalBothFormAPreview({
  onPrevious,
  onSign,
  applicationData
}: {
  onPrevious: () => void;
  onSign: () => void;
  applicationData: SeedsStateBothApplication;
}) {
  const [formData, setFormData] = useState<SeedsStateBothFormData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [snapShotPdfUrl, setSnapShotPdfUrl] = useState<string | null>(null);

  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    const fetchFile = async () => {
      if (id && accessToken && applicationData) {
        const response = await seedsBothPdfSnapshot(id, accessToken);
        // Ensure response is a Uint8Array or convert if necessary
        const uint8Array = response instanceof Uint8Array ? response : new Uint8Array(response);
        const blob = new Blob([uint8Array.buffer as BlobPart], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setSnapShotPdfUrl(url)
        setFormData(applicationData.formData);
        const fileName =
          applicationData.formData?.requiredDocumenetsForBoth?.uploadSignedFormA[0].url;

        if (fileName) {
          try {
            showLoading();
            const response = await fetch(`/api/files/${fileName}`, {
              method: "GET",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
              },
            });
            const data = await response.json();
            const fileUrl = `data:${data.contentType};base64,${data.base64}`;
            setPdfUrl(fileUrl);
          } catch (error) {
            console.error("Error fetching PDF:", error);
          } finally {
            hideLoading();
          }
        }
      }
    };

    fetchFile();
  }, [id, accessToken, applicationData]);

  const previousNextStep = () => {
    onPrevious();
  };

  const formatStringValue = (value: string): string => {
    if (value === "PROPRIETORSHIP") return "Proprietory";
    // Replacing all underscores(_) with space
    return value.replace(/_/g, " ");
  };

  return (
    <div className="container">
      <div>
        <h1 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6">
          Form A Preview
        </h1>
      </div>

      <div className="flex justify-center">
        <div className="w-[100%] h-[700px]">
          {pdfUrl && (
            <div>
              <iframe
                src={pdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                width="100%"
                height="600px"
                title="Application PDF"
              ></iframe>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center mb-28">

        <div className="w-[100%] h-[600px] ">
          <h2 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6 mt-9">
            Application Preview
          </h2>
          {snapShotPdfUrl && (
            <div>
              <iframe
                src={
                  snapShotPdfUrl +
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

      <div className="flex justify-end mb-52 items-center">
        <Button
          onClick={previousNextStep}
          type="button"
          className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
        >
          <ChevronLeft style={{ width: "30px", height: "30px" }} />
          <span className="flex-grow text-center">Edit</span>
        </Button>

        <Button
          onClick={onSign}
          className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
          style={{
            background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
          }}
        >
          <span className="flex-grow text-center">Next</span>
          <ChevronRight style={{ width: "30px", height: "30px" }} />
        </Button>
      </div>
    </div>
  );
}
