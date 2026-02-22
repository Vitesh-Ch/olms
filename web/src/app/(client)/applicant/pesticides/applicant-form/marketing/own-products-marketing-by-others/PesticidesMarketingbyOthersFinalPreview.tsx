
import { generatePesticidesMarketingByOthersFinalPreview } from "@/actions/pdf-forms/pesticides/marketing/marketingbyothersFinalPreview";
import { pesticidesMarketingByOthersPdfSnapshot } from "@/actions/pdf-forms/pesticides/marketing/marketingByOthersSnapshot";
import { Button } from "@/components/ui/button";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { PesticidesFormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { PesticideMarketingByOthersFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface";
import { PesticideMarketingByOthersRequiredDocs, OtherMarketersRequiredDocs } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersRequiredDocs.interface";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { CoMarketingRequiredDocs, OwnOtherMarketingRequiredDocs } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingRequiredDocs";
import React, { useCallback, useEffect, useState } from "react";

const fieldOrder: Record<keyof PesticideMarketingByOthersFormData, string[]> = {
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
    mainManufacturingUnitWithinAp: [
        "firmName",
        "firmStatus",
        "name",
        "address",
        "licenseNo",
        "dateofIssue",
        "validity",
        "validUpto",
        "licenseAuthority",
        "licenseAuthorityAddress",
    ],
    manufacturingUnitWithinAp: [
        "firmName",
        "firmStatus",
        "name",
        "address",
        "licenseNo",
        "dateofIssue",
        "validity",
        "validUpto",
        "licenseAuthority",
        "licenseAuthorityAddress",
    ],
    manufacturingUnitsOtherThanAp: [
        "firmName",
        "firmStatus",
        "name",
        "licenseNo",
        "dateofIssue",
        "validity",
        "validUpto",
        "licenseAuthority",
        "licenseAuthorityAddress",
    ],
    coMarketingbyOthersManufacturingUnit: [
        "firmName",
        "firmStatus",
        "name",
        "licenseNo",
        "dateofIssue",
        "validity",
        "licenseAuthority",
        "licenseAuthorityAddress",
    ],
    distributors: [
        "distributorName",
        "sourceAddress",
        "licenseNo",
        "validity",
        "validUpto",
        "addressPremises",
        "districtsForSupply",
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
    responsibleQualityPerson: [
        "name",
        "age",
        "fatherName",
        "designation",
        "residentialAddress",
        "postalAddress",
        "mobileNumber",
        "aadhaarNumber",
        "responsibleFor",
        "qualification",
    ],
    responsibleDayToDayPerson: [
        "name",
        "age",
        "fatherName",
        "designation",
        "residentialAddress",
        "postalAddress",
        "mobileNumber",
        "aadhaarNumber",
        "responsibleFor",
        "qualification",
    ],
    responsibleAuthorizedPerson: [
        "name",
        "age",
        "fatherName",
        "designation",
        "residentialAddress",
        "postalAddress",
        "mobileNumber",
        "aadhaarNumber",
        "responsibleFor",
        "qualification",
    ],
    marketingByOthersRequiredDocs: [
        "ownMarketingByOtherDocs.requestLetter",
        "ownMarketingByOtherDocs.formIII",
        "ownMarketingByOtherDocs.affidavit",
        "ownMarketingByOtherDocs.undertakingDocs",
        "ownMarketingByOtherDocs.resolutionCopy",
        "ownMarketingByOtherDocs.responsiblePersonDocs",
        "ownMarketingByOtherDocs.authorizedPersonDocs",
        "ownMarketingByOtherDocs.nonOffenceCertificate",
        "ownMarketingByOtherDocs.qualityPerformanceCertificate",
        "ownMarketingByOtherDocs.cibrcDocs",
        "ownMarketingByOtherDocs.leaflets",
        "ownMarketingByOtherDocs.addressOfOffice",
        "ownMarketingByOtherDocs.declaration",
        "ownMarketingByOtherDocs.districtLicense",
        "coMarketingByOthersDocs.coMarketingRequestLetter",
        "coMarketingByOthersDocs.coMarketingformIII",
        "coMarketingByOthersDocs.coMarketingEndorsement",
        "coMarketingByOthersDocs.coMarketingAgreement",
        "coMarketingByOthersDocs.coMarketingChemistAffidavit",
        "coMarketingByOthersDocs.coMarketingUndertakingDocs",
        "coMarketingByOthersDocs.coMarketingQualityCert",
        "coMarketingByOthersDocs.coMarketingCIBRCCert",
        "coMarketingByOthersDocs.coMarketingLeaflets",
        "otherMarketersDocs.marketersOthersformIII",
        "otherMarketersDocs.marketersEndorsement",
        "otherMarketersDocs.marketersAgreement",
        "otherMarketersDocs.marketersLeaflets",
        "otherMarketersDocs.marketersPC",
        "otherMarketersDocs.otherMarketersPL",
    ],
    saleAddress: [],
    marketerDetails: [],
    snapShot: [],
    pdfs: [],
    isDristubutorExists: [],
    isCoMarketing: [],
    challanDetails: [],
    licenseDoc: [],
    eSigned: [],
    remarks: [],
    legacyId: []
};

const labelMap: Record<string, Record<string, string>> = {
  marketingByOthersRequiredDocs: {
    "ownMarketingByOtherDocs.requestLetter":
      "Letter requesting for approval of principal certificates",
    "ownMarketingByOtherDocs.formIII": "Copy of manufacturing license in Form-III",
    "ownMarketingByOtherDocs.affidavit":
      "Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-",
    "ownMarketingByOtherDocs.undertakingDocs":
      "An Undertaking from the M.D / Director for the Chemist as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-",
    "ownMarketingByOtherDocs.resolutionCopy":
      "Copy of resolution of the Board of Directors or Partners as the case may be in case of limited company or Partnership authorizing a person to represent on the behalf of firm",
    "ownMarketingByOtherDocs.responsiblePersonDocs":
      "Name and address of the person responsible for day-to-day administration in A.P along with Mobile No. and email ID",
    "ownMarketingByOtherDocs.authorizedPersonDocs":
      "Name and address of the person authorized to sign on principal certificates duly attested by M.D / Director etc., along with name, father’s name, age and designation and specimen signature",
    "ownMarketingByOtherDocs.monthlySalesReport":
      "Monthly Sales and Stock particulars",
    "ownMarketingByOtherDocs.nonOffenceCertificate":
      "Letter stating that they have not committed any offence under the Insecticide Act 1968 / Rules 1971, anywhere in the country during the last three years",
    "ownMarketingByOtherDocs.qualityPerformanceCertificate":
      "Quality Performance Certificate for the last one years",
    "ownMarketingByOtherDocs.cibrcDocs":
      "Attested copies of Registration Certificates issued by CIB &RC in full shape",
    "ownMarketingByOtherDocs.leaflets": "Product labels / leaflets",
    "ownMarketingByOtherDocs.addressOfOffice":
      "Addresses of office and sale depot in A.P with details of person in charges of sale depot",
    "ownMarketingByOtherDocs.declaration":
      "Declaration by the Proprietor / Partnership Deed / Memorandum of Articles / Board of Directors",
    "ownMarketingByOtherDocs.districtLicense": "District Pesticide License",
    "coMarketingByOthersDocs.coMarketingRequestLetter":
      "Letter requesting approval for co-marketing",
    "coMarketingByOthersDocs.coMarketingformIII":
      "Copy of co-marketing manufacturing license in Form-III",
    "coMarketingByOthersDocs.coMarketingEndorsement":
      "Marketing Endorsement letter for co-marketing agreement",
    "coMarketingByOthersDocs.coMarketingAgreement":
      "Copy of co-marketing agreement",
    "coMarketingByOthersDocs.coMarketingChemistAffidavit":
      "Affidavit from the chemist responsible for quality control in co-marketing, on N.J.S worth Rs.20/-",
    "coMarketingByOthersDocs.coMarketingUndertakingDocs":
      "Undertaking for co-marketing from the M.D./Director, on N.J.S worth Rs.20/-",
    "coMarketingByOthersDocs.coMarketingQualityCert":
      "Quality performance certificate for co-marketing products for the last year",
    "coMarketingByOthersDocs.coMarketingCIBRCCert":
      "Attested copies of CIB&RC Registration Certificates for co-marketing products",
    "coMarketingByOthersDocs.coMarketingLeaflets":
      "Product labels or leaflets for co-marketing products",
    "otherMarketersDocs.marketersOthersformIII":
      "Copy of manufacturing license in Form-III for other marketers",
    "otherMarketersDocs.marketersEndorsement":
      "Marketing Endorsement letter for other marketers",
    "otherMarketersDocs.marketersAgreement":
      "Copy of agreement with other marketers",
    "otherMarketersDocs.marketersLeaflets":
      "Product labels or leaflets for other marketers",
    "otherMarketersDocs.marketersPC":
      "Principal Certificates for other marketers",
    "otherMarketersDocs.otherMarketersPL":
      "Other Marketers Product License Documents",
  },
};

interface PreviewModalProps {
  onPrevious: () => void;
  onSign: () => void;
}

const handlePdfUrl = (pdfBytes: Uint8Array) => {
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  return url;
};

const isValidUnit = (unit: any): boolean => {
  const requiredFields = [
    "name",
    "firmName",
    "licenseNo",
    "validity",
    "licenseAuthority",
  ];
  return requiredFields.every(
    (field) => unit[field] && unit[field].toString().trim() !== ""
  );
};

export function FinalPesticidesMarketingByOthersPreview({
  onPrevious,
  onSign,
}: PreviewModalProps) {
  const [formData, setFormData] = useState<PesticideMarketingByOthersFormData | null>(
    null
  );
  const [pcPdfUrl, setPCPdfUrl] = useState<string | null>(null);
  const [mePdfUrl, setMEPdfUrl] = useState<string | null>(null);
  const [annxPdfUrl, setANNXPdfUrl] = useState<string | null>(null);
  const [snapshotPdfUrl, setSnapshotPdfUrl] = useState<string | null>(null);
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const { id } = useParams<{ id: string }>();
  const handleApiError = useApiErrorHandler();

  const hasOwnMarketing =
    Array.isArray(formData?.manufacturingUnitWithinAp) &&
    formData?.manufacturingUnitWithinAp.some(isValidUnit);
  const hasCoMarketing =
    Array.isArray(formData?.coMarketingbyOthersManufacturingUnit) &&
    formData?.coMarketingbyOthersManufacturingUnit.some(isValidUnit);

  const fetchData = useCallback(async () => {
    try {
      showLoading();
      const response: PesticidesFormPdfWithData =
        await generatePesticidesMarketingByOthersFinalPreview(id as string, accessToken);
      const pesticidesManufacturingFormData: PesticideMarketingByOthersFormData =
        JSON.parse(JSON.stringify(response.formData));
      const pdfs = response.pdfs;
      const pcPdf = pdfs.find((pdf) => pdf.formName === "pc");
      const mePdf = pdfs.find((pdf) => pdf.formName === "market");
      const annxPdf = pdfs.find((pdf) => pdf.formName === "annexure");
      const pcurl = handlePdfUrl(pcPdf?.pdf as Uint8Array);
      const meurl = handlePdfUrl(mePdf?.pdf as Uint8Array);
      const anxurl = handlePdfUrl(annxPdf?.pdf as Uint8Array);

      setPCPdfUrl(pcurl);
      setMEPdfUrl(meurl);
      setANNXPdfUrl(anxurl);
      setFormData(pesticidesManufacturingFormData);
      const snapShot = await pesticidesMarketingByOthersPdfSnapshot(id as string, accessToken);
      const snapshoturl = handlePdfUrl(snapShot as unknown as Uint8Array);
      setSnapshotPdfUrl(snapshoturl);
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

  const formatStringValue = (value: string): string => {
    if (value === "PROPRIETORSHIP") return "Proprietory";
    return value.replace(/_/g, " ");
  };

  return (
    <div className="container">
      <div>
        <h1 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6">
          Form Preview
        </h1>
      </div>
      {/* Principal Certificate Preview Section */}
      <div className="flex justify-center w-full">
        <div className="w-[80%]">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Principal Certificate Preview
          </h2>
          <div className="h-[500px] flex justify-center items-center border-2 border-gray-200 rounded-lg">
            {pcPdfUrl && (
              <div className="w-full h-full">
                <iframe
                  src={pcPdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                  className="w-full h-full rounded-lg"
                  title="Principal Certificate PDF"
                ></iframe>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Marketing Endorsement Preview Section */}
      <div className="flex justify-center w-full">
        <div className="w-[80%]">
          <h2 className="text-xl font-semibold text-gray-700 mb-4 mt-9">
            Marketing Endorsement Preview
          </h2>
          <div className="h-[500px] flex justify-center items-center border-2 border-gray-200 rounded-lg">
            {mePdfUrl && (
              <div className="w-full h-full">
                <iframe
                  src={mePdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                  className="w-full h-full rounded-lg"
                  title="Marketing Endorsement PDF"
                ></iframe>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Annexure Preview Section */}
      <div className="flex justify-center w-full">
        <div className="w-[80%]">
          <h2 className="text-xl font-semibold text-gray-700 mb-4 mt-9">
            Annexure Preview
          </h2>
          <div className="h-[500px] flex justify-center items-center border-2 border-gray-200 rounded-lg">
            {annxPdfUrl && (
              <div className="w-full h-full">
                <iframe
                  src={annxPdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                  className="w-full h-full rounded-lg"
                  title="Annexure PDF"
                ></iframe>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Snapshot Preview Section */}
      <div className="flex justify-center w-full">
        <div className="w-[80%]">
          <h2 className="text-xl font-semibold text-gray-700 mb-4 mt-9">
            Application Preview
          </h2>
          <div className="h-[500px] flex justify-center items-center border-2 border-gray-200 rounded-lg">
            {snapshotPdfUrl && (
              <div className="w-full h-full">
                <iframe
                  src={snapshotPdfUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                  className="w-full h-full rounded-lg"
                  title="Application Snapshot PDF"
                ></iframe>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 mt-6">
        <h3 className="text-2xl font-bold text-gray-500 mb-6">
          List of Submitted Documents
        </h3>
        <div className="pl-5">
          {formData?.marketingByOthersRequiredDocs && (
            <>
              {hasOwnMarketing && (
                <div className="mb-8">
                  <h4 className="text-xl font-semibold text-gray-700 mb-4">
                    Own Marketing Documents
                  </h4>
                  {fieldOrder.marketingByOthersRequiredDocs
                    .filter((key) => key.startsWith("ownMarketingByOtherDocs"))
                    .map((fieldKey) => {
                      const key = fieldKey.replace("ownMarketingByOtherDocs.", "");
                      const value =
                        formData.marketingByOthersRequiredDocs.ownMarketingByOtherDocs?.[
                          key as keyof OwnOtherMarketingRequiredDocs
                        ];
                      const label =
                        labelMap.marketingByOthersRequiredDocs[fieldKey] || key;
                      const displayValue = Array.isArray(value)
                        ? value.map((doc) => doc.name).join(", ") || "N/A"
                        : "N/A";

                      return (
                        <div key={fieldKey} className="text-lg flex flex-col mb-4">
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
              )}
              {hasCoMarketing && (
                <div className="mb-8">
                  <h4 className="text-xl font-semibold text-gray-700 mb-4">
                    Co-Marketing by Others Documents
                  </h4>
                  {fieldOrder.marketingByOthersRequiredDocs
                    .filter((key) => key.startsWith("coMarketingByOthersDocs"))
                    .map((fieldKey) => {
                      const key = fieldKey.replace("coMarketingByOthersDocs.", "");
                      const value =
                        formData.marketingByOthersRequiredDocs.coMarketingByOthersDocs?.[
                          key as keyof CoMarketingRequiredDocs
                        ];
                      const label =
                        labelMap.marketingByOthersRequiredDocs[fieldKey] || key;
                      const displayValue = Array.isArray(value)
                        ? value.map((doc) => doc.name).join(", ") || "N/A"
                        : "N/A";

                      return (
                        <div key={fieldKey} className="text-lg flex flex-col mb-4">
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
              )}
                <div className="mb-8">
                  <h4 className="text-xl font-semibold text-gray-700 mb-4">
                    Other Marketers Documents
                  </h4>
                  {fieldOrder.marketingByOthersRequiredDocs
                    .filter((key) => key.startsWith("otherMarketersDocs"))
                    .map((fieldKey) => {
                      const key = fieldKey.replace("otherMarketersDocs.", "");
                      const value =
                        formData.marketingByOthersRequiredDocs.otherMarketersDocs?.[
                          key as keyof OtherMarketersRequiredDocs
                        ];
                      const label =
                        labelMap.marketingByOthersRequiredDocs[fieldKey] || key;
                      const displayValue = Array.isArray(value)
                        ? value.map((doc) => doc.name).join(", ") || "N/A"
                        : "N/A";

                      return (
                        <div key={fieldKey} className="text-lg flex flex-col mb-4">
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
              {!hasOwnMarketing && !hasCoMarketing  && (
                <p className="text-gray-600">
                  No manufacturing units selected. No documents available.
                </p>
              )}
            </>
          )}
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
