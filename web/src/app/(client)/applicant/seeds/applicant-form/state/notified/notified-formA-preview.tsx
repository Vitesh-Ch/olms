import { Button } from "@/components/ui/button";
import { useLoading } from "@/hooks/use-loading";
import { RequiredDocumentsForNotified } from "@/sharedinterfaces/document/requiredDocuments.interface";
import { SeedsStateNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface";
import { SeedsStateNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { seedsNotifiedPdfSnapshot } from "@/actions/pdf-forms/seed/form-A/state/notified/stateNotifiedSnapshot";

export function FinalNotifiedFormAPreview({
  onPrevious,
  onSign,
  applicationData,
}: {
  onPrevious: () => void;
  onSign: () => void;
  applicationData: SeedsStateNotifiedApplication;
}) {
  const [formData, setFormData] = useState<SeedsStateNotifiedFormData | null>(
    null
  );
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [snapShotPdfUrl, setSnapShotPdfUrl] = useState<string | null>(null);

  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    const fetchFile = async () => {
      if (id && accessToken && applicationData) {
        const response = await seedsNotifiedPdfSnapshot(id, accessToken);
        const uint8Array = new Uint8Array(response as Buffer<ArrayBufferLike>);
        const blob = new Blob([uint8Array], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setSnapShotPdfUrl(url)
        setFormData(applicationData.formData);
        const fileName =
          applicationData.formData?.notifiedRequiredDocuments?.uploadSignedFormA[0].url;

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

  return (
    <div className="container">
      <div>
        <h1 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6">
          Form A Preview
        </h1>
      </div>

      <div className="flex justify-center">
        <div className="w-[100%] h-[700px] justify-center">
          {pdfUrl && (
            <div>
              <iframe
                src={pdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                width="100%"
                height="700px"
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
