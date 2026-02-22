'use server';

import { savePdf } from '@/components/utils/getPdf';
import {
    getDistrictName,
    getMandalName,
    getSnapShotStyles,
    getSubDivisionName,
    getVillageName,
    formattedDate,
} from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { SourceCertificate } from '@/sharedinterfaces/additionalInterfaces/sourceCertificate.interface';
import { SeedsPersonResponsible } from '@/sharedinterfaces/person/person.interface';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { Level } from '@/sharedutilities/enum/level';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import puppeteer from 'puppeteer';
import { AmendmentType, SeedsFormDataType, SeedsStateFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { Application } from '@/sharedinterfaces/application/Application.interface';
import { findApplicationByID, updateApplication } from '@/actions/application/application';
import { StateAmendment } from '@/sharedutilities/enum/amendments';
import { StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { preAuthorizeForDocUpload } from '@/actions/admin/authorizeAdmin';
import { ProcessingAddressDetails } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { Kind } from '@/sharedinterfaces/additionalInterfaces/notifiedKind.interface';
import { NonNotifiedVarieties } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface';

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

async function renderHtml(application: Application): Promise<string> {
    const styles = getSnapShotStyles();
    const isDistrict = application?.applicationForm?.level === Level.DISTRICT;
    const isState = !isDistrict;
    const amendmentType = (application?.amendmentData as AmendmentType).firmType;
    const type = application?.applicationForm?.type;
    const formData = (application?.formData || {}) as
        | SeedsDistrictFormData
        | SeedsStateNotifiedFormData
        | SeedsStateNonNotifiedFormData
        | SeedsStateBothFormData;
    const amendmentData = application?.amendmentData as StateAmendmentType;
    const referenceNo = application?.referenceNo || 'N/A';
    const storageAddresses =
        type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_STORAGE_UNIT
            ? amendmentData.inclusionOfStorageUnit?.oldStorageAddresses
            : formData?.storageAddresses;
    const processingAddresses =
        type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT
            ? amendmentData.inclusionOfProcessingUnit?.oldProcessingAddresses
            : (formData as SeedsStateFormDataType)?.processingAddresses;
    const isLegacyLicense = formData?.isLegacyLicense && formData?.legacyId;
    const notifiedKinds =
        type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES
            ? amendmentData.inclusionOfNotifiedVarietiesForSale?.oldNotifiedKinds
            : amendmentType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES
              ? amendmentData.inclusionOfBothNotifiedNonNotifiedVarieties?.oldNotifiedKinds
              : (formData as SeedsStateNotifiedFormData | SeedsStateBothFormData)?.notifiedKinds;
    const nonNotifiedVarieties =
        type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES
            ? amendmentData.inclusionOfNonNotifiedVarietiesForSale?.oldNonNotifiedVarieties
            : amendmentType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES
              ? amendmentData.inclusionOfBothNotifiedNonNotifiedVarieties?.oldNonNotifiedVarieties
              : amendmentType === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE
                ? amendmentData.inclusionOfNewlyImportedVarieties?.oldNonNotifiedVarieties
                : (formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData)?.nonNotifiedVarieties;

    const rAndDFarm =
        type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES
            ? amendmentData.inclusionOfNonNotifiedVarietiesForSale?.rAndDFarm
            : amendmentType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES
              ? amendmentData.inclusionOfBothNotifiedNonNotifiedVarieties?.rAndDFarm
              : amendmentType === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE
                ? amendmentData.inclusionOfNewlyImportedVarieties?.rAndDFarm
                : (formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData)?.rAndDFarm;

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
                    <div class="label marginLeft">Date: <span class="applicationNo">${new Date().toLocaleDateString()}</span></div>
                </div>
                <div class="${isDistrict ? 'district-heading' : 'heading'} margin-top-20">
                    <span class="heading-underline"><span class="colour-green">AG</span>riculture <span class="colour-green">I</span>nput <span class="colour-green">L</span>icensing <span class="colour-green">E</span>ngine <span class="colour-green">(AGILE)</span></span>
                </div>
                <div class="${isDistrict ? 'district-subTitle' : 'subTitle'}">
                    <span class="subTitle-underline">Online ${isDistrict ? 'District' : 'State'} Seed License Application Form</span>
                </div>
            </div>

            <div class="field-container">
                <div class="label">Name of the Firm:</div>
                <div class="value">${type === Type.AMMENDMENT && amendmentType === StateAmendment.CHANGE_OF_FIRM_NAME ? amendmentData.changeOfFirmName.oldFirmName : (formData as SeedsFormDataType)?.firmDetails?.firmName || 'N/A'}</div>
            </div>
            <div class="field-container">
                <div class="label">Type of the Application:</div>
                <div class="value">${type}</div>
            </div>

            <div class="field-container">
                <div class="label">Amendment Type:</div>
                <div class="value">${amendmentType}</div>
            </div>

            <!-- Firm Details -->
            <h3> ${type === Type.AMMENDMENT && amendmentType === StateAmendment.CHANGE_OF_FIRM_NAME ? 'Old' : ''} Firm Details</h3>
            <div class="field-container">
                <div class="label">Name of the Firm:</div>
                <div class="value">${amendmentType === StateAmendment.CHANGE_OF_FIRM_NAME ? amendmentData.changeOfFirmName.oldFirmName : formData?.firmDetails?.firmName || 'N/A'}</div>
            </div>
            <div class="field-container">
                <div class="label">Capacity of the Firm:</div>
                <div class="value">${formData?.firmDetails?.firmCapacity || 'N/A'}</div>
            </div>
            <div class="field-container">
                <div class="label">Type of the Firm:</div>
                <div class="value">${formData?.firmDetails?.firmType ? formatStringValue(formData.firmDetails.firmType) : 'N/A'}</div>
            </div>
            <div class="field-container">
                <div class="label">Mail id:</div>
                <div class="value">${formData?.firmDetails?.emailID || 'N/A'}</div>
            </div>


            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.CHANGE_OF_FIRM_NAME
                    ? `
            <h3>New Firm Details</h3>
            <div class="field-container">
                <div class="label">Name of the Firm:</div>
                <div class="value">${amendmentData.changeOfFirmName?.firmName || 'N/A'}</div>
            </div>
            <div class="field-container">
               <div class="label">Capacity of the Firm:</div>
                <div class="value">${amendmentData.changeOfFirmName?.firmCapacity || 'N/A'}</div>
            </div>
            <div class="field-container">
               <div class="label">Type of the Firm:</div>
                <div class="value">${amendmentData.changeOfFirmName?.firmType || 'N/A'}</div>
            </div>
            <div class="field-container">
                 <div class="label">Mail id:</div>
                <div class="value">${amendmentData.changeOfFirmName?.emailID || 'N/A'}</div>
            </div>
            `
                    : ''
            }

            <!-- Applicant Details -->
            <h3>Applicant Details</h3>
            <table>
                <tr>
                    <td><div class="label">Name of the Applicant</div><div class="value">${formData?.applicantDetails?.fullName || 'N/A'}</div></td>
                    <td><div class="label">Father Name</div><div class="value">${formData?.applicantDetails?.fatherName || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Age</div><div class="value">${formData?.applicantDetails?.age || 'N/A'}</div></td>
                    <td><div class="label">Ph.No.</div><div class="value">${formData?.applicantDetails?.mobileNumber || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Land line Number(Optional)</div><div class="value">${formData?.applicantDetails?.landLineNumber || 'N/A'}</div></td>
                    <td><div class="label">Aadhar No.</div><div class="value">${formData?.applicantDetails?.aadharNumber ? decryptAadhaar(formData.applicantDetails.aadharNumber) : 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Email ID</div><div class="value">${formData?.applicantDetails?.emailID ?? 'N/A'}</div></td>
                    <td><div class="label">PAN Number</div><div class="value">${formData?.applicantDetails?.panNumber ?? 'N/A'}</div></td>
                </tr>
      
                <tr>
                    <td><div class="label">Company Name</div><div class="value">${(formData as SeedsDistrictFormData)?.applicantDetails?.companyName || 'N/A'}</div></td>
                    <td><div class="label">GST Number</div><div class="value">${(formData as SeedsDistrictFormData)?.applicantDetails?.gstNumber || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Permanent Address of the Applicant</div><div class="value">${formData?.permanentAddress ? formatAddress(formData.permanentAddress) : 'N/A'}</div></td>
                    <td><div class="label">Postal Address of the Applicant</div><div class="value">${formData?.postalAddress ? formatAddress(formData.postalAddress) : 'N/A'}</div></td>
                </tr>
            </table>

            <!-- Place of Business  (Sale Address)-->
            <h2 class="colour-blue">Place of Business</h2>

            <h3>${type === Type.AMMENDMENT && amendmentType === StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS ? 'Old' : ''} Place of Sale</h3>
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
                    formData?.saleAddress
                        ? `
                <tr>
                    <td><div class="value">1</div></td>
                    <td><div class="value">${amendmentType === StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS ? formatAddress(amendmentData.changeOfFirmSaleAddress.oldAddress) : formatAddress(formData.saleAddress)}</div></td>
                    <td><div class="value">${formData.saleAddress.processingType || 'N/A'}</div></td>
                    <td><div class="value">${formData.saleAddress.dateOfProcessing ? formatDate(formData.saleAddress.dateOfProcessing) : 'N/A'}</div></td>
                    <td><div class="value">${formData.saleAddress?.coordinates ? formData.saleAddress?.coordinates : 'N/A'}</div></td>
                    <td><div class="value">${formData.saleAddress?.status || "Approved / Rejected"}</div></td>
                </tr>
                `
                        : `<tr><td colspan="${isState ? 6 : 4}"><div class="value">No sale addresses provided</div></td></tr>`
                }
            </table>

            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS
                    ? `
            <h3>New Place of Sale</h3>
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
                    amendmentData.changeOfFirmSaleAddress
                        ? `
                <tr>
                    <td><div class="value">1</div></td>
                    <td><div class="value">${formatAddress(amendmentData.changeOfFirmSaleAddress.address)}</div></td>
                    <td><div class="value">${(amendmentData as StateAmendmentType).changeOfFirmSaleAddress?.address?.processingType || 'N/A'}</div></td>
                    <td><div class="value">${amendmentData.changeOfFirmSaleAddress.address.dateOfProcessing ? formatDate(amendmentData.changeOfFirmSaleAddress.address.dateOfProcessing) : 'N/A'}</div></td>
                    <td><div class="value">${amendmentData.changeOfFirmSaleAddress.address?.coordinates ? amendmentData.changeOfFirmSaleAddress.address?.coordinates : 'N/A'}</div></td>
                    <td><div class="value">${amendmentData.changeOfFirmSaleAddress.address?.status || "Approved / Rejected"}</div></td>
                </tr>
                `
                        : `<tr><td colspan="${isState ? 6 : 4}"><div class="value">No new sale address provided</div></td></tr>`
                }
            </table>
            `
                    : ''
            }

            <!-- Place of Storage -->
            <h3>${type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_STORAGE_UNIT ? 'Old' : ''} Place of Storage</h3>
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
                    <td><div class="value">${addr?.coordinates ? addr?.coordinates : 'N/A'}</div></td>
                    <td><div class="value">${addr?.status || "Approved / Rejected"}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    `<tr><td colspan="${isState ? 6 : 4}"><div class="value">No storage addresses provided</div></td></tr>`
                }
            </table>

            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_STORAGE_UNIT
                    ? `
            <h3>Additional Storage Units</h3>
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
                    amendmentData.inclusionOfStorageUnit?.storageAddresses
                        ?.map(
                            (addr: Address, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${formatAddress(addr)}</div></td>
                    <td><div class="value">${addr.processingType || 'N/A'}</div></td>
                    <td><div class="value">${addr.dateOfProcessing ? formatDate(addr.dateOfProcessing) : 'N/A'}</div></td>
                    <td><div class="value">${addr?.coordinates ? addr?.coordinates : 'N/A'}</div></td>
                    <td><div class="value">${addr?.status || "Approved / Rejected"}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    `<tr><td colspan="${isState ? 6 : 4}"><div class="value">No additional storage units provided</div></td></tr>`
                }
            </table>
            `
                    : ''
            }

            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.DELETION_OF_STORAGE_UNIT
                    ? `
            <h3>Storage Units to Delete</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Address</div></td>
                    ${
                        isState
                            ? `
                    <td><div class="label">Own/Rented</div></td>
                    <td><div class="label">Date of Validity</div></td>
                    `
                            : ''
                    }
                    <td><div class="label">Geo Location</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    amendmentData.deletionOfStorageUnit?.addresses
                        ?.map(
                            (addr: Address, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${formatAddress(addr)}</div></td>
                    ${
                        isState
                            ? `
                    <td><div class="value">${addr.processingType || 'N/A'}</div></td>
                    <td><div class="value">${addr.dateOfProcessing ? formatDate(addr.dateOfProcessing) : 'N/A'}</div></td>
                    `
                            : ''
                    }
                    <td><div class="value">${addr?.coordinates ? addr?.coordinates : 'N/A'}</div></td>
                    <td><div class="value">${addr?.status || "Approved / Rejected"}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    `<tr><td colspan="${isState ? 6 : 4}"><div class="value">No storage units to delete provided</div></td></tr>`
                }
            </table>
            `
                    : ''
            }
 
            ${
                isState
                    ? isLegacyLicense && type === Type.AMMENDMENT && amendmentType !== StateAmendment.INCLUSION_OF_PROCESSING_UNIT
                        ? `<h3> Place of Processing and Packing</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Address</div></td>
                    
                    <td><div class="label">Geo Location</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    (
                        (formData as SeedsStateNotifiedFormData | SeedsStateNonNotifiedFormData | SeedsStateBothFormData)
                            .processingAddresses as Address[]
                    )
                        ?.map(
                            (addr, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${addr.isOutsideAp ? 'Outside AP' : type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT ? formatAddress(addr as Address) : formatAddress(addr)}</div></td>
                  
                    <td><div class="value">${addr?.coordinates ? addr?.coordinates : 'N/A'}</div></td>
                    <td><div class="value">${addr?.status || "Approved / Rejected"}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="7"><div class="value">No processing addresses provided</div></td></tr>'
                }
            </table>`
                        : `
            <!-- Place of Processing and Packing -->
            <h3>${type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT ? 'Old' : ''} Place of Processing and Packing</h3>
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
                    <td><div class="value">${addr.address?.isOutsideAp ? 'Outside AP' : type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT ? formatAddress(addr.address as Address) : formatAddress(addr.address)}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.type || 'N/A'}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.apsscaNumber || 'N/A'}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.validityDate ? formatDate(addr.processingTypeDetails.validityDate) : 'N/A'}</div></td>
                    <td><div class="value">${addr.address?.coordinates ? addr.address?.coordinates : 'N/A'}</div></td>
                    <td><div class="value">${addr?.address.status || "Approved / Rejected"}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="7"><div class="value">No processing addresses provided</div></td></tr>'
                }
            </table>

            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT
                    ? `
            <h3>Additional Processing Units</h3>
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
                    ((amendmentData as StateAmendmentType).inclusionOfProcessingUnit?.addresses as ProcessingAddressDetails[])
                        ?.map(
                            (addr, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${formatAddress(addr.address)}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.type || 'N/A'}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.apsscaNumber || 'N/A'}</div></td>
                    <td><div class="value">${addr.processingTypeDetails?.validityDate ? formatDate(addr.processingTypeDetails.validityDate) : 'N/A'}</div></td>
                    <td><div class="value">${addr.address?.coordinates ? addr.address?.coordinates : 'N/A'}</div></td>
                    <td><div class="value">${addr?.address.status || "Approved / Rejected"}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    '<tr><td colspan="7"><div class="value">No additional processing units provided</div></td></tr>'
                }
            </table>
            `
                    : ''
            }
            `
                    : ``
            }

            <!-- Ever Convicted -->
            <h3>Ever Convicted under SCO, 1983</h3>
            <table>
                <tr>
                    <td><div class="label">Is Convicted?</div><div class="value">${formData?.convictedDetails?.isConvicted ? 'YES' : 'NO'}</div></td>
                    <td><div class="label">Conviction Description</div><div class="value">${formData?.convictedDetails?.convictedDescription || 'N/A'}</div></td>
                </tr>
            </table>

            <!-- Person Responsible -->
            
            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE
                    ? `
            <h3>Old Person Responsible</h3>
            ${
                !Array.isArray(amendmentData.changeOfPersonResponsible.oldPerson)
                    ? ` 
             <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name</div></td>
                    <td><div class="label">Father Name</div></td>
                    <td><div class="label">Age</div></td>
                    <td><div class="label">Designation</div></td>
                    <td><div class="label">Aadhaar No.</div></td>
                </tr>
             
                <tr>
                    <td><div class="value">1</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).name || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).fatherName || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).age || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).designation || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).aadharNumber ? decryptAadhaar((amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).aadharNumber ?? '') : 'N/A'}</div></td>
                </tr>
             
            </table>
            <table>
                <tr class="title">
                    <td><div class="label">Phone No.</div></td>
                    <td><div class="label">Email ID</div></td>
                    <td><div class="label">Residential Address</div></td>
                    <td><div class="label">Postal Address</div></td>
                    <td><div class="label">Responsible For</div></td>
                </tr>
           
                <tr>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).mobileNumber || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).emailID || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).residentialAddress ? formatAddress((amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).residentialAddress ?? ({} as Address)) : 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).postalAddress ? formatAddress((amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).postalAddress ?? ({} as Address)) : 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).responsibleFor ? formatStringValue((amendmentData.changeOfPersonResponsible.oldPerson as SeedsPersonResponsible).responsibleFor ?? '') : 'N/A'}</div></td>
                </tr>
            
            </table>
            `
                    : `
            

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
                        Array.isArray(amendmentData.changeOfPersonResponsible.oldPerson) &&
                        amendmentData.changeOfPersonResponsible.oldPerson.length > 0
                            ? amendmentData.changeOfPersonResponsible.oldPerson
                                  .map(
                                      (person, index) => `
                        <tr>
                            <td><div class="value">${index + 1}</div></td>
                            <td><div class="value">${person.name || 'N/A'}</div></td>
                            <td><div class="value">${person.fatherName || 'N/A'}</div></td>
                            <td><div class="value">${person.age || 'N/A'}</div></td>
                            <td><div class="value">${person.designation || 'N/A'}</div></td>
                            <td><div class="value">${person.aadharNumber ? decryptAadhaar(person.aadharNumber ?? '') : 'N/A'}</div></td>
                        </tr>
                                    `
                                  )
                                  .join('')
                            : `<tr><td colspan="6"><div class="value">No old responsible persons provided</div></td></tr>`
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
                            Array.isArray(amendmentData.changeOfPersonResponsible.oldPerson) &&
                            amendmentData.changeOfPersonResponsible.oldPerson.length > 0
                                ? amendmentData.changeOfPersonResponsible.oldPerson
                                      .map(
                                          (person) => `
                            <tr>
                                <td><div class="value">${person.mobileNumber || 'N/A'}</div></td>
                                <td><div class="value">${person.emailId || 'N/A'}</div></td>
                                <td><div class="value">${person.residentialAddress ? formatAddress(person.residentialAddress as Address) : 'N/A'}</div></td>
                                <td><div class="value">${person.postalAddress ? formatAddress(person.postalAddress) : 'N/A'}</div></td>
                                <td><div class="value">${person.responsibleFor ? formatStringValue(person.responsibleFor) : 'N/A'}</div></td>
                            </tr>
                                        `
                                      )
                                      .join('')
                                : `<tr><td colspan="5"><div class="value">No old responsible persons provided</div></td></tr>`
                        }
                    </table>
            `
            }
            `
                    : `
                    <h3> Person Responsible</h3>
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
                    (formData?.responsiblePersons as SeedsPersonResponsible[])
                        ?.map(
                            (person: SeedsPersonResponsible, index: number) => `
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
                        .join('') || `<tr><td colspan="6"><div class="value">No responsible persons provided</div></td></tr>`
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
                    (formData?.responsiblePersons as SeedsPersonResponsible[])
                        ?.map(
                            (person: SeedsPersonResponsible, index: number) => `
                <tr>
                    <td><div class="value">${person.mobileNumber || 'N/A'}</div></td>
                    <td><div class="value">${person.emailID || 'N/A'}</div></td>
                    <td><div class="value">${person.residentialAddress ? formatAddress(person.residentialAddress) : 'N/A'}</div></td>
                    <td><div class="value">${person.postalAddress ? formatAddress(person.postalAddress) : 'N/A'}</div></td>
                    <td><div class="value">${person.responsibleFor ? formatStringValue(person.responsibleFor) : 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') || `<tr><td colspan="5"><div class="value">No responsible persons provided</div></td></tr>`
                }
            </table>
                    `
            }

            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE
                    ? `
            <h3>New Person Responsible</h3>
           ${
               !Array.isArray(amendmentData.changeOfPersonResponsible.newPerson)
                   ? ` 
             <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name</div></td>
                    <td><div class="label">Father Name</div></td>
                    <td><div class="label">Age</div></td>
                    <td><div class="label">Designation</div></td>
                    <td><div class="label">Aadhaar No.</div></td>
                </tr>
             
                <tr>
                    <td><div class="value">1</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).name || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).fatherName || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).age || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).designation || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).aadharNumber ? decryptAadhaar((amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).aadharNumber ?? '') : 'N/A'}</div></td>
                </tr>
             
            </table>
            <table>
                <tr class="title">
                    <td><div class="label">Phone No.</div></td>
                    <td><div class="label">Email ID</div></td>
                    <td><div class="label">Residential Address</div></td>
                    <td><div class="label">Postal Address</div></td>
                    <td><div class="label">Responsible For</div></td>
                </tr>
           
                <tr>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).mobileNumber || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).emailID || 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).residentialAddress ? formatAddress((amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).residentialAddress ?? ({} as Address)) : 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).postalAddress ? formatAddress((amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).postalAddress ?? ({} as Address)) : 'N/A'}</div></td>
                    <td><div class="value">${(amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).responsibleFor ? formatStringValue((amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible).responsibleFor ?? '') : 'N/A'}</div></td>
                </tr>
            
            </table>
            `
                   : `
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
                        Array.isArray(amendmentData.changeOfPersonResponsible.newPerson) &&
                        amendmentData.changeOfPersonResponsible.newPerson.length > 0
                            ? amendmentData.changeOfPersonResponsible.newPerson
                                  .map(
                                      (person, index) => `
                        <tr>
                            <td><div class="value">${index + 1}</div></td>
                            <td><div class="value">${person.name || 'N/A'}</div></td>
                            <td><div class="value">${person.fatherName || 'N/A'}</div></td>
                            <td><div class="value">${person.age || 'N/A'}</div></td>
                            <td><div class="value">${person.designation || 'N/A'}</div></td>
                            <td><div class="value">${person.aadharNumber ? decryptAadhaar(person.aadharNumber ?? '') : 'N/A'}</div></td>
                        </tr>
                                    `
                                  )
                                  .join('')
                            : `<tr><td colspan="6"><div class="value">No new responsible persons provided</div></td></tr>`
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
                            Array.isArray(amendmentData.changeOfPersonResponsible.newPerson) &&
                            amendmentData.changeOfPersonResponsible.newPerson.length > 0
                                ? amendmentData.changeOfPersonResponsible.newPerson
                                      .map(
                                          (person) => `
                            <tr>
                                <td><div class="value">${person.mobileNumber || 'N/A'}</div></td>
                                <td><div class="value">${person.emailId || 'N/A'}</div></td>
                                <td><div class="value">${person.residentialAddress ? formatAddress(person.residentialAddress as Address) : 'N/A'}</div></td>
                                <td><div class="value">${person.postalAddress ? formatAddress(person.postalAddress) : 'N/A'}</div></td>
                                <td><div class="value">${person.responsibleFor ? formatStringValue(person.responsibleFor) : 'N/A'}</div></td>
                            </tr>
                                        `
                                      )
                                      .join('')
                                : `<tr><td colspan="5"><div class="value">No new responsible persons provided</div></td></tr>`
                        }
                    </table>
            `
           }
            `
                    : ''
            }




            ${
                isDistrict
                    ? `
            <!-- Details of Seeds to be Handled -->
            <h3>Details of Seeds to be Handled</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Firm Name</div></td>
                    <td><div class="label">Firm Address</div></td>
                    <td><div class="label">License Number</div></td>
                    <td><div class="label">Expiry Date</div></td>
                    <td><div class="label">Crop Kind</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    (formData as SeedsDistrictFormData).sourceCertificateDetails
                        ?.map(
                            (detail: SourceCertificate, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${detail.firmName || 'N/A'}</div></td>
                    <td><div class="value">${detail.firmAddress || 'N/A'}</div></td>
                    <td><div class="value">${detail.licenseNumber || 'N/A'}</div></td>
                    <td><div class="value">${detail.expiryDate ? formatDate(detail.expiryDate) : 'N/A'}</div></td>
                    <td><div class="value">${detail.cropKind || 'N/A'}</div></td>
                    <td><div class="value">${detail.status || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    '<tr><td colspan="6"><div class="value">No source certificate details provided</div></td></tr>'
                }
            </table>
            `
                    : ''
            }

   
        <!-- Details of Notified Kinds or Varieties to be Handled -->
     
            ${
                isState && amendmentType !== StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE
                    ? `
                 <h3>${(type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES) || amendmentType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES ? 'Old' : ''} Details of Notified Kinds or Varieties to be Handled</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Variety</div></td>
                    <td><div class="label">Class of Seed</div></td>
                    <td><div class="label">Purchased Quantity (Kgs)</div></td>
                    <td><div class="label">Bill No</div></td>
                    <td><div class="label">Purchase From</div></td>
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
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="7"><div class="value">No notified kinds provided</div></td></tr>'
                }
            </table>

            <table>
                <tr class="title">
                    <td><div class="label">Date of Purchase</div></td>
                    <td><div class="label">Permitted for Sale Up To</div></td>
                    <td><div class="label">Tag No</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    notifiedKinds
                        ?.map(
                            (kind, index: number) => `
                <tr>
                    <td><div class="value">${kind.billDate ? formatDate(kind.billDate) : 'N/A'}</div></td>
                    <td><div class="value">${kind.permittedForSaleUpTo ? formatDate(kind.permittedForSaleUpTo) : 'N/A'}</div></td>
                    <td><div class="value">${kind.tagNo || 'N/A'}</div></td>
                    <td><div class="value">${(kind as Kind).status || 'Pending'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="3"><div class="value">No notified kinds provided</div></td></tr>'
                }
            </table> `
                    : ''
            }

   
        <!-- Details of Non Notified Kinds or Varieties to be Handled -->

           ${
               isState && amendmentType !== StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES
                   ? `       <h3>${type === Type.AMMENDMENT && (amendmentType === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES || amendmentType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES || amendmentType === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE) ? 'Old' : ''} Details of Non Notified Kinds or Varieties to be Handled</h3>
            <table>
                <tr class="title">
                   <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Variety</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Suitability</div></td>
                    <td><div class="label">Adaptability</div></td>
                    <td><div class="label">Response to Pest</div></td>
                </tr>
                ${
                    nonNotifiedVarieties
                        ?.map(
                            (variety, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${variety.nameOfVariety || 'N/A'}</div></td>
                    <td><div class="value">${variety.NameOfCrop || 'N/A'}</div></td>
                    <td><div class="value">${variety.suitability || 'N/A'}</div></td>
                    <td><div class="value">${variety.adaptability || 'N/A'}</div></td>
                    <td><div class="value">${variety.responseToPest || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    '<tr><td colspan="2"><div class="value">No new non-notified varieties provided</div></td></tr>'
                }
            </table>
            <table>
                <tr class="title">
                <td><div class="label">Expected Yield</div></td>
                    <td><div class="label">Average Yield</div></td>
                    <td><div class="label">Location Trials</div></td>
                    <td><div class="label">How Many Trials</div></td>
                    <td><div class="label">Season and Year</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    nonNotifiedVarieties
                        ?.map(
                            (variety, index: number) => `
                <tr>
                    <td><div class="value">${variety.expectedYeild || 'N/A'}</div></td>
                    <td><div class="value">${variety.averageYield || 'N/A'}</div></td>
                    <td><div class="value">${variety.locationTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.howManyTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.seasonAndYear || 'N/A'}</div></td>
                    <td><div class="value">${(variety as NonNotifiedVarieties).status || 'Pending'}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    '<tr><td colspan="2"><div class="value">No new non-notified varieties provided</div></td></tr>'
                }
            </table>`
                   : ''
           }


    <!-- New Notified Kinds or Varieties to be Handled -->

            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES
                    ? `
            <!-- New Notified Kinds or Varieties to be Handled -->
            <h3>New Notified Kinds or Varieties to be Handled</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Variety</div></td>
                    <td><div class="label">Class of Seed</div></td>
                    <td><div class="label">Purchased Quantity (Kgs)</div></td>
                    <td><div class="label">Bill No</div></td>
                    <td><div class="label">Purchase From</div></td>
                </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfNotifiedVarietiesForSale?.notifiedKinds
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
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="7"><div class="value">No new notified kinds provided</div></td></tr>'
                }
            </table>
            <table>
                <tr class="title">
                    <td><div class="label">Date of Purchase</div></td>
                    <td><div class="label">Permitted for Sale Up To</div></td>
                    <td><div class="label">Tag No</div></td>
                    <td><div class="label">Status</div></td>
                 </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfNotifiedVarietiesForSale?.notifiedKinds
                        ?.map(
                            (kind, index: number) => `
                <tr>
                    <td><div class="value">${kind.billDate ? formatDate(kind.billDate) : 'N/A'}</div></td>
                    <td><div class="value">${kind.permittedForSaleUpTo ? formatDate(kind.permittedForSaleUpTo) : 'N/A'}</div></td>
                    <td><div class="value">${kind.tagNo || 'N/A'}</div></td>
                    <td><div class="value">${(kind as Kind).status || 'Pending'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="3"><div class="value">No new notified kinds provided</div></td></tr>'
                }
            </table>
            `
                    : ''
            }

    
   <!--Details of Both Kinds or Varieties to be Handled -->

            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES
                    ? `
         
            <h3>New Notified and Non-Notified Kinds to be Handled</h3>

            <h4>New Notified Kinds or Varieties to be Handled</h4>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Variety</div></td>
                    <td><div class="label">Class of Seed</div></td>
                    <td><div class="label">Purchased Quantity (Kgs)</div></td>
                </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfBothNotifiedNonNotifiedVarieties?.notifiedKinds
                        ?.map(
                            (kind, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${kind.crop || 'N/A'}</div></td>
                    <td><div class="value">${kind.variety || 'N/A'}</div></td>
                    <td><div class="value">${kind.classOfSeed || 'N/A'}</div></td>
                    <td><div class="value">${kind.quantity || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="7"><div class="value">No new notified kinds provided</div></td></tr>'
                }
            </table>
            <table>
                <tr class="title">
                   <td><div class="label">Bill No</div></td>
                    <td><div class="label">Purchase From</div></td>
                    <td><div class="label">Date of Purchase</div></td>
                    <td><div class="label">Permitted for Sale Up To</div></td>
                    <td><div class="label">Tag No</div></td>
                    <td><div class="label">Status</div></td>
                 </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfBothNotifiedNonNotifiedVarieties?.notifiedKinds
                        ?.map(
                            (kind, index: number) => `
                <tr>
                    <td><div class="value">${kind.billNo || 'N/A'}</div></td>
                    <td><div class="value">${kind.universityDetails || 'N/A'}</div></td>
                    <td><div class="value">${kind.billDate ? formatDate(kind.billDate) : 'N/A'}</div></td>
                    <td><div class="value">${kind.permittedForSaleUpTo ? formatDate(kind.permittedForSaleUpTo) : 'N/A'}</div></td>
                    <td><div class="value">${kind.tagNo || 'N/A'}</div></td>
                    <td><div class="value">${(kind as Kind).status || 'Pending'}</div></td>
                 </tr>
                `
                        )
                        .join('') || '<tr><td colspan="3"><div class="value">No new notified kinds provided</div></td></tr>'
                }
            </table>

            <h4>New Non-Notified Kinds or Varieties to be Handled</h4>

            <table>
                <tr class="title">
                   <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Variety</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Suitability</div></td>
                    <td><div class="label">Adaptability</div></td>
                    <td><div class="label">Response to Pest</div></td>
                </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfBothNotifiedNonNotifiedVarieties?.nonNotifiedVarieties
                        ?.map(
                            (variety, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${variety.nameOfVariety || 'N/A'}</div></td>
                    <td><div class="value">${variety.NameOfCrop || 'N/A'}</div></td>
                    <td><div class="value">${variety.suitability || 'N/A'}</div></td>
                    <td><div class="value">${variety.adaptability || 'N/A'}</div></td>
                    <td><div class="value">${variety.responseToPest || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    '<tr><td colspan="2"><div class="value">No new non-notified varieties provided</div></td></tr>'
                }
            </table>
            <table>
                <tr class="title">
                <td><div class="label">Expected Yield</div></td>
                    <td><div class="label">Average Yield</div></td>
                    <td><div class="label">Location Trials</div></td>
                    <td><div class="label">How Many Trials</div></td>
                    <td><div class="label">Season and Year</div></td>
                    <td><div class="label">Name of Breeder</div></td>
                    <td><div class="label">Breeder educational qualification</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfBothNotifiedNonNotifiedVarieties?.nonNotifiedVarieties
                        ?.map(
                            (variety, index: number) => `
                <tr>
                    <td><div class="value">${variety.expectedYeild || 'N/A'}</div></td>
                    <td><div class="value">${variety.averageYield || 'N/A'}</div></td>
                    <td><div class="value">${variety.locationTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.howManyTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.seasonAndYear || 'N/A'}</div></td>
                    <td><div class="value">${variety.breederDetails?.name || 'N/A'}</div></td>
                    <td><div class="value">${variety.breederDetails?.educationalQualification || 'N/A'}</div></td>
                    <td><div class="value">${(variety as NonNotifiedVarieties).status || 'Pending'}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    '<tr><td colspan="2"><div class="value">No new non-notified varieties provided</div></td></tr>'
                }
            </table>
            `
                    : ''
            }


   <!-- New Non-Notified Kinds or Varieties to be Handled -->
            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES
                    ? `
            <!-- New Non-Notified Varieties -->
            <h3>New Non-Notified Kinds or Varieties to be Handled</h3>
            <table>
                <tr class="title">
                   <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Name of Variety</div></td>
                    <td><div class="label">Suitability</div></td>
                    <td><div class="label">Adaptability</div></td>
                    <td><div class="label">Response to Pest</div></td>
                </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedVarieties
                        ?.map(
                            (variety, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${variety.NameOfCrop || 'N/A'}</div></td>
                    <td><div class="value">${variety.nameOfVariety || 'N/A'}</div></td>
                    <td><div class="value">${variety.suitability || 'N/A'}</div></td>
                    <td><div class="value">${variety.adaptability || 'N/A'}</div></td>
                    <td><div class="value">${variety.responseToPest || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    '<tr><td colspan="2"><div class="value">No new non-notified varieties provided</div></td></tr>'
                }
            </table>
             <table>
                <tr class="title">
                    <td><div class="label">Expected Yield</div></td>
                    <td><div class="label">Average Yield</div></td>
                    <td><div class="label">Location Trials</div></td>
                    <td><div class="label">How Many Trials</div></td>
                    <td><div class="label">Season and Year</div></td>
                    <td><div class="label">Status</div></td>
                </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedVarieties
                        ?.map(
                            (variety, index: number) => `
                <tr>
                    <td><div class="value">${variety.expectedYeild || 'N/A'}</div></td>
                    <td><div class="value">${variety.averageYield || 'N/A'}</div></td>
                    <td><div class="value">${variety.locationTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.howManyTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.seasonAndYear || 'N/A'}</div></td>
                    <td><div class="value">${(variety as NonNotifiedVarieties).status || 'Pending'}</div></td>
                </tr>
                `
                        )
                        .join('') ||
                    '<tr><td colspan="2"><div class="value">No new non-notified varieties provided</div></td></tr>'
                }
            </table>
            `
                    : ''
            }


    <!-- Newly Imported Varieties for Sale -->
            ${
                type === Type.AMMENDMENT && amendmentType === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE
                    ? `
            <!-- Newly Imported Varieties for Sale -->
            <h3>Newly Imported Varieties for Sale</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Variety</div></td>
                    <td><div class="label">Suitability</div></td>
                    <td><div class="label">Adaptability</div></td>
                    <td><div class="label">Response to Pest</div></td>
                    <td><div class="label">Expected Yield</div></td>
                </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfNewlyImportedVarieties.nonNotifiedVarieties
                        ?.map(
                            (variety, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${variety.NameOfCrop || 'N/A'}</div></td>
                    <td><div class="value">${variety.nameOfVariety || 'N/A'}</div></td>
                    <td><div class="value">${variety.suitability || 'N/A'}</div></td>
                    <td><div class="value">${variety.adaptability || 'N/A'}</div></td>
                    <td><div class="value">${variety.responseToPest || 'N/A'}</div></td>
                    <td><div class="value">${variety.expectedYeild || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="4"><div class="value">No newly imported varieties provided</div></td></tr>'
                }
            </table>
             <table>
                <tr class="title">
                    <td><div class="label">Average Yield</div></td>
                    <td><div class="label">Location Trials</div></td>
                    <td><div class="label">How Many Trials</div></td>
                    <td><div class="label">Season and Year</div></td>
                    <td><div class="label">Status</div></td>

                </tr>
                ${
                    (amendmentData as StateAmendmentType).inclusionOfNewlyImportedVarieties.nonNotifiedVarieties
                        ?.map(
                            (variety, index: number) => `
                <tr>
                    <td><div class="value">${variety.averageYield || 'N/A'}</div></td>
                    <td><div class="value">${variety.locationTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.howManyTrails || 'N/A'}</div></td>
                    <td><div class="value">${variety.seasonAndYear || 'N/A'}</div></td>
                    <td><div class="value">${(variety as NonNotifiedVarieties).status || 'Pending'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="4"><div class="value">No newly imported varieties provided</div></td></tr>'
                }
            </table>
            `
                    : ''
            }

            ${
                type === Type.AMMENDMENT &&
                (amendmentType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES ||
                    amendmentType === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES ||
                    amendmentType === StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES ||
                    amendmentType === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE)
                    ? `
            <!-- R&D Details -->
            <h3>R&D Details</h3>
            <table>
                <tr>
                    <td><div class="label">R&D Unit Address</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.unitAddress ? formatAddress((formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails.unitAddress ?? ({} as Address)) : 'N/A'}</div></td>
                    <td><div class="label">Date of Establishment</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.dateOfEstablishment ? formatDate((formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails.dateOfEstablishment ?? '') : 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Head of R&D</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.persons?.[0]?.personName || 'N/A'}</div></td>
                    <td><div class="label">Father Name</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.persons?.[0]?.fatherName || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Age</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.persons?.[0]?.personAge || 'N/A'}</div></td>
                    <td><div class="label">Designation</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.persons?.[0]?.personType === 'OTHERS' ? (formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.persons?.[0].otherPersonType || 'N/A':  (formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.persons?.[0].personType || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">DOJ</div><div class="value">${formattedDate((formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.persons?.[0]?.personDOJ ?? "") || 'N/A'}</div></td>
                </tr>
            </table>
            <table>
                <tr>
                    <td><div class="label">DSIR Recognized</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.isDsirRegister ? 'YES' : 'NO'}</div></td>
                    <td><div class="label">DSIR Registration Number.</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.dsirRegisterNo || 'N/A'}</div></td>
                    <td><div class="label">DSIR Date of Validity</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails?.dsirRegisterDateOfValidity ? formatDate((formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalDetails.dsirRegisterDateOfValidity ?? '') : 'N/A'}</div></td>
                </tr>
                ${
                    type === Type.AMMENDMENT &&
                    amendmentType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES
                        ? `
                <tr>
                    <td><div class="label">Other University Registered</div><div class="value">${(formData as SeedsStateBothFormData).rdPersonalDetails?.otherUniversity?.registerOtherUniversity ? 'YES' : 'NO'}</div></td>
                    <td><div class="label">University Registration No.</div><div class="value">${(formData as SeedsStateBothFormData).rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityNo || 'N/A'}</div></td>
                    <td><div class="label">Recognized By</div><div class="value">${(formData as SeedsStateBothFormData).rdPersonalDetails?.otherUniversity?.recognizedBy ?? 'N/A'}</div></td>
                    <td><div class="label">University Registration Date</div><div class="value">${(formData as SeedsStateBothFormData).rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityDate ? formatDate((formData as SeedsStateBothFormData).rdPersonalDetails.otherUniversity?.dsirRegisterUniversityDate ?? '') : 'N/A'}</div></td>
                </tr>
                `
                        : `
                <tr>
                    <td><div class="label">Other University Registered</div><div class="value">${(formData as SeedsStateNonNotifiedFormData).rdPersonalDetails?.otherUniversity?.registerOtherUniversity ? 'YES' : 'NO'}</div></td>
                    <td><div class="label">University Registration No.</div><div class="value">${(formData as SeedsStateNonNotifiedFormData).rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityNo || 'N/A'}</div></td>
                    <td><div class="label">University Registration Date</div><div class="value">${(formData as SeedsStateNonNotifiedFormData).rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityDate ? formatDate((formData as SeedsStateNonNotifiedFormData).rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityDate ?? '') : 'N/A'}</div></td>
                </tr>
                `
                }
            </table>

            <!-- Staff Details -->
            <h3>Staff Details</h3>
            <table>
                <tr>
                    <td><div class="label">Breeding Staff</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalFacilities?.breedingStaff || 'N/A'}</div></td>
                    <td><div class="label">Seed Production Staff</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalFacilities?.seedProductionStaff || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Seed Processing Staff</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalFacilities?.seedProcessingStaff || 'N/A'}</div></td>
                    <td><div class="label">Seed analyst & testing staff</div><div class="value">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdPersonalFacilities?.seedAnalystStaff || 'N/A'}</div></td>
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
                ${
                    (formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).rdGermplasmDetails
                        ?.map(
                            (germplasm, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${germplasm.crop || 'N/A'}</div></td>
                    <td><div class="value">${germplasm.noOfLines || 'N/A'}</div></td>
                    <td><div class="value">${germplasm.country || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="4"><div class="value">No germplasm details provided</div></td></tr>'
                }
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
                    <td><div class="label">Type of Ownership</div></td>
                    <td><div class="label">Mechanization Details</div></td>
                    <td><div class="label">Irrigation Facilities</div></td>
                </tr>
                    ${
                        Array.isArray(rAndDFarm) && rAndDFarm.length > 0
                            ? rAndDFarm
                                  .map(
                                      (farm, index: number) => `
                        <tr>
                        <td><div class="value">${index + 1}</div></td>
                        <td><div class="value">${farm.type || 'N/A'}</div></td>
                        <td><div class="value">${formatAddress(farm.farmDetails?.address) || 'N/A'}</div></td>
                        <td><div class="value">${farm.farmDetails?.surveyNumber || 'N/A'}</div></td>
                        <td><div class="value">${farm.farmDetails?.areaInAcres || 'N/A'}</div></td>
                        <td><div class="value">${farm.farmDetails?.typeOfOwnership || 'N/A'}</div></td>
                        <td><div class="value">${farm.farmDetails?.mechanizationDetails || 'N/A'}</div></td>
                        <td><div class="value">${farm.farmDetails?.irrigationFacility || 'N/A'}</div></td>
                        </tr>
                    `
                                  )
                                  .join('')
                            : '<tr><td colspan="8"><div class="value">No farm details provided</div></td></tr>'
                    }

            </table>

            <!-- Seed Testing Laboratories -->
            <h3>Seed Testing Laboratories</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Seed Testing Laboratories</div></td>
                    <td><div class="label">${(formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData).seedTestingLaboratories === true ? 'YES' : 'NO'}</div></td>
                </tr>
            </table>
            `
                    : ''
            }


            ${
                type === Type.AMMENDMENT &&
                amendmentType === StateAmendment.PURCHASE_OF_THE_FIRM &&
                ` <h3>Selected Crops and Varieties</h3>
            <table>
                <tr class="title">
                    <td><div class="label">Sl.No</div></td>
                    <td><div class="label">Name of Crop</div></td>
                    <td><div class="label">Variety</div></td>
                </tr>
                ${
                    (amendmentData as StateAmendmentType).purchaseOfTheFirm.selectedCropsAndVarieties
                        ?.map(
                            (item, index: number) => `
                <tr>
                    <td><div class="value">${index + 1}</div></td>
                    <td><div class="value">${item.crop || 'N/A'}</div></td>
                    <td><div class="value">${item.variety || 'N/A'}</div></td>
                </tr>
                `
                        )
                        .join('') || '<tr><td colspan="4"><div class="value">No newly selected varieties provided</div></td></tr>'
                }
            </table>`
            }

            <!-- Challan Details -->
            <h3>Challan Details</h3>
            <table>
                <tr>
                    <td><div class="label">Department Code</div><div class="value">${amendmentData.challanDetails?.dc || 'N/A'}</div></td>
                    <td><div class="label">Head of Account</div><div class="value">${amendmentData.challanDetails?.hoa || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">DDO Code</div><div class="value">${amendmentData.challanDetails?.ddoCode || 'N/A'}</div></td>
                    <td><div class="label">Service Code</div><div class="value">${amendmentData.challanDetails?.serviceCode || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Challan Date</div><div class="value">${amendmentData.challanDetails?.challanDate ? formatDate(amendmentData.challanDetails.challanDate) : 'N/A'}</div></td>
                    <td><div class="label">Amount</div><div class="value">${amendmentData.challanDetails?.amount || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Name of Applicant</div><div class="value">${amendmentData.challanDetails?.rn || 'N/A'}</div></td>
                    <td><div class="label">Mobile Number</div><div class="value">${amendmentData.challanDetails?.mobile || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Challan Number</div><div class="value">${amendmentData.challanDetails?.challanNo || 'N/A'}</div></td>
                    <td><div class="label">Payment status</div><div class="value">${amendmentData.challanDetails?.paymentStatus || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Transaction ID</div><div class="value">${amendmentData.challanDetails?.paymentId || 'N/A'}</div></td>
                    <td><div class="label">Payment Mode</div><div class="value">${amendmentData.challanDetails?.paymentMode || 'N/A'}</div></td>
                </tr>
                <tr>
                    <td><div class="label">Email ID</div><div class="value">${amendmentData.challanDetails?.email || 'N/A'}</div></td>
                    <td><div class="label">Location</div><div class="value">${amendmentData.challanDetails?.location || 'N/A'}</div></td>
                </tr>
            </table>
        </div>
    </body>
    </html>
    `;

    return htmlContent;
}

async function generatePdf(applicationId: string, application: Application, htmlContent: string): Promise<Buffer> {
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
    const document = await savePdf(pdfBuffer, 'generic-snapShot', applicationId);
    (application.amendmentData as AmendmentType).snapShot = document;
    await updateApplication(applicationId, JSON.parse(JSON.stringify(application)));
    return Buffer.from(pdfBuffer);
}

export const seedsPdfSnapshot = async (id: string, token: string): Promise<Buffer> => {
    try {
        await preAuthorizeForDocUpload(token);
        const application = await findApplicationByID(id, token);
        if (!application) {
            throw new Error('Application not found');
        }
        const htmlContent = await renderHtml(application as unknown as Application);

        const pdfBuffer = await generatePdf(id, application as unknown as Application, htmlContent);

        return pdfBuffer;
    } catch (error) {
        console.error('Error generating PDF snapshot:', error);
        throw new Error('Failed to generate PDF snapshot');
    }
};
