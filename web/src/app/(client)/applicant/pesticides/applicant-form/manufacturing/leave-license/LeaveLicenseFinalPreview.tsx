import { generateLeaveLicensePreview } from "@/actions/pdf-forms/pesticides/manufacturing/leaveLicense";
import { pesticidesLeaveLicensePdfSnapshot } from "@/actions/pdf-forms/pesticides/manufacturing/leaveLicenseSnapshot";
import { Button } from "@/components/ui/button";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { PesticidesLeaveLicenseFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface";
import { PesticidesLeaveLicenseReqDocs } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseReqDocs.interface";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

const fieldOrder: Record<keyof PesticidesLeaveLicenseFormData, string[]> = {
    snapShot: [],
    pdf: [],
    applicantDetails: [],
    applicantAddress: [],
    firmDetails: [],
    manufacturingAddress: [],
    storageAddress: [],
    cibrcDetails: [],
    applicantQualification: [],
    chemistQualification: [],
    responsiblePersonQualification: [],
    otherStateLicense: [],
    declarationDetails: [],
    challanDetails: [],
    leaveLicenseRequiredDocs: [
        'declaration',
        'manufacturingLicense',
        'formII',
        'affidavit',
        'md_undertaking',
        'leaveLicenseAgreement',
        'cibrcCertificate',
        'doctorLetter',
        'udyamCertificate',
        'formFour',
        'pcb'
    ],
};

const labelMap: Record<string, Record<string, string>> = {
    leaveLicenseRequiredDocs: {
        declaration: 'Declaration of the Application/Firm',
        manufacturingLicense:'Copy of Manufacturing License.', 
        formII: 'Form-II',
        affidavit: 'Chemist Affidavit.',
        md_undertaking:'M.D Undertaking.', 
        leaveLicenseAgreement:'Leave and License Agreement & valid up to ---------', 
        cibrcCertificate:'Notarized Registration Certificate of the Product issued by CIB&RC with additional factory address endorsement.', 
        doctorLetter: 'Acceptance letter of the doctor',
        udyamCertificate:'UDYAM Registration Certificate (MSME).', 
        formFour:'Form No.4 (Prescribed under Rule 4(4)License to work a Factory) issued by Deputy Chief Inspector of Factories.',
        pcb: 'PCB Consent Order & valid up to.'
    }
}

interface PreviewModalProps {
    onPrevious: () => void;
    onSign: () => void;
}
// Form handler mapping object



const handleUrl = (pdfBytes: Uint8Array) => {
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    return url;
}

export function FinalLeaveLicensePreview({
    onPrevious,
    onSign,

}: PreviewModalProps) {
    const [formData, setFormData] = useState<PesticidesLeaveLicenseFormData | null>(null);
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
            const response: FormPdfWithData = await generateLeaveLicensePreview(id as string, accessToken);
            const pesticidesManufacturingFormData: PesticidesLeaveLicenseFormData = JSON.parse(JSON.stringify(response.formData));
            const pdfBytes = response.pdf;
            const url = handleUrl(pdfBytes)
            setPdfUrl(url);
            setFormData(pesticidesManufacturingFormData);
            const snapshotBytes = await pesticidesLeaveLicensePdfSnapshot(id as string, accessToken)
            const snapShotUrl = handleUrl(snapshotBytes)
            setSnapshotPdfUrl(snapShotUrl)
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
    }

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
                            <iframe src={pdfUrl + "#toolbar=0&navpanes=0&statusbar=0"} width="100%" height="500px" title="Application PDF"></iframe>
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
                <h3 className="text-2xl font-bold text-gray-500 mb-6">List of Submitted Documents</h3>
                <div className="pl-5">
                    {formData?.leaveLicenseRequiredDocs &&
                        fieldOrder.leaveLicenseRequiredDocs.map((fieldKey) => {
                            const key = fieldKey as keyof PesticidesLeaveLicenseReqDocs;
                            const value = formData.leaveLicenseRequiredDocs[key];
                            const label = labelMap.leaveLicenseRequiredDocs?.[key] || key;

                            const displayValue = Array.isArray(value)
                                ? value.map(doc => doc.name).join(', ')
                                : value || 'N/A';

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
};
