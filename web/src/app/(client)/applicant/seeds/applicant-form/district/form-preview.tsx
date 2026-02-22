import { Button } from "@/components/ui/button";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import {
  getDistrictName,
  getMandalName,
  getVillageName,
} from "@/components/utils/helpers";
import { useLoading } from "@/hooks/use-loading";
import { SeedsDistrictApplication } from "@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface";
import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { Crop } from "@/sharedutilities/enum/crop";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { seedsDistrictPdfSnapshot } from "@/actions/pdf-forms/seed/form-A/district/seedsDistrictSnapshot";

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

export function FinalFormPreview({
  onPrevious,
  onSign,
  applicationData,
}: {
  onPrevious: () => void;
  onSign: () => void;
  applicationData: SeedsDistrictApplication;
}) {
  const [formData, setFormData] = useState<SeedsDistrictFormData | null>(null);
  const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
  const [snapShotPdfUrl, setSnapShotPdfUrl] = useState<string | null>(null);


  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const { id } = useParams<{ id: string }>();
  const handleApiError = useApiErrorHandler();
  useEffect(() => {
    const fetchFile = async () => {
      if (id && accessToken && applicationData) {
        const response = await seedsDistrictPdfSnapshot(id, accessToken);
        // Ensure response is an ArrayBuffer or Uint8Array
        const arrayBuffer = response instanceof ArrayBuffer
          ? response
          : response?.buffer instanceof ArrayBuffer
            ? response.buffer
            : null;
        if (arrayBuffer) {
          const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          setSnapShotPdfUrl(url);
        }
        setFormData(applicationData.formData);
        const fileName =
          applicationData.formData?.requiredDocuments?.uploadSignedFormA[0].url;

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
            setSignedPdfUrl(fileUrl);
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

  function getNestedValue(obj: any, path: string, outSideStatus: boolean = false) {
    let value = path.split(".").reduce((acc, part) => acc && acc[part], obj);

    if (path === "district") {
      value = !outSideStatus ? getDistrictName(value) : value;
    } else if (path === "vtc") {
      const distPath = "district";
      const distCode = distPath
        .split(".")
        .reduce((acc, part) => acc && acc[part], obj);
      const mandalPath = "mmc";
      const mandalCode = mandalPath
        .split(".")
        .reduce((acc, part) => acc && acc[part], obj);

      value = !outSideStatus ? getVillageName(distCode, mandalCode, value) : value
    } else if (path === "mmc") {
      const distPath = "district";
      const distCode = distPath
        .split(".")
        .reduce((acc, part) => acc && acc[part], obj);
      value = !outSideStatus ? getMandalName(distCode, value) : value;
    }

    return value;
  }
  const formatDate = (date: string | number | Date): string => {
    const validDate = new Date(date);
    if (isNaN(validDate.getTime())) {
      ``;
      throw new Error("Invalid date provided to formatDate");
    }

    const day = String(validDate.getDate()).padStart(2, "0");
    const month = String(validDate.getMonth() + 1).padStart(2, "0");
    const year = validDate.getFullYear();

    return `${day}-${month}-${year}`;
  };
  const formatStringValue = (value: string): string => {
    if (value === "PROPRIETORSHIP") return "Proprietory";
    // Replacing all underscores(_) with space
    return value.replace(/_/g, " ");
  };

  const formatCropValue = (value: Crop[]): string => {
    let formatedCropName = "";
    value.forEach((crop: Crop) => {
      formatedCropName += formatStringValue(crop.toString()) + ", ";
    });
    return formatedCropName;
  };

  return (
    <div className="container">
      <div>
        <h1 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6">
          Form A Preview
        </h1>
      </div>

      <div className="flex justify-center">
        <div className="w-[100%] h-[600px] ">
          {signedPdfUrl && (
            <div>
              <iframe
                src={
                  signedPdfUrl +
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
