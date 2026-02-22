import { generatePesticidesMarketingOtherThanApFinalPreview } from "@/actions/pdf-forms/pesticides/marketing/otherThanApFinalPreview";
import { otherThanApPdfSnapshot } from "@/actions/pdf-forms/pesticides/marketing/otherThanApSnapShot";
import { findPesticideMarketingByOthersApplicationById } from "@/actions/pesticides/state/marketing/own-products-marketing-by-others/pesticideMarketingByOthersApplication";
import { Button } from "@/components/ui/button";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { PesticidesFormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { NonApPesticidesMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface";
import { NonApPesticidesMarketingRequiredDocs } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingRequriedDocs.interface";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

const fieldOrder: Record<keyof NonApPesticidesMarketingOwnProductsFormData, string[]> = {
    applicantDetails: [
        'fullName', 'fatherName', 'age', 'mobileNumber', 'aadharNumber',
        'companyName', 'gstNumber', 'landLineNumber', 'panNumber', 'emailID'
    ],
    applicantAddress: [
        'doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'
    ],
    mainManufactureUnitDetails: [
        'firmName', 'firmStatus', 'name', 'address', 'licenseNo', 'dateofIssue', 'validity', 'licenseAuthority', 'licenseAuthorityAddress'
    ],
    manufactureUnitDetails: [
        'firmName', 'firmStatus', 'name', 'address', 'licenseNo', 'dateofIssue', 'validity', 'licenseAuthority', 'licenseAuthorityAddress'
    ],
    applicantQualification: [
        'name', 'designation', 'qualification', 'experience', 'isQualified'
    ],
    chemistQualification: [
        'name', 'designation', 'qualification', 'experience', 'isQualified'
    ],
    distributors: [
         'distributorName', 'sourceAddress',  'licenseNo', 'validity', 'validUpto', 'addressPremises', 'districtsForSupply'
    ],
    responsibleQualityPerson: [
        'name', 'age', 'fatherName', 'designation', 'residentialAddress', 'postalAddress', 'mobileNumber', 'aadhaarNumber', 'responsibleFor', 'qualification'
    ],
    responsibleDayToDayPerson: [
        'name', 'age', 'fatherName', 'designation', 'residentialAddress', 'postalAddress', 'mobileNumber', 'aadhaarNumber', 'responsibleFor', 'qualification'
    ],
    responsibleAuthorizedPerson: [
        'name', 'age', 'fatherName', 'designation', 'residentialAddress', 'postalAddress', 'mobileNumber', 'aadhaarNumber', 'responsibleFor', 'qualification'
    ],
    saleAddress: [
        'doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'
    ],
    otherApRequiredDocs: [
        'requestLetter', 'formIII', 'affidavit', 'undertackingDocs', 'resolutionCopy', 'responciblePersonDocs', 'authorizedPersonDocs', 'monthlySalesReport',
        'nonOffenceCertificate', 'qualityPerformanceCertificate', 'cibrcDocs', 'leaflets', 'addressOfOffice', 'declaration', 'copiesOfPCs', 'districtLicense', 'otherDocs'
    ],
    termsConditions: []
};

const labelMap: Record<string, Record<string, string>> = {
    otherApRequiredDocs: {
        requestLetter: 'Letter requesting for approval of principal certificates',
        formIII: 'Copy of manufacturing license in Form-III',
        affidavit: 'Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-',
        undertakingDocs: 'An Undertaking from the M.D / Director for the Chemist as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-',
        resolutionCopy: 'Copy of resolution of the Board of Directors or Partners as the case may be in case of limited company or Partnership authorizing a person to represent on the behalf of firm',
        responciblePersonDocs: 'Name and address of the person responsible for day-to-day administration in A.P along with Mobile No. and email ID',
        authorizedPersonDocs: 'Name and address of the person authorized to sign on principal certificates duly attested by M.D / Director etc., along with name, father’s name, age and designation and specimen signature',
        monthlySalesReport: 'Monthly Sales and Stock particulars',
        nonOffenceCertificate: 'Letter stating that they have not committed any offence under the Insecticide Act 1968 / Rules 1971, anywhere in the country during the last three years',
        qualityPerformanceCertificate: 'Quality Performance Certificate for the last three years',
        cibrcDocs: 'Attested copies of Registration Certificates issued by CIB &RC in full shape ',
        leaflets: 'Printed labels / leaflets',
        addressOfOffice: 'Addresses of office and sale depot in A.P with details of person in charges of sale depot',
        declaration: 'Declaration by the Proprietor / Partnership Deed / Memorandum of Articles / Board of Directors',
        copiesOfPCs: '(2) Copies of P.Cs to each district indicating the source of supply in the District.',
        districtLicense: 'District Pesticide License',
        otherDocs: 'Other Documents',
    }

}
interface PreviewModalProps {
    onPrevious: () => void;
    onSign: () => void;
}
// Form handler mapping object

const handlePdfUrl = (pdfBytes: Uint8Array) => {
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    return url
}

export function FinalPesticidesMarketingOtherThanApPreview({
    onPrevious,
    onSign,

}: PreviewModalProps) {
    const [formData, setFormData] = useState<NonApPesticidesMarketingOwnProductsFormData | null>(null);
    const [pcPdfUrl, setPCPdfUrl] = useState<string | null>(null);
    const [mePdfUrl, setMEPdfUrl] = useState<string | null>(null);
    const [annxPdfUrl, setANNXPdfUrl] = useState<string | null>(null);
    const [snapshotPdfUrl, setSnapshotPdfUrl] = useState<string | null>(null);
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? "";
    const { showLoading, hideLoading } = useLoading();
    const { id } = useParams<{ id: string }>();
    const handleApiError = useApiErrorHandler();

    const fetchData = useCallback(async () => {
        try {
            showLoading();
            const response: PesticidesFormPdfWithData = await generatePesticidesMarketingOtherThanApFinalPreview(id as string, accessToken);
            const pesticidesManufacturingFormData: NonApPesticidesMarketingOwnProductsFormData = JSON.parse(JSON.stringify(response.formData));
            const pdfs = response.pdfs;
            const pcPdf = pdfs.find((pdf) => pdf.formName === 'pc');
            const mePdf = pdfs.find((pdf) => pdf.formName === 'market');
            const annxPdf = pdfs.find((pdf) => pdf.formName === 'annexure');
            const pcurl = handlePdfUrl(pcPdf?.pdf as Uint8Array)
            const meurl = handlePdfUrl(mePdf?.pdf as Uint8Array)
            const anxurl = handlePdfUrl(annxPdf?.pdf as Uint8Array)

            setPCPdfUrl(pcurl)
            setMEPdfUrl(meurl)
            setANNXPdfUrl(anxurl)
            setFormData(pesticidesManufacturingFormData);
            const snapShot = await otherThanApPdfSnapshot(id as string, accessToken);
            const snapshoturl = handlePdfUrl(snapShot as unknown as Uint8Array)
            setSnapshotPdfUrl(snapshoturl)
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



    const formatStringValue = (value: string): string => {
        if (value === 'PROPRIETORSHIP') return 'Proprietory';
        // Replacing all underscores(_) with space
        return value.replace(/_/g, ' ');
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

            {/* snapShot Preview Section */}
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
                                    title="Annexure PDF"
                                ></iframe>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="p-4 mt-6">
                <h3 className="text-2xl font-bold text-gray-500 mb-6">List of Submitted Documents</h3>
                <div className="pl-5">
                    {formData?.otherApRequiredDocs &&
                        fieldOrder.otherApRequiredDocs.map((fieldKey) => {
                            const key = fieldKey as keyof NonApPesticidesMarketingRequiredDocs;
                            const value = formData.otherApRequiredDocs[key];
                            const label = labelMap.otherApRequiredDocs?.[key] || key;
                            const displayValue = Array.isArray(value)
                                ? value.map(doc => doc.name).join(', ')
                                : value || 'N/A';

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
};
