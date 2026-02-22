"use client";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/hooks/use-loading";

import { InsecticideFormData } from "@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface";

import { useApiErrorHandler } from "@/components/utils/error-handles";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { retailSnapshot } from "@/actions/pdf-forms/pesticides/retail/retailSnapShot";
import { retail } from "@/actions/pdf-forms/pesticides/retail/retail";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";

const fieldOrder: Record<keyof InsecticideFormData, string[]> = {
  applicantDetails: [
    "fullName",
    "fatherName",
    "age",
    "mobileNumber",
    "aadharNumber",
    "companyName",
    "gstNumber",
    "landLineNumber",
    "panNumber",
    "emailID",
  ],
  applicantAddress: [
    "doorNo",
    "location",
    "vtc",
    "mmc",
    "district",
    "state",
    "pinCode",
  ],
  insecticideFirmDetails: [
    "firmName",
    "concernName",
    "dealerType",
    "concernedPersonName",
    "aadharNumber",
    "concernAdharNumber",
    "address.doorNo",
    "address.location",
    "address.vtc",
    "address.mmc",
    "address.district",
    "address.state",
    "address.pinCode",
  ],
  stockedAddress: [
    // Assuming InsecticideAddress is similar to Address
    "doorNo",
    "location",
    "vtc",
    "mmc",
    "district",
    "state",
    "pinCode",
  ],
  insecticideApplicantQualification: [
    "name",
    "fatherName",
    "email",
    "designation",
    "qualification",
    "experience",
    "salesTurnOver",
    // Nested requiredDocs
    "requiredDocs.formII",
    "requiredDocs.declaration",
  ],
  partnerDetails: [
    "name",
    "mobileNumber",
    "fatherName",
    "email",
    "aadharNumber",
    // Nested address
    "address.doorNo",
    "address.location",
    "address.vtc",
    "address.mmc",
    "address.district",
    "address.state",
    "address.pinCode",
    // Nested photo and requiredDocs
    "photo",
    "requiredDocs.formII",
    "requiredDocs.declaration",
  ],
  insecticideResponsiblePerson: [
    // Nested responsiblePerson
    "responsiblePerson.name",
    "responsiblePerson.fatherName",
    "responsiblePerson.age",
    "responsiblePerson.mobileNumber",
    "responsiblePerson.aadharNumber",
    "responsiblePerson.email",
    "responsiblePerson.designation",
    "responsiblePerson.qualification",
    // Nested responsiblePerson.address
    "responsiblePerson.address.doorNo",
    "responsiblePerson.address.location",
    "responsiblePerson.address.vtc",
    "responsiblePerson.address.mmc",
    "responsiblePerson.address.district",
    "responsiblePerson.address.state",
    "responsiblePerson.address.pinCode",
    // Nested presentAddress
    "presentAddress.doorNo",
    "presentAddress.location",
    "presentAddress.vtc",
    "presentAddress.mmc",
    "presentAddress.district",
    "presentAddress.state",
    "presentAddress.pinCode",
    // Nested permanantAddress
    "permanantAddress.doorNo",
    "permanantAddress.location",
    "permanantAddress.vtc",
    "permanantAddress.mmc",
    "permanantAddress.district",
    "permanantAddress.state",
    "permanantAddress.pinCode",
    // Checkbox fields
    "isSameAsPresentAddress",
    "isSameAsApplicant",
    // Nested documents
    "applicantPhoto",
    "qualificationCertificate",
    "photo",
  ],
  salePointAddress: [
    // Nested address
    "address.doorNo",
    "address.location",
    "address.vtc",
    "address.mmc",
    "address.district",
    "address.state",
    "address.pinCode",
    // Other fields
    "salePointType",
    "photo",
  ],
  godownAddress: [
    // Assuming InsecticideAddress is similar to Address
    "doorNo",
    "location",
    "vtc",
    "mmc",
    "district",
    "state",
    "pinCode",
  ],
  challanDetails: [
    "challanNo",
    "challanDate",
    "amount",
    "bank",
    "treasuryName",
    "location",
  ],
  insecticideRequiredDocs: [
    "formII",
    "declaration",
    "salePointDoc",
    "godownDoc",
  ],
};

const labelMap: Record<string, Record<string, string>> = {
  insecticideRequiredDocs: {
    formII: "Application in Form – II for Grant of license",
    declaration:
      "Declaration by the Applicant/Dealer about no food articles are stored in the premises of sale point/godown",
    salePointDoc:
      "Ownership Document / Rental Agreement for Sale / Sale Deed of Sale Point",
    godownDoc:
      "Ownership Document / Rental Agreement for Sale / Sale Deed of Godown",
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

export function InsecticidelicensePreview({
  onPrevious,
  onSign,
}: PreviewModalProps) {
  const [formData, setFormData] = useState<InsecticideFormData | null>(null);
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
      const response: FormPdfWithData = await retail(id as string, accessToken);
      const insecticideFormData: InsecticideFormData = JSON.parse(
        JSON.stringify(response.formData)
      );
      const pdfurl1 = handleUrl(response.pdf);
      setPdfUrl(pdfurl1);
      const snapshotBytes = await retailSnapshot(id as string, accessToken);
      const snapShotUrl = handleUrl(snapshotBytes);
      setSnapshotPdfUrl(snapShotUrl);
      setFormData(insecticideFormData);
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
          FORM II PREVIEW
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
          {formData?.insecticideRequiredDocs &&
            fieldOrder.insecticideRequiredDocs
              .filter((fieldKey) => fieldKey !== "formII") // 👈 Exclude 'formII'
              .map((fieldKey) => {
                const key =
                  fieldKey as keyof InsecticideFormData["insecticideRequiredDocs"];
                const value = formData.insecticideRequiredDocs[key];
                const label = labelMap.insecticideRequiredDocs?.[key] || key;

                const displayValue = Array.isArray(value)
                  ? value.map((doc) => doc.name).join(", ")
                  : value || "N/A";

                return (
                  <div key={key} className="text-lg flex flex-col mb-4">
                    <span className="text-gray-950 text-sm font-bold mb-1">
                      {label}
                    </span>
                    <span className="mt-1 text-md text-olms-primary-dark-cyan break-words">
                      {displayValue.toString()}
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
