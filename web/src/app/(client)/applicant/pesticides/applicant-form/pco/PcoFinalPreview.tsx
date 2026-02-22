import { pesticidesPcoPdfSnapshot } from "@/actions/pdf-forms/pesticides/pco/pcoSnapshot";
import { Button } from "@/components/ui/button";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { RequiredDocsForPesticidesFumigation } from "@/sharedinterfaces/pesticides/Fumigation/RequiredDocsForPesticidesFumigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { generateCommercialPco } from "@/actions/pdf-forms/pesticides/commercialPco/commercialPcoPreview";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";

const fieldOrder: Record<keyof PesticidesFumigationFormData, string[]> = {
  applicantDetails: [],
  applicantAddress: [],
  challanDetails: [],
  snapShot: [],
  pdf: [],
  fumigationFirmDetails: [],
  premisesAddress: [],
  premisesDoc: [],
  operatorTrainingDetails: [],
  addressOfRegisteredOffice: [],
  addressOfPremises: [],
  approvalOfTechnicalExpertise: [],
  restrictedInsecticidePosssession: [],
  safteyEpquipmemtDoc: [],
  insecticideDetails: [],
  requiredDocsForPesticidesFumigation: [
          'alpRegistrationCertificate',
          'alpAccreditationCertificate',
          'mbrRegistrationCertificate',
          'mbrAccreditationCertificate',
          'qualification',
          'traningCertificate',
          'rentalAgreement',
          'sourceSupply',
          'safetyEquipment',
          'routeMap',
  ],
};

const labelMap: Record<string, Record<string, string>> = {
  requiredDocsForPesticidesFumigation: {
    alpRegistrationCertificate: 'Certificate of Registration of Fumigation agency for Alp.',
    alpAccreditationCertificate: 'Certificate of Accreditation of Fumigation agency for Alp.',
    mbrRegistrationCertificate: 'Certificate of Registration of Fumigation agency for Mbr.',
    mbrAccreditationCertificate: 'Certificate of Accreditation of Fumigation agency for Mbr.',
    qualification: 'Educational Qualification of the Operator',
    traningCertificate: 'Training Certificate issued',
    rentalAgreement: 'Rental Agreement Copy/ Own Registered Document',
    sourceSupply: 'Source of Supply of details.',
    safetyEquipment: 'List of essential fumigation / safety equipment accessories',
    routeMap: 'Route map of unit premises'
  },
};

interface PreviewModalProps {
  onPrevious: () => void;
  onSign: () => void;
}

const handleUrl = (pdfBytes: Uint8Array) => {
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  return url;
};

export function FinalManufactureFormIIPreview({
  onPrevious,
  onSign,
}: PreviewModalProps) {
  const [formData, setFormData] = useState<PesticidesFumigationFormData | null>(
    null
  );
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [snapshotPdfUrl, setSnapshotPdfUrl] = useState<string | null>(null);

  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const { id } = useParams<{ id: string }>();
  const handleApiError = useApiErrorHandler();

  const fetchData = useCallback(async () => {
    try {
      showLoading();
      const response: FormPdfWithData = await generateCommercialPco(
        id as string,
        accessToken
      );
      const pesticidesManufacturingFormData: PesticidesFumigationFormData =
        JSON.parse(JSON.stringify(response.formData));
      const pdfBytes = response.pdf;
      const url = handleUrl(pdfBytes);
      setPdfUrl(url);
      setFormData(pesticidesManufacturingFormData);
      const snapshotBytes = await pesticidesPcoPdfSnapshot(
        id as string,
        accessToken
      );
      const snapShotUrl = handleUrl(snapshotBytes);
      setSnapshotPdfUrl(snapShotUrl);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  }, [id, accessToken]);

  useEffect(() => {
    if (id && accessToken) {
      fetchData();
    }
  }, [fetchData]);

  const previousNextStep = () => {
    onPrevious();
  };

  return (
    <div className="container">
      <div>
        <h1 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6">
          Form II Preview
        </h1>
      </div>

      <div className="flex gap-x-10">
        <div className="w-[100%] h-[500px] ">
          {pdfUrl && (
            <div>
              <iframe
                src={pdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                width="100%"
                height="500px"
                title="Application PDF"
              ></iframe>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-x-10 justify-center mb-28">
        <div className="w-[100%] h-[600px] ">
          <h2 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6 mt-9">
            Application Preview
          </h2>
          {snapshotPdfUrl && (
            <div>
              <iframe
                src={
                  snapshotPdfUrl +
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

      <div className="p-4 mt-6">
        <h3 className="text-2xl font-bold text-gray-500 mb-6">
          List of Submitted Documents
        </h3>
        <div className="pl-5">
          {formData?.requiredDocsForPesticidesFumigation &&
            fieldOrder.requiredDocsForPesticidesFumigation.map((fieldKey) => {
              const key = fieldKey as keyof RequiredDocsForPesticidesFumigation;
              const value = formData.requiredDocsForPesticidesFumigation[key];
              const label =
                labelMap.requiredDocsForPesticidesFumigation?.[key] || key;

              const displayValue = Array.isArray(value)
                ? value.map((doc) => doc.name).join(", ")
                : value || "N/A";

              return (
                <div key={key} className="text-lg flex flex-col mb-4">
                  <span className="text-gray-950 text-sm font-bold mb-1">
                    {label}
                  </span>
                  <span className="mt-1 text-md text-olms-primary-dark-cyan break-words">
                    {displayValue}
                  </span>
                </div>
              );
            })}
        </div>
      </div>

      <div className="flex justify-between mb-52 items-center">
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
