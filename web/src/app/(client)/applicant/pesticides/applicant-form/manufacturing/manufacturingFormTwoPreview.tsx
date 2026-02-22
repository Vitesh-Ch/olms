import { generatePesticidesFormulationsFormIIPreview } from "@/actions/pdf-forms/pesticides/manufacturing/formulationsForm-II";
import { pesticidesFormulationsPdfSnapshot } from "@/actions/pdf-forms/pesticides/manufacturing/formulationsSnapshot";
import { generatePesticidesBothFormIIPreview } from "@/actions/pdf-forms/pesticides/manufacturing/pesticidesBothForm-II";
import { pesticidesBothPdfSnapshot } from "@/actions/pdf-forms/pesticides/manufacturing/pesticidesBothSnapshot";
import { generatePesticidesTechnicalsFormIIPreview } from "@/actions/pdf-forms/pesticides/manufacturing/pesticidesTechnicalsForm-II";
import { pesticidesTechnicalsPdfSnapshot } from "@/actions/pdf-forms/pesticides/manufacturing/pesticidesTechnicalsSnapshot";
import { Button } from "@/components/ui/button";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { PesticideManufactureReqDocs } from "@/sharedinterfaces/pesticides/manufacturing/PesticideManufactureReqDocs.interface";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { SubCategory } from "@/sharedutilities/enum/type";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

const fieldOrder: Record<keyof PesticidesBothFormData, string[]> = {
    applicantDetails: [],
    applicantAddress: [],
    firmDetails: [],
    manufacturingAddress: [],
    storageAddress: [],
    cibrcDetails: [],
    applicantQualification: [],
    chemistQualification: [],
    responsiblePersonQualification: [],
    pesticidesFormulations: [],
    pesticidesTechnical: [],
    otherStateLicense: [],
    declarationDetails: [],
    challanDetails: [],
    requiredDocs: [
        'formII', 'gst', 'pan',
        'feeDetails', 'cibrcCertificate', 'responsibleDaytoDayDocs', 'responsiblePersonDocs',
        'appcbCertificate', 'chemistBioData', 'qualificationDocs', 'affidavit',
        'md_undertaking', 'doctorLetter', 'statement'
    ],
    snapShot: [],
    pdf: []
};

const labelMap: Record<string, Record<string, string>> = {
    requiredDocs: {
        formII: 'Declaration of the Applicant / Firm',
        gst: 'Copy of GST',
        pan: 'Copy of PAN Card',
        feeDetails: 'Fee Paid Particulars',
        cibrcCertificate: 'Attested copies of Registration Certificates of the products issued by CIB & RC',
        appcbCertificate: 'Consent letter from A.P.P.C.B. i.e., Consent for Operation. (Not applicable for Bio-pesticides)',
        responsiblePersonDocs: 'Authorization Letter of the person responsible for day-to-day administration with age, father’s name / husband’s name, designation, residential and official address with contact number',
        chemistBioData: 'Authorization Letter of the person responsible for Legal Matters with age, father’s name / husband’s name, designation, residential and official address with contact number',
        staffBioData: 'Bio-data of the Expert Staff (Chemist)',
        qualificationDocs: 'Copy of Qualification Certificate',
        affidavit: 'Affidavit of Expert Staff (Chemist) on NJS on worth of Rs.20/-',
        md_undertaking: 'Undertaking of the M.D on N.J.S worth of Rs.20/- as per the Section 33 of Insecticides Act 1968.',
        doctorLetter: 'Acceptance letter of Medical Doctor',
        statement: 'Statement signed by the Authorized Signatory on the List of Machinery, Lab Equipment and infrastructural facilities available in the unit towards the products proposed for manufacturing as per Insecticides Act, 1968 & Chapter VIII of Insecticide Rules, 1971',
    },
}

interface PreviewModalProps {
    onPrevious: () => void;
    onSign: () => void;
    type: string;
}
// Form handler mapping object
const formHandlers = {

    [SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS]: generatePesticidesFormulationsFormIIPreview,
    [SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS]: generatePesticidesTechnicalsFormIIPreview,
    [SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS]: generatePesticidesBothFormIIPreview,

};

const formSnapshotHandlers = {

    [SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS]: pesticidesFormulationsPdfSnapshot,
    [SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS]: pesticidesTechnicalsPdfSnapshot,
    [SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS]: pesticidesBothPdfSnapshot,

};
const handleSnapshotUrl = async (id: string, token: string, type: string) => {
    const handler = formSnapshotHandlers[type as keyof typeof formSnapshotHandlers]
    if (!handler) {
        throw new Error(`Unsupported form type: ${type}`);
    }

    const response = await handler(id, token);
    if (!response) {
        throw new Error('No data found');
    }

    return response;
}

const handleFormII = async (id: string, token: string, type: string) => {
    const handler = formHandlers[type as keyof typeof formHandlers];
    if (!handler) {
        throw new Error(`Unsupported form type: ${type}`);
    }

    const response = await handler(id, token);
    if (!response) {
        throw new Error('No data found');
    }

    return response;
};

const handleUrl = (pdfBytes: Uint8Array) => {
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    return url;
}

export function FinalManufactureFormIIPreview({
    onPrevious,
    onSign,
    type,

}: PreviewModalProps) {
    const [formData, setFormData] = useState<PesticidesBothFormData | null>(null);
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
            const response: FormPdfWithData = await handleFormII(id as string, accessToken, type);
            const pesticidesManufacturingFormData: PesticidesBothFormData = JSON.parse(JSON.stringify(response.formData));
            const pdfBytes = response.pdf;
            const url = handleUrl(pdfBytes)
            setPdfUrl(url);
            setFormData(pesticidesManufacturingFormData);
            const snapshotBytes = await handleSnapshotUrl(id as string, accessToken, type)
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
                    {formData?.requiredDocs &&
                        fieldOrder.requiredDocs.map((fieldKey) => {
                            const key = fieldKey as keyof PesticideManufactureReqDocs;
                            const value = formData.requiredDocs[key];
                            const label = labelMap.requiredDocs?.[key] || key;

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
