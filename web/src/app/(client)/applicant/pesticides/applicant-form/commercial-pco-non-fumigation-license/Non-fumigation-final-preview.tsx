import { Button } from "@/components/ui/button";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import {
  getDistrictName,
  getMandalName,
  getVillageName,
} from "@/components/utils/helpers";
import { useLoading } from "@/hooks/use-loading";

import { pesticidesHouseholdPdfSnapshot } from "@/actions/pdf-forms/pesticides/district/householdSnapshot";
import { Text } from "@/components/ui/typography";
import { NonFumigationApplication } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface";
import { NonFumigationFormData } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface";
import { NonFumigationRequiredDocs } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationRequiredDocs.interface";
import { Crop } from "@/sharedutilities/enum/crop";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { generatePesticidesHouseholdFinalPreview } from "@/actions/pdf-forms/pesticides/district/householdFinalPreviewPdf";

const sectionHeadings: Record<string, string> = {
  applicantDetails: "Applicant Details",
  applicantAddress: "Address of The Applicant",
  nonFumigationFirmDetails: "Firm Details",
  premisesAddress: "Address of the Premises",
  // salePointAddress?: "sale point " // added for legacy
  nonFumigationPremisesDoc: "Premises Document",
  nonFumigationoperatorTraningDetails: "Operator Training Details",
  nonFumigationAddressOfPremises: "Address of the Premises",
  photoOfShop: "Shop Photo",
  responsiblePerson: "Responsible Person",
  safteyEpquipmemtDocument: "Safety Equipment Document",
  nonFumigationInsecticideDetails: "Insecticide Details",
  nonFumigationExistingStockParticulars: "Existing Stock Particulars",
  declarationDetailsnonFumigation: "Declaration Details",
  challanDetails: "Challan Details",
  nonFumigationRequiredDocs: "Required Documents",
};

const sectionOrder: (keyof NonFumigationFormData)[] = [
  "applicantDetails",
  "applicantAddress",
  "nonFumigationFirmDetails",
  "premisesAddress",
  "nonFumigationPremisesDoc",
  "nonFumigationoperatorTraningDetails",
  "nonFumigationAddressOfPremises",
  "photoOfShop",
  "responsiblePerson",
  "safteyEpquipmemtDocument",
  "nonFumigationInsecticideDetails",
  "nonFumigationExistingStockParticulars",
  "declarationDetailsnonFumigation",
  "challanDetails",
  "nonFumigationRequiredDocs",
];

const fieldOrder: Record<keyof NonFumigationFormData, string[]> = {
  applicantDetails: [
    "fullName",
    "fatherName",
    "age",
    "mobileNumber",
    "alternateMobileNumber",
    "aadharNumber",
    "gstNumber",
    "panNumber",
    "emailID",
  ],
  applicantAddress: ["doorNo", "vtc", "mmc", "district", "state", "pinCode"],
  nonFumigationFirmDetails: ["idNumber", "firmName", "firmType", "idType"],
  premisesAddress: ["doorNo", "vtc", "mmc", "district", "state", "pinCode"],
  nonFumigationPremisesDoc: ["documentType", "documentNumber", "documentFile"],
  nonFumigationoperatorTraningDetails: [
    "nameOfOperator",
    "nameOfTrainig",
    "durationOfTraining",
    "certificateAwardedDate",
    "trainingCertificate",
    "bioDataCertificate",
    "appointmentLetter",
    "affidavitOperatorDoc",
  ],
  nonFumigationAddressOfPremises: [
    "doorNo",
    "vtc",
    "mmc",
    "district",
    "state",
    "pinCode",
  ],
  photoOfShop: ["photo"],

  responsiblePerson: [
    "nameOfPerson",
    "age",
    "designation",
    "qualification",
    "personPhoto",
    "reqDocs",
    "aadharNumber",
    "mobileNumber",
  ],
  safteyEpquipmemtDocument: ["documentType", "documentNumber", "documentFile"],
  nonFumigationInsecticideDetails: [
    "nameOfInsecticide",
    "nameOfManufacturer",
    "EndorsementCertificate",
    "dateOfIssue",
    "dateOfValidity",
    "cibrcNumber",
    "uploadDoc",
  ],
  nonFumigationExistingStockParticulars: [
    "documentType",
    "documentNumber",
    "documentFile",
  ],
  declarationDetailsnonFumigation: [
    "name",
    "fatherName",
    "capacity",
    "attestedBy",
  ],
  challanDetails: [
    "challanNo",
    "challanDate",
    "amount",
    "bank",
    "treasuryName",
    "location",
  ],
  nonFumigationRequiredDocs: [
    "requestLetter",
    "leaseAgreement",
    "additionalGodownAgreement",
    "copyOfGST",
    "panAadhaarCard",
    // "trainingCertificate",
    // "routeMap",
    // "biodataQualification",
    // "authorizationLetter",
    // "pestControlAffidavit",
    // "leaseAgreement",
    // "personResponsibleAffidavit",
    // "safetyStatement",
    "principalCertificates",
    // "existingStock",
    "otherStateLicenses",
    // "feeParticulars",
    "declaration",
    // "formII",
  ],
  snapShot: [],
  salePointAddress: [],
  pdf: [],
};

