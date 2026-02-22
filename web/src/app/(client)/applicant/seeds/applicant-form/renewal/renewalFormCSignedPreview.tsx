import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { SeedsRenewalFormData } from "@/sharedinterfaces/seeds/renewal/renewalAmendment";
import { Level } from "@/sharedutilities/enum/level";
import { SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";

export function RenewalFormCSignedPreview({
    onNext,
    onPrevious,
    level,
    renewalApplicationData
}: {
    onNext: () => void;
    onPrevious: () => void;
    level: Level,
    renewalApplicationData: SeedsApplicationType
}) {
    const [districtFormData, setDistrictFormData] = useState<SeedsRenewalFormData>();
    const [stateFormData, setStateFormData] = useState<SeedsRenewalFormData>();
    const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
    const searchParams = useSearchParams();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? "";
    const { showLoading, hideLoading } = useLoading();
    const id = searchParams.get("id");
    console.log("id", id, renewalApplicationData, level);

    useEffect(() => {
        const fetchFile = async () => {
            if (id && accessToken && renewalApplicationData) {
                if (level === Level.DISTRICT) {
                    setDistrictFormData(renewalApplicationData.renewalData?.formData);
                } else {
                    setStateFormData(renewalApplicationData.renewalData?.formData);
                }
                let fileName;
                if (level === Level.DISTRICT) {
                    fileName = renewalApplicationData?.renewalData?.formData.requiredDocsForDistrict?.applicationInFormC?.[0]?.url;
                    console.log("fileName", fileName);
                } else {
                    fileName = renewalApplicationData?.renewalData?.formData?.requiredDocsForState?.applicationInFormC?.[0]?.url;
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
            }
        };

        fetchFile();
    }, [id, accessToken, renewalApplicationData, level]);

    const previousNextStep = () => {
        onPrevious();
    };

    const handleNext = () => {
        onNext();
    }

    console.log("uploadDoc",renewalApplicationData?.renewalData?.formData?.requiredDocsForDistrict?.applicationInFormC);

    return (
        <div>
            <h3 className="mb-4 mt-1 text-2xl font-bold text-olms-primary-dark-blue justify-center">
                FORM-C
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