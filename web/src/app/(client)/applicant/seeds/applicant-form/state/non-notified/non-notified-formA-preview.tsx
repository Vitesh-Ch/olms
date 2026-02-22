import { Button } from "@/components/ui/button";
import { useLoading } from "@/hooks/use-loading";
import { SeedsStateNonNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication";
import { SeedsStateNonNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { seedsNonNotifiedPdfSnapshot } from "@/actions/pdf-forms/seed/form-A/state/non-notified/stateNonNotifiedSnapshot";

const flattenObject = (obj: object, prefix = ""): Record<string, unknown> =>
  Object.entries(obj).reduce(
    (acc: Record<string, unknown>, [key, value]) => {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
      ) {
        Object.assign(acc, flattenObject(value, newKey));
      } else {
        acc[newKey] = value;
      }
      return acc;
    },
    {} as Record<string, unknown>
  );

export function FinalNonNotifiedFormAPreview({
  onPrevious,
  onSign,
  applicationData,
}: {
  onPrevious: () => void;
  onSign: () => void;
  applicationData: SeedsStateNonNotifiedApplication;
}) {
  const [formData, setFormData] =
    useState<SeedsStateNonNotifiedFormData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfSnapshotUrl, setSnapShotPdfUrl] = useState<string | null>(null);


  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    const fetchFile = async () => {
      if (id && accessToken && applicationData) {
        const response = await seedsNonNotifiedPdfSnapshot(id, accessToken);
        // Ensure response is an ArrayBuffer, then create a Uint8Array from it
        const arrayBuffer = response instanceof ArrayBuffer ? response : (response as any).buffer || response;
        const uint8Array = new Uint8Array(arrayBuffer);
        const blob = new Blob([uint8Array], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setSnapShotPdfUrl(url)
        setFormData(applicationData.formData);
        const fileName =
          applicationData.formData?.nonNotifiedRequiredDocuments?.uploadSignedFormA[0].url;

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
        <div className="w-[100%] h-[700px]">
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

      <h2 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6 mt-9">
        Application Preview
      </h2>
      <div className="flex justify-center mb-28">

        <div className="w-[100%] h-[600px] ">
          {pdfSnapshotUrl && (
            <div>
              <iframe
                src={
                  pdfSnapshotUrl +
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
