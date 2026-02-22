import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Level } from "@/sharedutilities/enum/level";
import { PesticidesApplication } from "@/sharedinterfaces/seeds/seedsTypes";
import { PesticidesRenewalFormData, RequiredDocsPesticidesRenewal } from "@/sharedinterfaces/pesticides/renewal/pesticidesRenewalApplication";


const docsFieldOrder: (keyof RequiredDocsPesticidesRenewal)[] = [
    "uploadFormAWithSignature",
    "requestLetterFirm",
    "originalSeedLicense",
    "proofOfOwnership",
    "bioDataPersonResponsible",
    "nominationOfAuthorized",
    "copyOfSelfDeclaration",
    "detailsOfProcessingFacility",
    "latestFormD",
    "inspectionReport",
    "otherDocs",
];



const docsLabelMap: Record<string, Record<string, string>> = {
    rerequiredDocs: {
        uploadFormAWithSignature: "Upload Form – C with Signature",
        requestLetterFirm: "Request Letter of the Firm",
        originalSeedLicense: "Original Seed License",
        latestFormD: "Latest Form-D for the last one year",
        selfCertifiedNonConviction: "Self certified latest Non Conviction Certificate stating that the applicant has not been convicted under the EC Act, 1955 or any order issued thereunder within three years preceding the date of application.",
        bioDataPersonResponsible: "Bio-data of person responsible for legal correspondence on a non-judicial stamp paper of not less than Rs.100/-",
        nominationOfAuthorized: "Nomination of authorized signatory of person responsible for day-to-day administration on a non-judicial stamp paper of not less than Rs.100/-",
        copyOfSelfDeclaration: "Copy of Self declaration of Proprietorship/ Partnership/ memorandum of articles of association/ if Registered Limited Company/ Registered Societies/ Cooperatives/ Federations → By laws are to be furnished.",
        proofOfOwnership: "Proof of Ownership/ Lease agreement if on a non-judicial stamp paper of not less than Rs.100/-",
        detailsOfProcessingFacility: "Details of processing facility",
        seedProductionPlan: "Details of Farmer wise, variety wise and district wise seed production plan",
        districtWiseMarketPlan: "District wise Market plan.",
        latestAuthenticCopies: "Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/ Foundation seed for Notified Varieties.",
        inspectionReport: "Inspection report of Seed Inspector for office/ sale/ storage/processing/ packing premises.",
        otherDocs: "Other documents if any relevant to Clause 5 of SCO,1983."
    }
};


export function PesticidesRenewalFormIIISignedPreview({
    onNext,
    onPrevious,
    level,
    pesticidesRenewalData
}: {
    onNext: () => void;
    onPrevious: () => void;
    level: Level,
    pesticidesRenewalData: PesticidesApplication
}) {
    const [pesticidesFormData, setPesticidesFormData] = useState<PesticidesRenewalFormData>();
    const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
    const searchParams = useSearchParams();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? "";
    const { showLoading, hideLoading } = useLoading();
    const id = searchParams.get("id");

    useEffect(() => {
        const fetchFile = async () => {
            let fileName;
            if (id && accessToken && pesticidesRenewalData) {
                setPesticidesFormData(pesticidesRenewalData?.renewalData?.formData);
                fileName = pesticidesRenewalData?.renewalData?.formData?.requiredDocs?.uploadFormAWithSignature?.[0]?.url;
            }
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
        };

        fetchFile();
    }, [id, accessToken, pesticidesRenewalData]);


    const previousNextStep = () => {
        onPrevious();
    };

    const handleNext = () => {
        onNext();
    }

    return (
        <div>
            <h3 className="mb-4 mt-1 text-2xl font-bold text-olms-primary-dark-blue justify-center">
                FORM-III
            </h3>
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
            <div className="mt-6 justify-center">
                <h3 className="text-2xl font-bold text-gray-500 mb-6">
                    List of Submitted Documents
                </h3>
                <Text className="text-gray-950 text-sm font-bold mb-4">
                    Challan
                </Text>
                <Text className="mt-4 text-md text-olms-primary-dark-cyan break-words mb-4">
                    {pesticidesRenewalData.renewalData?.challanDetails?.uploadChallanFile?.name}
                </Text>
                <div>
                    {pesticidesFormData?.requiredDocs &&
                        docsFieldOrder.map((fieldKey) => {
                            const key = fieldKey as keyof RequiredDocsPesticidesRenewal;
                            const value = pesticidesFormData.requiredDocs ? pesticidesFormData.requiredDocs[key] : key;
                            const label = docsLabelMap.requiredDocsForDistrict?.[key] ?? key;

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
                        }
                        )}
                </div>
            </div>
            <div className="mt-20 mb-20 flex items-center justify-end">
                <Button
                    onClick={previousNextStep}
                    type="button"
                    className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                >
                    <ChevronLeft style={{ width: "30px", height: "30px" }} />
                    <span className="flex-grow text-center">Prev</span>
                </Button>

                <Button
                    type="submit"
                    className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                    onClick={handleNext}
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