const labelMap: Record<string, Record<string, string>> = {
  applicantDetails: {
    fullName: "Full name of the applicant",
    fatherName: "Father's name",
    age: "Age",
    mobileNumber: "Mobile number",
    alternateMobileNumber: "Alternate mobile number",
    aadharNumber: "Aadhar number",
    gstNumber: "GST number",
    panNumber: "PAN number",
    emailID: "Email ID",
  },
  applicantAddress: {
    doorNo: "Door number",
    vtc: "Village/Town/City",
    mmc: "Municipality/Mandal/Corporation",
    district: "District",
    state: "State",
    pinCode: "Pin code",
  },
  nonFumigationFirmDetails: {
    idNumber: "ID number",
    firmName: "Firm name",
    firmType: "Firm type",
    idType: "ID type",
  },
  premisesAddress: {
    doorNo: "Door number",
    vtc: "Village/Town/City",
    mmc: "Municipality/Mandal/Corporation",
    district: "District",
    state: "State",
    pinCode: "Pin code",
  },
  nonFumigationPremisesDoc: {
    documentType: "Document type",
    documentNumber: "Document number",
    documentFile: "Document file",
  },
  nonFumigationoperatorTraningDetails: {
    nameOfOperator: "Name of operator",
    nameOfTrainig: "Name of training",
    durationOfTraining: "Duration of training",
    certificateAwardedDate: "Certificate awarded date",
    trainingCertificate: "Training certificate",
    bioDataCertificate: "Bio-data certificate",
    appointmentLetter: "Appointment letter",
    affidavitOperatorDoc: "Affidavit operator document",
  },
  nonFumigationAddressOfPremises: {
    doorNo: "Door number",
    vtc: "Village/Town/City",
    mmc: "Municipality/Mandal/Corporation",
    district: "District",
    state: "State",
    pinCode: "Pin code",
  },
  photoOfShop: {
    photo: "Photo of shop",
  },
  responsiblePerson: {
    nameOfPerson: "Name of responsible person",
    age: "Age",
    designation: "Designation",
    qualification: "Qualification",
    personPhoto: "Person's photo",
    reqDocs: "Required documents",
    aadharNumber: "Aadhar number",
    mobileNumber: "Mobile number",
  },
  safteyEpquipmemtDocument: {
    documentType: "Document type",
    documentNumber: "Document number",
    documentFile: "Document file",
  },
  nonFumigationInsecticideDetails: {
    nameOfInsecticide: "Name of insecticide",
    nameOfManufacturer: "Name of manufacturer",
    EndorsementCertificate: "Endorsement certificate",
    dateOfIssue: "Date of issue",
    dateOfValidity: "Date of validity",
    validityType: "Validity type",
    cibrcNumber: "CIBRC number",
    uploadDoc: "Upload document",
  },
  nonFumigationExistingStockParticulars: {
    documentType: "Document type",
    documentNumber: "Document number",
    documentFile: "Document file",
  },
  declarationDetailsnonFumigation: {
    name: "Name",
    fatherName: "Father's name",
    capacity: "Capacity",
    attestedBy: "Attested by",
  },
  challanDetails: {
    challanNo: "Challan number",
    challanDate: "Challan date",
    amount: "Amount",
    bank: "Bank",
    treasuryName: "Treasury name",
    location: "Location",
  },
  nonFumigationRequiredDocs: {
    requestLetter: "Request Letter",
    leaseAgreement:
      "Rent agreement of Sale/Storage Point",
    additionalGodownAgreement:
      "Rent agreement of Addition of Godown(optional)",
    copyOfGST: "Copy of GST",
    panAadhaarCard: "Copy of PAN and Aadhaar Card",
    // trainingCertificate:
    //   "Training Certificate for a minimum 15 days from Central Food Technological Research Institute (CFTRI, Mysore) / Indian Grain Storage Management & Research Institute (IGMRI, Hapur) / National Plant Protection Training Institute (NIPHM, Hyderabad)",
    // routeMap: "Route Map of the firm",
    // biodataQualification:
    //   "Biodata and Qualification Certificate of the Pest Control Operator",
    // authorizationLetter:
    //   "Authorization / Appointment Letter of the Pest Control Operator",
    // // pestControlAffidavit:
    // //   "Affidavit of the Pest Control Operator on NJS on worth of Rs.20/-",
    // leaseAgreement: "Ownership / Lease Agreement for office cum stock point",
    // personResponsibleAffidavit:
    //   "Copy of Affidavit of the Person Responsible for Day to Day Administration & Legal Matters on NJS on worth of Rs.20/-.",
    // safetyStatement:
    //   "Signed Copy of Statement on Safety Equipment, antidotes, and essential facilities",
    principalCertificates: "Copies of the Principal Certificates",
    // existingStock:
    //   "Copy of Statement showing existing stock particulars of insecticides used for Pest Control Operations",
    otherStateLicenses:
      "Signed Statement on details of Licenses obtained in other States",
    // feeParticulars: "Copy of Fee Particulars paid (Rs.1000/- per location)",
    declaration: "Copy of Declaration of the Applicant / Firm",
    // formII: "Signed Copy of Form II",
  },
};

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

