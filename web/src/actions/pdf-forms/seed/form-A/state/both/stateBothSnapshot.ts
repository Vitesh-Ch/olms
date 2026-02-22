'use server'

import { findSeedsStateBothApplicationById, updateSeedsStateBothApplication } from "@/actions/seeds/application/state/both/stateSeedsBothApplication";
import { savePdf } from "@/components/utils/getPdf";
import { formattedDate, getDistrictName, getMandalName, getSnapShotStyles, getSubDivisionName, getVillageName } from "@/components/utils/helpers";
import { FirmDetails } from "@/sharedinterfaces/additionalInterfaces/firmDetails.interface";
import { NonNotifiedVarieties } from "@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface";
import { Kind } from "@/sharedinterfaces/additionalInterfaces/notifiedKind.interface";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { Applicant } from "@/sharedinterfaces/applicant/Applicant.interface";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { SeedsStateBothApplication } from "@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { decryptAadhaar, encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import { Type } from "@/sharedutilities/enum/type";
import puppeteer from "puppeteer";

const formatAddress = (input: Address | Address[]): string | string[] => {
    if (!input) return "";

    const isNumeric = (val: any) => !isNaN(val) && !isNaN(parseFloat(val));

    const format = (address: Address): string => {
        return [
            address.doorNo,
            address.location,
            address.vtc
                ? (isNumeric(address.vtc) && isNumeric(address.district) && isNumeric(address.mmc)
                    ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc)
                    : address.vtc)
                : '',
            address.mmc
                ? (isNumeric(address.mmc) && isNumeric(address.district)
                    ? getMandalName(address.district ?? "", address.mmc)
                    : address.mmc)
                : '',
            address.subDivision
                ? (isNumeric(address.subDivision) && isNumeric(address.district)
                    ? getSubDivisionName(address.district ?? "", address.subDivision)
                    : address.subDivision)
                : '',
            address.district
                ? (isNumeric(address.district)
                    ? getDistrictName(address.district)
                    : address.district)
                : '',
            address.state ? address.state : 'Andhra Pradesh',
            address.pinCode ? `Pin Code: ${address.pinCode}` : ''
        ].filter(Boolean).join(", ");
    };

    if (Array.isArray(input)) {
        return input.map(addr => format(addr));
    } else {
        return format(input);
    }
};

