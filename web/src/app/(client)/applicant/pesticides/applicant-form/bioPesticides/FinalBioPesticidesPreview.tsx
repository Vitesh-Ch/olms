import { Button } from "@/components/ui/button";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesReqDocs } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesReqDocs.interface";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { generateFinalPreviewBioPesticide } from "@/actions/pdf-forms/pesticides/bioPesticides/generateFinalPreviewBioPesticide";
import { bioPesticidesPdfSnapshot } from "@/actions/pdf-forms/pesticides/bioPesticides/bioPesticidesSnapshot";

const fieldOrder: Record<keyof BioPesticidesFormData, string[]> = {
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
  firmDetails: ["firmName", "firmType", "idType", "idNumber"],
  manufacturingAddress: [
    "doorNo",
    "location",
    "vtc",
    "mmc",
    "district",
    "state",
    "pinCode",
  ],
  storageAddress: [
    "doorNo",
    "location",
    "vtc",
    "mmc",
    "district",
    "state",
    "pinCode",
  ],
  cibrcDetails: [
    "name",
    "registrationNo",
    "validity",
    "appcbOperations.formulationType",
    "appcbOperations.capacity",
    "appcbOperations.appcbCapacity",
    "appcbOperations.validity",
  ],
  applicantQualification: [
    "name",
    "designation",
    "qualification",
    "experience",
    "isQualified",
  ],
  chemistQualification: [
    "name",
    "designation",
    "qualification",
    "experience",
    "isQualified",
  ],
  responsiblePersonQualification: [
    "name",
    "designation",
    "qualification",
    "experience",
  ],
  microbialBioPesticides: [],

  botanicalBioPesticides: [],

  baculovirusesDetails: [],

  otherStateLicense: ["hasLicense", "licenses"],
  declarationDetails: ["name", "fatherName", "capacity", "attestedBy"],
  challanDetails: [
    "challanNo",
    "challanDate",
    "amount",
    "bank",
    "treasuryName",
    "location",
  ],
  bioRequiredDocs: [
    "formII",
    "gst",
    "pan",
    "feeDetails",
    "cibrcCertificate",
    "responsibleDaytoDayDocs",
    "responsiblePersonDocs",
    "appcbCertificate",
    "chemistBioData",
    "qualificationDocs",
    "affidavit",
    "md_undertaking",
    "doctorLetter",
    "statement",
  ],
  snapShot: [],
  pdf: []
};

const labelMap: Record<string, Record<string, string>> = {

  requiredDocs: {
    formII: "Declaration of the Applicant / Firm",
    gst: "Copy of GST",
    pan: "Copy of PAN Card",
    feeDetails: "Fee Paid Particulars",
    cibrcCertificate:
      "Attested copies of Registration Certificates of the products issued by CIB & RC",
    appcbCertificate:
      "Consent letter from A.P.P.C.B. i.e., Consent for Operation. (Not applicable for Bio-pesticides)",
    responsiblePersonDocs:
      "Authorization Letter of the person responsible for day-to-day administration with age, father’s name / husband’s name, designation, residential and official address with contact number",
    chemistBioData:
      "Authorization Letter of the person responsible for Legal Matters with age, father’s name / husband’s name, designation, residential and official address with contact number",
    staffBioData: "Bio-data of the Expert Staff (Chemist)",
    qualificationDocs: "Copy of Qualification Certificate",
    affidavit: "Affidavit of Expert Staff (Chemist) on NJS on worth of Rs.20/-",
    md_undertaking:
      "Undertaking of the M.D on N.J.S worth of Rs.20/- as per the Section 33 of Insecticides Act 1968.",
    doctorLetter: "Acceptance letter of Medical Doctor",
    statement:
      "Statement signed by the Authorized Signatory on the List of Machinery, Lab Equipment and infrastructural facilities available in the unit towards the products proposed for manufacturing as per Insecticides Act, 1968 & Chapter VIII of Insecticide Rules, 1971",
  },
  challanDetails: {
    challanNo: "Challan No",
    challanDate: "Challan Date",
    amount: "Amount",
    bank: "Bank",
    treasuryName: "Treasury Name",
    location: "Location",
  },
  microbialBioPesticides: {

  }
};
interface PreviewModalProps {
  onPrevious: () => void;
  onSign: () => void;
  type: string;
}
// Form handler mapping object

export function FinalBioPesticidePreview({
  onPrevious,
  onSign,
}: PreviewModalProps) {
  const [formData, setFormData] = useState<BioPesticidesFormData | null>(null);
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
      const response: FormPdfWithData = await generateFinalPreviewBioPesticide(
        id as string,
        accessToken,
      );
      const pesticidesManufacturingFormData: BioPesticidesFormData = JSON.parse(
        JSON.stringify(response.formData)
      );
      const pdfBytes = response.pdf;
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      setFormData(pesticidesManufacturingFormData);

      const snapshotPdfBytes =await  bioPesticidesPdfSnapshot(id as string, accessToken);
      const blob1 = new Blob([snapshotPdfBytes as unknown as Uint8Array], { type: "application/pdf" });
      const url1 = URL.createObjectURL(blob1);
      setSnapshotPdfUrl(url1)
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
          {formData?.bioRequiredDocs &&
            fieldOrder.bioRequiredDocs.map((fieldKey) => {
              const key = fieldKey as keyof BioPesticidesReqDocs;
              const value = formData.bioRequiredDocs[key];
              const label = labelMap.requiredDocs?.[key] || key;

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