const handleUrl = (pdfBytes: Uint8Array) => {
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  return url;
};
export function FinalFormPreview({
  onPrevious,
  onSign,
  applicationData,
}: {
  onPrevious: () => void;
  onSign: () => void;
  applicationData: NonFumigationApplication;
}) {
  const [formData, setFormData] = useState<NonFumigationFormData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [snapShotPdfUrl, setSnapShotPdfUrl] = useState<string | null>(null);

  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const { id } = useParams<{ id: string }>();
  const handleApiError = useApiErrorHandler();

  const fetchData = useCallback(async () => {
    try {
      showLoading();
      const response: FormPdfWithData =
        await generatePesticidesHouseholdFinalPreview(
          id as string,
          accessToken
        );
      const nonFumigationFormData: NonFumigationFormData = JSON.parse(
        JSON.stringify(response.formData)
      );
      const pdfurl1 = handleUrl(response.pdf);
      setPdfUrl(pdfurl1);
      const snapshotBytes = await pesticidesHouseholdPdfSnapshot(
        id as string,
        accessToken
      );
      const snapShotUrl = handleUrl(snapshotBytes);
      setSnapShotPdfUrl(snapShotUrl);
      setFormData(nonFumigationFormData);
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

  function getNestedValue(
    obj: any,
    path: string,
    outSideStatus: boolean = false
  ) {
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

      value = !outSideStatus
        ? getVillageName(distCode, mandalCode, value)
        : value;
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
      throw new Error("Invalid date provided to formatDate");
    }

    const day = String(validDate.getDate()).padStart(2, "0");
    const month = String(validDate.getMonth() + 1).padStart(2, "0");
    const year = validDate.getFullYear();

    return `${day}-${month}-${year}`;
  };

  const formatStringValue = (value: string): string => {
    if (value === "PROPRIETORSHIP") return "Proprietory";
    return value.replace(/_/g, " ");
  };

  const formatCropValue = (value: Crop[]): string => {
    let formattedCropName = "";
    value.forEach((crop: Crop) => {
      formattedCropName += formatStringValue(crop.toString()) + ", ";
    });
    return formattedCropName;
  };

  return (
    <div className="container">
      <div>
        <h1 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6">
          Non-Fumigation License Preview
        </h1>
      </div>

      <div className="flex justify-center">
        <div className="w-[100%] h-[600px]">
          {pdfUrl && (
            <div>
              <iframe
                src={pdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                width="100%"
                height="600px"
                title="Signed PDF"
              ></iframe>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center mb-28">
        <div className="w-[100%] h-[600px]">
          <h2 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6 mt-9">
            Application Preview
          </h2>
          {snapShotPdfUrl && (
            <div>
              <iframe
                src={snapShotPdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                width="100%"
                height="600px"
                title="Snapshot PDF"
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
          {formData?.nonFumigationRequiredDocs &&
            fieldOrder.nonFumigationRequiredDocs.map((fieldKey) => {
              const key =
                fieldKey as keyof NonFumigationFormData["nonFumigationRequiredDocs"];
              const value = formData.nonFumigationRequiredDocs[key];
              const label = labelMap.nonFumigationRequiredDocs?.[key] || key;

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