const formatDate = (date: string | number | Date): string => {
    if (!date) return '';
    const validDate = new Date(date);

    if (isNaN(validDate.getTime())) {
        throw new Error("Invalid date provided to formatDate");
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

async function renderHtml(formData: SeedsStateBothFormData, referenceNo: string, type: Type, application: SeedsStateBothApplication) {
    const styles = getSnapShotStyles();
    const renewalData = application.renewalData;
    const firmDetails = type !== Type.RENEWAL ? formData.firmDetails : renewalData?.formData.firmDetails || {} as FirmDetails;
    const applicantDetails = type !== Type.RENEWAL ? formData.applicantDetails : renewalData?.formData.applicantDetails || {} as Applicant;
    const postalAddress = type !== Type.RENEWAL ? formData.postalAddress : renewalData?.formData.postalAddress;
    const saleAddress = type !== Type.RENEWAL ? formData.saleAddress : renewalData?.formData.saleAddress;
    const storageAddresses = type !== Type.RENEWAL ? formData.storageAddresses : renewalData?.formData.storageAddresses || [];
    const processingAddresses = type !== Type.RENEWAL ? formData.processingAddresses : renewalData?.formData.processingAddresses || [];
    const responsiblePersons = type !== Type.RENEWAL ? formData.responsiblePersons : renewalData?.formData.responsiblePersons || [];
    const rdPersonalDetails = type !== Type.RENEWAL ? formData.rdPersonalDetails : renewalData?.formData.rdPersonalDetails;
    const rdPersonalFacilities = formData.rdPersonalFacilities;
    const rdGermplasmDetails = formData.rdGermplasmDetails;
    const rAndDFarm = type !== Type.RENEWAL ? formData.rAndDFarm : renewalData?.formData.rAndDFarm || [];
    const seedTestingLaboratories = formData.seedTestingLaboratories;
    const nonNotifiedVarieties = formData.nonNotifiedVarieties  || [];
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
            <h2 class="colour-blue">Place of Business</h2>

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
                ${saleAddress ? `
                <tr>
                    <td><div class="value">1</div></td>
                    <td><div class="value">${formatAddress(saleAddress)}</div></td>
                    <td><div class="value">${saleAddress.processingType || 'N/A'}</div></td>
                    <td><div class="value">${saleAddress.dateOfProcessing ? formatDate(saleAddress.dateOfProcessing) : 'N/A'}</div></td>
                    <td><div class="value">${saleAddress.coordinates ?? 'N/A'}</div></td>
                    <td><div class="value">${saleAddress.status ?? "Approved / Rejected"}</div></td>
                </tr>
                ` : '<tr><td colspan="5"><div class="value">No sale addresses provided</div></td></tr>'}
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
                ${storageAddresses?.map((addr: Address, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${formatAddress(addr)}</div></td>
                    <td><div class="value">${addr.processingType || 'N/A'}</div></td>
                    <td><div class="value">${addr.dateOfProcessing ? formatDate(addr.dateOfProcessing) : 'N/A'}</div></td>
                    <td><div class="value">${addr?.coordinates ?? 'N/A'}</div></td>
                    <td><div class="value">${addr.status ?? "Approved / Rejected"}</div></td>
                </tr>
                `).join('') || '<tr><td colspan="5"><div class="value">No storage addresses provided</div></td></tr>'}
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
                ${processingAddresses?.map((addr, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${formatAddress(addr.address)}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.type || 'N/A'}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.apsscaNumber || 'N/A'}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.validityDate ? formatDate(addr.processingTypeDetails.validityDate) : 'N/A'}</div></td>
                    <td><div class="value">${addr.address?.coordinates ?? 'N/A'}</div></td>
                    <td><div class="value">${addr.address.status ?? "Approved / Rejected"}</div></td>
                </tr>
                `).join('') || '<tr><td colspan="6"><div class="value">No processing addresses provided</div></td></tr>'}
            </table>

            <!-- Ever Convicted -->
            <h3>Ever Convicted under SCO, 1983</h3>
            <table>
                <tr>
                    <td><div class="label">Is Convicted?</div><div class="value">${formData?.convictedDetails?.isConvicted ? 'YES' : 'NO'}</div></td>
                    <td><div class="label">Conviction Description</div><div class="value">${formData.convictedDetails?.convictedDescription || 'N/A'}</div></td>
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
                ${responsiblePersons?.map((person, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${person.name || 'N/A'}</div></td>
                    <td><div class="value">${person.fatherName || 'N/A'}</div></td>
                    <td><div class="value">${person.age || 'N/A'}</div></td>
                    <td><div class="value">${person.designation || 'N/A'}</div></td>
                    <td><div class="value">${person.aadharNumber ? decryptAadhaar(person.aadharNumber) : 'N/A'}</div></td>
                </tr>
                `).join('') || '<tr><td colspan="9"><div class="value">No responsible persons provided</div></td></tr>'}
            </table>
            <table>
                <tr class="title">
                    <td><div class="label">Phone No.</div></td>
                    <td><div class="label">Email ID</div></td>
                    <td><div class="label">Residential Address</div></td>
                    <td><div class="label">Postal Address</div></td>
                    <td><div class="label">Responsible For</div></td>
                </tr>
                ${responsiblePersons?.map((person, index: number) => `
                <tr>
                    <td><div class="value">${person.mobileNumber || 'N/A'}</div></td>
                    <td><div class="value">${person.emailID || 'N/A'}</div></td>
                    <td><div class="value">${person.residentialAddress ? formatAddress(person.residentialAddress) : 'N/A'}</div></td>
                    <td><div class="value">${person.postalAddress ? formatAddress(person.postalAddress) : 'N/A'}</div></td>
                    <td><div class="value">${person.responsibleFor ? formatStringValue(person.responsibleFor) : 'N/A'}</div></td>
                </tr>
                `).join('') || '<tr><td colspan="9"><div class="value">No responsible persons provided</div></td></tr>'}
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
                ${notifiedKinds?.map((kind, index: number) => `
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
                `).join('') || '<tr><td colspan="10"><div class="value">No notified kinds provided</div></td></tr>'}
            </table>
            <table>
                <tr class="title">
                    <td><div class="label">Date of Purchase</div></td>
                    <td><div class="label">Permitted for Sale Up To</div></td>
                    <td><div class="label">Tag No</div></td>
                </tr>
                ${notifiedKinds?.map((kind, index: number) => `
                <tr>
                    <td><div class="value">${kind.billDate ? formatDate(kind.billDate) : 'N/A'}</div></td>
                    <td><div class="value">${kind.permittedForSaleUpTo ? formatDate(kind.permittedForSaleUpTo) : 'N/A'}</div></td>
                    <td><div class="value">${kind.tagNo || 'N/A'}</div></td>
                </tr>
                `).join('') || '<tr><td colspan="10"><div class="value">No notified kinds provided</div></td></tr>'}
            </table>

            <!-- R&D Details -->
            <h3>R&D Details</h3>
            <table>
                <tr>
                    <td><div class="label">R&D Unit Address</div><div class="value">${rdPersonalDetails?.unitAddress ? formatAddress(rdPersonalDetails.unitAddress) : 'N/A'}</div></td>
                    <td><div class="label">Date of Establishment</div><div class="value">${rdPersonalDetails?.dateOfEstablishment ? formatDate(rdPersonalDetails.dateOfEstablishment) : 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Head of R&D</div><div class="value">${rdPersonalDetails?.persons?.[0]?.personName || 'N/A'}</div></td>
                    <td><div class="label">Father Name</div><div class="value">${rdPersonalDetails?.persons?.[0]?.fatherName || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Age</div><div class="value">${rdPersonalDetails?.persons?.[0]?.personAge || 'N/A'}</div></td>
                    <td><div class="label">Designation</div><div class="value">${rdPersonalDetails?.persons?.[0]?.personType === 'OTHERS' ? rdPersonalDetails?.persons?.[0].otherPersonType || 'N/A':  rdPersonalDetails?.persons?.[0].personType || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">DOJ</div><div class="value">${formattedDate(rdPersonalDetails?.persons?.[0]?.personDOJ ?? "") || 'N/A'}</div></td>
                </tr>
            </table>
            <table>
                <tr>
                    <td><div class="label">DSIR Recognized</div><div class="value">${rdPersonalDetails?.isDsirRegister ? 'YES' : 'NO'}</div></td>
                    <td><div class="label">DSIR Registration Number.</div><div class="value">${rdPersonalDetails?.dsirRegisterNo || 'N/A'}</div></td>
                    <td><div class="label">DSIR Date of Validity</div><div class="value">${rdPersonalDetails?.dsirRegisterDateOfValidity ? formatDate(rdPersonalDetails.dsirRegisterDateOfValidity) : 'N/A'}</div></td>
                </tr>
            </table>
            <table>
                <tr>
                    <td><div class="label">Other University Registered</div><div class="value">${rdPersonalDetails?.otherUniversity?.registerOtherUniversity ? 'YES' : 'NO'}</div></td>
                    <td><div class="label">University Registration No.</div><div class="value">${rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityNo || 'N/A'}</div></td>
                    <td><div class="label">Recognized By</div><div class="value">${rdPersonalDetails?.otherUniversity?.recognizedBy ?? 'N/A'}</div></td>
                    <td><div class="label">University Registration Date</div><div class="value">${rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityDate ? formatDate(rdPersonalDetails.otherUniversity.dsirRegisterUniversityDate) : 'N/A'}</div></td>
                </tr>
            </table>

            <!-- Staff Details -->
            <h3>Staff Details</h3>
            <table>
                <tr>
                    <td><div class="label">Breeding Staff</div><div class="value">${rdPersonalFacilities?.breedingStaff || 'N/A'}</div></td>
                    <td><div class="label">Seed Production Staff</div><div class="value">${rdPersonalFacilities?.seedProductionStaff || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Seed Processing Staff</div><div class="value">${rdPersonalFacilities?.seedProcessingStaff || 'N/A'}</div></td>
                    <td><div class="label">Seed analyst & testing staff</div><div class="value">${rdPersonalFacilities?.seedAnalystStaff || 'N/A'}</div></td>
                </tr>
            </table>

            <!-- Germplasm Details -->
            <h3>Germplasm Details</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Number of Lines</div></td>
                    <td><div class="label">Origin</div></td>
                </tr>
                ${rdGermplasmDetails?.map((germplasm, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${germplasm.crop || 'N/A'}</div></td>
                    <td><div class="value">${germplasm.noOfLines || 'N/A'}</div></td>
                    <td><div class="value">${germplasm.country || 'N/A'}</div></td>
                </tr>
                `).join('') || '<tr><td colspan="4"><div class="value">No germplasm details provided</div></td></tr>'}
            </table>

            <!-- R&D Farm Details -->
            <h3>R&D Farm Details</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Type of R&D</div></td>
                    <td><div class="label">Address</div></td>
                    <td><div class="label">Survey Number</div></td>
                    <td><div class="label">Area (in Acres)</div></td>
                    <td><div class="label">Irrigation Facilities</div></td>
                    <td><div class="label">Mechanization Details</div></td>
                    <td><div class="label">Type of Ownership</div></td>
                </tr>
                ${rAndDFarm?.map((farm, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${farm.type || 'N/A'}</div></td>
                    <td><div class="value">${formatAddress(farm.farmDetails.address) || 'N/A'}</div></td>
                    <td><div class="value">${farm.farmDetails?.surveyNumber || 'N/A'}</div></td>
                    <td><div class="value">${farm.farmDetails?.areaInAcres || 'N/A'}</div></td>
                    <td><div class="value">${farm.farmDetails?.irrigationFacility || 'N/A'}</div></td>
                    <td><div class="value">${farm.farmDetails?.mechanizationDetails || 'N/A'}</div></td>
                    <td><div class="value">${
                    farm.farmDetails?.typeOfOwnership === "Rented"
                        ? `${farm.farmDetails.typeOfOwnership} upto ${formatDate(farm.farmDetails.dateOfValidity as Date)|| ''}`
                        : (farm.farmDetails?.typeOfOwnership || 'N/A')
                    }</div></td>
                </tr>
                `).join('') || '<tr><td colspan="7"><div class="value">No farm details provided</div></td></tr>'}
            </table>

            <!-- Seed Testing Laboratories -->
            <h3>Seed Testing Laboratories</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Seed Testing Laboratories</div></td>
                    <td><div class="label">${seedTestingLaboratories === true ? 'YES' : seedTestingLaboratories === false ?  'NO' : 'N/A'}</div></td>
                </tr>
            </table>

            <!-- Details of Non-Notified Varieties -->
            <h3>Details of Non-Notified Varieties to be Handled</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Name of Variety</div></td>
                    <td><div class="label">Suitability</div></td>
                    <td><div class="label">Adaptability to Andhra Pradesh</div></td>
                    <td><div class="label">Response to Pest & Diseases</div></td>
                    <td><div class="label">Expected Yield Potential (qtls/ha)</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${nonNotifiedVarieties?.map((variety, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${variety.NameOfCrop || 'N/A'}</div></td>
                    <td><div class="value">${variety.nameOfVariety || 'N/A'}</div></td>
                    <td><div class="value">${variety.suitability || 'N/A'}</div></td>
                    <td><div class="value">${variety.adaptability === true ? 'Yes' : 'No'}</div></td>
                    <td><div class="value">${variety.responseToPest || 'N/A'}</div></td>
                    <td><div class="value">${variety.expectedYeild || 'N/A'}</div></td>
                    <td><div class="value">${(variety as NonNotifiedVarieties).status || 'Pending'}</div></td>
                </tr>
                `).join('') || '<tr><td colspan="11"><div class="value">No non-notified varieties provided</div></td></tr>'}
            </table>
            <table>
                <tr class="title">
                    <td><div class="label">Average Yield obtained in trails conducted in AP (qtls/ha)</div></td>
                    <td><div class="label">How many trails conducted in AP</div></td>
                    <td><div class="label">Locations of trails conducted in AP</div></td>
                    <td><div class="label">Trail conducted in AP Season and year</div></td>
                    <td><div class="label">Name of Breeder</div></td>
                    <td><div class="label">Breeder educational qualification</div></td>
                </tr>
                ${nonNotifiedVarieties?.map((variety, index: number) => `
                <tr>
                    <td><div class="value">${variety.averageYield || 'N/A'}</div></td>
                    <td><div class="value">${variety.howManyTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.locationTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.seasonAndYear || 'N/A'}</div></td>
                    <td><div class="value">${variety.breederDetails?.name || 'N/A'}</div></td>
                    <td><div class="value">${variety.breederDetails?.educationalQualification || 'N/A'}</div></td>
                </tr>
                `).join('') || '<tr><td colspan="11"><div class="value">No non-notified varieties provided</div></td></tr>'}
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

async function generatePdf(applicationId: string, application: SeedsStateBothApplication, htmlContent: string, token: string): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({
        format: "A4",
        margin: {
            top: "1cm",
            bottom: "1cm",
            right: "0.5cm",
            left: "0.5cm"
        }
    });
    await browser.close();
    const document = await savePdf(pdfBuffer, "snapShot", applicationId);
    const docs: Document[] = [];
    docs.push(document);
    try {
        await setPdfInSeedsBothApplication(application, docs, token);
    } catch (error) {
        console.warn("Failed to update application with new snapshot (likely due to permissions):", error);
    }
    return Buffer.from(pdfBuffer);
}

export const seedsBothPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string,
): Promise<Buffer> => {
    try {
        const application = await findSeedsStateBothApplicationById(id, token);
        const formData = application.formData;
        const referenceNo = application.referenceNo ?? "";
        const type = application.applicationForm?.type ?? "" as Type;
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? "";
        formData.responsiblePersons.map((x) => {
            if (x.aadharNumber) {
                x.aadharNumber = decryptAadhaar(x.aadharNumber);
            }
        });
        const htmlContent = await renderHtml(formData, referenceNo, type, application);
        const pdfBuffer = await generatePdf(id, application, htmlContent, token);

        return pdfBuffer;
    } catch (error) {
        console.error("Error generating PDF snapShot:", error);
        throw new Error("Failed to generate PDF snapShot");
    }
};

const setPdfInSeedsBothApplication = async (
    application: SeedsStateBothApplication,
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
    await updateSeedsStateBothApplication(application.id ?? '', application, token);
};