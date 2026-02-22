'use server';

import {
    findSeedsStateNotifiedApplicationById,
    updateSeedsStateNotifiedApplication,
} from '@/actions/seeds/application/state/notified/stateNotifiedSeedsApplication';
import { savePdf } from '@/components/utils/getPdf';
import {
    getDistrictName,
    getMandalName,
    getSnapShotStyles,
    getSubDivisionName,
    getVillageName,
} from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { SeedsStateNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { Type } from '@/sharedutilities/enum/type';
import { decryptAadhaar, encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import puppeteer from 'puppeteer';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { FirmDetails } from '@/sharedinterfaces/additionalInterfaces/firmDetails.interface';
import { Kind } from '@/sharedinterfaces/additionalInterfaces/notifiedKind.interface';

const formatAddress = (input: Address | Address[]): string | string[] => {
    if (!input) return '';

    const isNumeric = (val: any) => !isNaN(val) && !isNaN(parseFloat(val));

    const format = (address: Address): string => {
        return [
            address.doorNo,
            address.location,
            address.vtc
                ? isNumeric(address.vtc) && isNumeric(address.district) && isNumeric(address.mmc)
                    ? getVillageName(address.district ?? '', address.mmc ?? '', address.vtc)
                    : address.vtc
                : '',
            address.mmc
                ? isNumeric(address.mmc) && isNumeric(address.district)
                    ? getMandalName(address.district ?? '', address.mmc)
                    : address.mmc
                : '',
            address.subDivision
                ? isNumeric(address.subDivision) && isNumeric(address.district)
                    ? getSubDivisionName(address.district ?? '', address.subDivision)
                    : address.subDivision
                : '',
            address.district ? (isNumeric(address.district) ? getDistrictName(address.district) : address.district) : '',
            address.state ? address.state : 'Andhra Pradesh',
            address.pinCode ? `Pin Code: ${address.pinCode}` : '',
        ]
            .filter(Boolean)
            .join(', ');
    };

    if (Array.isArray(input)) {
        return input.map((addr) => format(addr));
    } else {
        return format(input);
    }
};

const formatDate = (date: string | number | Date): string => {
    if (!date) return '';
    const validDate = new Date(date);

    if (isNaN(validDate.getTime())) {
        throw new Error('Invalid date provided to formatDate');
    }

    const day = String(validDate.getDate()).padStart(2, '0');
    const month = String(validDate.getMonth() + 1).padStart(2, '0');
    const year = validDate.getFullYear();

    return `${day}-${month}-${year}`;
};

const formatStringValue = (value: string): string => {
    if (value === 'PROPRIETORSHIP') return 'Proprietory';
    return value.replace(/_/g, ' ');
};

async function renderHtml(
    formData: SeedsStateNotifiedFormData,
    referenceNo: string,
    type: Type,
    application: SeedsStateNotifiedApplication,
) {
    const styles = getSnapShotStyles();
    const renewalData = application.renewalData;
    const firmDetails = type !== Type.RENEWAL ? formData.firmDetails : renewalData?.formData.firmDetails || ({} as FirmDetails);
    const applicantDetails =
        type !== Type.RENEWAL ? formData.applicantDetails : renewalData?.formData.applicantDetails || ({} as Applicant);
    const postalAddress = type !== Type.RENEWAL ? formData.postalAddress : renewalData?.formData.postalAddress;
    const saleAddress = type !== Type.RENEWAL ? formData.saleAddress : renewalData?.formData.saleAddress;
    const storageAddresses = type !== Type.RENEWAL ? formData.storageAddresses : renewalData?.formData.storageAddresses || [];
    const processingAddresses =
        type !== Type.RENEWAL ? formData.processingAddresses : renewalData?.formData.processingAddresses || [];
    const responsiblePersons = type !== Type.RENEWAL ? formData.responsiblePersons : renewalData?.formData.responsiblePersons || [];
    const notifiedKinds = type !== Type.RENEWAL ? formData.notifiedKinds : renewalData?.formData.notifiedKinds || [];
    const challanDetails = type !== Type.RENEWAL ? formData.challanDetails : renewalData?.challanDetails;

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        ${styles}
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="firstLine">
                    <div class="label">Application No: <span class="applicationNo">${referenceNo}</span></div>
                    <div class="label marginLeft">Date: <span class="applicationNo"> ${new Date().toLocaleDateString()}</span></div>
                </div>
                <div class="heading margin-top-20">
                    <span class="heading-underline"><span class="colour-green">AG</span>riculture <span class="colour-green">I</span>nput <span class="colour-green">L</span>icensing <span class="colour-green">E</span>ngine <span class="colour-green">(AGILE)</span></span>
                </div>
                <div class="subTitle">
                    <span class="subTitle-underline">Online State Seed License Application Form</span>
                </div>
            </div>

            <div class="field-container">
                <div class="label">Name of the Firm:</div>
                <div class="value">${firmDetails?.firmName || 'N/A'}</div>
            </div>
            <div class="field-container">
                <div class="label">Type of the Application:</div>
                <div class="value">${type}</div>
            </div>

            <!-- Firm Details -->
            <h3>Firm Details</h3>
            <div class="field-container">
                <div class="label">Name of the Firm:</div>
                <div class="value">${firmDetails?.firmName || 'N/A'}</div>
            </div>
            <div class="field-container">
                <div class="label">Capacity of the Firm:</div>
                <div class="value">${firmDetails?.firmCapacity || 'N/A'}</div>
            </div>
            <div class="field-container">
                <div class="label">Type of the Firm:</div>
                <div class="value">${firmDetails?.firmType ? formatStringValue(firmDetails.firmType) : 'N/A'}</div>
            </div>
            <div class="field-container">
                <div class="label">Mail id:</div>
                <div class="value">${firmDetails?.emailID || 'N/A'}</div>
            </div>

            <!-- Applicant Details -->
            <h3>Applicant Details</h3>
            <table>
                <tr>
                    <td><div class="label">Name of the Applicant</div><div class="value">${applicantDetails?.fullName || 'N/A'}</div></td>
                    <td><div class="label">Father Name</div><div class="value">${applicantDetails?.fatherName || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Age</div><div class="value">${applicantDetails?.age || 'N/A'}</div></td>
                    <td><div class="label">Ph.No.</div><div class="value">${applicantDetails?.mobileNumber || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Land line Number(Optional)</div><div class="value">${applicantDetails?.landLineNumber !== '' ? applicantDetails.landLineNumber : 'N/A'}</div></td>
                    <td><div class="label">Aadhar No.</div><div class="value">${applicantDetails?.aadharNumber ? decryptAadhaar(applicantDetails.aadharNumber) : 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Email ID</div><div class="value">${applicantDetails?.emailID ?? 'N/A'}</div></td>
                    <td><div class="label">PAN Number</div><div class="value">${applicantDetails?.panNumber ?? 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Permanent Address of the Applicant</div><div class="value">${formData?.permanentAddress ? formatAddress(formData?.permanentAddress) : 'N/A'}</div></td>
                    <td><div class="label">Postal Address of the Applicant</div><div class="value">${postalAddress ? formatAddress(postalAddress) : 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Company Name</div><div class="value">${applicantDetails?.companyName ?? 'N/A'}</div></td>
                    <td><div class="label">GST Number</div><div class="value">${applicantDetails?.gstNumber ?? 'N/A'}</div></td>
                </tr>
            </table>

            <!-- Place of Business -->
            <h2>Place of Business</h2>

            <h3>Place of Sale</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Address</div></td>
                    <td><div class="label">Own/Rented</div></td>
                    <td><div class="label">Date of Validity</div></td>
                    <td><div class="label">Geo Location</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    saleAddress
                        ? `
                <tr>
                    <td><div class="value">1</div></td>
                    <td><div class="value">${formatAddress(saleAddress)}</div></td>
                    <td><div class="value">${saleAddress.processingType || 'N/A'}</div></td>
                    <td><div class="value">${saleAddress.dateOfProcessing ? formatDate(saleAddress.dateOfProcessing) : 'N/A'}</div></td>
                    <td><div class="value">${saleAddress.coordinates ?? 'N/A'}</div></td>
                    <td><div class="value">${saleAddress.status ?? "Approved / Rejected"}</div></td>
                </tr>
                `
                        : '<tr><td colspan="5"><div class="value">No sale addresses provided</div></td></tr>'
                }
            </table>

            <!-- Place of Storage -->
            <h3>Place of Storage</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Address</div></td>
                    <td><div class="label">Own/Rented</div></td>
                    <td><div class="label">Date of Validity</div></td>
                    <td><div class="label">Geo Location</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    storageAddresses
                        ?.map(
                            (addr: Address, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${formatAddress(addr)}</div></td>
                    <td><div class="value">${addr.processingType || 'N/A'}</div></td>
                    <td><div class="value">${addr.dateOfProcessing ? formatDate(addr.dateOfProcessing) : 'N/A'}</div></td>
                    <td><div class="value">${addr?.coordinates ?? 'N/A'}</div></td>
                    <td><div class="value">${addr.status ??  "Approved / Rejected"}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="5"><div class="value">No storage addresses provided</div></td></tr>'
                }
            </table>

            <!-- Place of Processing and Packing -->
            <h3>Place of Processing and Packing</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Address</div></td>
                    <td><div class="label">Own/Custom Processing</div></td>
                    <td><div class="label">APSSCA No.</div></td>
                    <td><div class="label">Date of Validity</div></td>
                    <td><div class="label">Geo Location</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    processingAddresses
                        ?.map(
                            (addr, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${formatAddress(addr.address)}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.type || 'N/A'}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.apsscaNumber || 'N/A'}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.validityDate ? formatDate(addr.processingTypeDetails.validityDate) : 'N/A'}</div></td>
                    <td><div class="value">${addr.address?.coordinates ?? 'N/A'}</div></td>
                    <td><div class="value">${addr.address.status ?? "Approved / Rejected"}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="6"><div class="value">No processing addresses provided</div></td></tr>'
                }
            </table>

            <!-- Ever Convicted -->
            <h3>Ever Convicted under SCO, 1983</h3>
            <table>
                <tr>
                    <td><div class="label">Is Convicted?</div><div class="value">${formData?.convictedDetails?.isConvicted ? 'YES' : 'NO'}</div></td>
                    <td><div class="label">Conviction Description</div><div class="value">${formData?.convictedDetails?.convictedDescription || 'N/A'}</div></td>
                </tr>
            </table>

            <!-- Person Responsible -->
            <h3>Person Responsible</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name</div></td>
                    <td><div class="label">Father Name</div></td>
                    <td><div class="label">Age</div></td>
                    <td><div class="label">Designation</div></td>
                    <td><div class="label">Aadhaar No.</div></td>
                </tr>
                ${
                    responsiblePersons
                        ?.map(
                            (person, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${person.name || 'N/A'}</div></td>
                    <td><div class="value">${person.fatherName || 'N/A'}</div></td>
                    <td><div class="value">${person.age || 'N/A'}</div></td>
                    <td><div class="value">${person.designation || 'N/A'}</div></td>
                    <td><div class="value">${person.aadharNumber ? decryptAadhaar(person.aadharNumber) : 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="9"><div class="value">No responsible persons provided</div></td></tr>'
                }
            </table>
            <table>
                <tr class="title">
                    <td><div class="label">Phone No.</div></td>
                    <td><div class="label">Email ID</div></td>
                    <td><div class="label">Residential Address</div></td>
                    <td><div class="label">Postal Address</div></td>
                    <td><div class="label">Responsible For</div></td>
                </tr>
                ${
                    responsiblePersons
                        ?.map(
                            (person, index: number) => `
                <tr>
                    <td><div class="value">${person.mobileNumber || 'N/A'}</div></td>
                    <td><div class="value">${person.emailID || 'N/A'}</div></td>
                    <td><div class="value">${person.residentialAddress ? formatAddress(person.residentialAddress) : 'N/A'}</div></td>
                    <td><div class="value">${person.postalAddress ? formatAddress(person.postalAddress) : 'N/A'}</div></td>
                    <td><div class="value">${person.responsibleFor ? formatStringValue(person.responsibleFor) : 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="9"><div class="value">No responsible persons provided</div></td></tr>'
                }
            </table>

            <!-- Details of Notified Kinds or Varieties to be Handled -->
            <h3>Details of Notified Kinds or Varieties to be Handled</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Variety</div></td>
                    <td><div class="label">Class of Seed</div></td>
                    <td><div class="label">Purchased Quantity (Kgs)</div></td>
                    <td><div class="label">Bill No</div></td>
                    <td><div class="label">Purchase From</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    notifiedKinds
                        ?.map(
                            (kind, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${kind.crop || 'N/A'}</div></td>
                    <td><div class="value">${kind.variety || 'N/A'}</div></td>
                    <td><div class="value">${kind.classOfSeed || 'N/A'}</div></td>
                    <td><div class="value">${kind.quantity || 'N/A'}</div></td>
                    <td><div class="value">${kind.billNo || 'N/A'}</div></td>
                    <td><div class="value">${kind.universityDetails || 'N/A'}</div></td>
                    <td><div class="value">${(kind as Kind).status || 'Pending'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="10"><div class="value">No notified kinds provided</div></td></tr>'
                }
            </table>
            <table>
                <tr class="title">
                    <td><div class="label">Date of Purchase</div></td>
                    <td><div class="label">Permitted for Sale Up To</div></td>
                    <td><div class="label">Tag No</div></td>
                </tr>
                ${
                    notifiedKinds
                        ?.map(
                            (kind, index: number) => `
                <tr>
                    <td><div class="value">${kind.billDate ? formatDate(kind.billDate) : 'N/A'}</div></td>
                    <td><div class="value">${kind.permittedForSaleUpTo ? formatDate(kind.permittedForSaleUpTo) : 'N/A'}</div></td>
                    <td><div class="value">${kind.tagNo || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="10"><div class="value">No notified kinds provided</div></td></tr>'
                }
            </table>

            <!-- Challan Details -->
            <h3>Challan Details</h3>
            <table>
                <tr>
                    <td><div class="label">Department Code</div><div class="value">${challanDetails?.dc || 'N/A'}</div></td>
                    <td><div class="label">Head of Account</div><div class="value">${challanDetails?.hoa || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">DDO Code</div><div class="value">${challanDetails?.ddoCode || 'N/A'}</div></td>
                    <td><div class="label">Service Code</div><div class="value">${challanDetails?.serviceCode || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Challan Date</div><div class="value">${challanDetails?.challanDate ? formatDate(challanDetails.challanDate) : 'N/A'}</div></td>
                    <td><div class="label">Amount</div><div class="value">${challanDetails?.amount || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Name of Applicant</div><div class="value">${challanDetails?.rn || 'N/A'}</div></td>
                    <td><div class="label">Mobile Number</div><div class="value">${challanDetails?.mobile || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Challan Number</div><div class="value">${challanDetails?.challanNo || 'N/A'}</div></td>
                    <td><div class="label">Payment status</div><div class="value">${challanDetails?.paymentStatus || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Transaction ID</div><div class="value">${challanDetails?.paymentId || 'N/A'}</div></td>
                    <td><div class="label">Payment Mode</div><div class="value">${challanDetails?.paymentMode || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Email ID</div><div class="value">${challanDetails?.email || 'N/A'}</div></td>
                    <td><div class="label">Location</div><div class="value">${challanDetails?.location || 'N/A'}</div></td>
                </tr>
            </table>
        </div>
    </body>
    </html>
    `;

    return htmlContent;
}

async function generatePdf(
    applicationId: string,
    application: SeedsStateNotifiedApplication,
    htmlContent: string,
    token: string
): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({
        format: 'A4',
        margin: {
            top: '1cm',
            bottom: '1cm',
            right: '0.5cm',
            left: '0.5cm',
        },
    });
    await browser.close();
    const document = await savePdf(pdfBuffer, 'snapShot', applicationId);
    const docs: Document[] = [];
    docs.push(document);
    try {
        await setPdfInSeedsNotifiedApplication(application, docs, token);
    } catch (error) {
        console.warn('Failed to update application with new snapshot (likely due to permissions):', error);
    }
    return Buffer.from(pdfBuffer);
}

export const seedsNotifiedPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string
): Promise<Buffer> => {
    try {
        const application = await findSeedsStateNotifiedApplicationById(id, token);
        const formData = application.formData;
        const referenceNo = application.referenceNo ?? '';
        const type = application.applicationForm?.type ?? ('' as Type);
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? '';
        formData.responsiblePersons.map((x) => {
            if (x.aadharNumber) {
                x.aadharNumber = decryptAadhaar(x.aadharNumber);
            }
        });
        const htmlContent = await renderHtml(formData, referenceNo, type, application);
        const pdfBuffer = await generatePdf(id, application, htmlContent, token);

        return pdfBuffer;
    } catch (error) {
        console.error('Error generating PDF snapShot:', error);
        throw new Error('Failed to generate PDF snapShot');
    }
};

const setPdfInSeedsNotifiedApplication = async (
    application: SeedsStateNotifiedApplication,
    documents: Document[],
    token: string
) => {
    application.formData.snapShot = documents[0];
    application.formData.applicantDetails.aadharNumber = encryptAadhaar(application.formData.applicantDetails.aadharNumber) ?? "";
    application.formData.responsiblePersons = application.formData.responsiblePersons.map((x) => {
        if (x.aadharNumber) {
            x.aadharNumber = encryptAadhaar(x.aadharNumber);
        }
        return x;
    });
    await updateSeedsStateNotifiedApplication(application.id ?? '', application, token);
};
