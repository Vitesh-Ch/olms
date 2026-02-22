
import { FertilizersManufacturingFLicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { SeedsReportsData, SeedsReportType } from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { FertilizersFormDataTypeForManufacturing, FertilizersFormDataTypeForRetailAndWholesale, FormDataTypeForSMS, SeedsFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { Category } from "@/sharedutilities/enum/category";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import { smsRemainderType, SubCategory, Type } from "@/sharedutilities/enum/type";
import { initializeSmsGateway, SmsSender } from "./smsSender";
import { Staff } from "@/sharedinterfaces/staff/staff.interface";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { InspectionType } from "@/sharedutilities/enum/type";
import { ApplicationForm } from "@/sharedinterfaces/applicationForm/applicationForm.interface";
import { findApplicationStatusesByApplicationId } from "@/actions/applicationStatus/applicationStatus";
import { getStaffByStaffId } from "@/actions/staff/staff";
import { getStaffDesignationByStaffId } from "@/actions/staff/staffDesignation";
import { getDistrictName, getMandalName } from "@/components/utils/helpers";
import { Application, Department } from "@prisma/client";
import { getFirmName } from "../generateRefNumber";
import { FertilizerManufacturingFLicenseRenewalApplication } from "@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface";
import { FertilizersManufacturingA2LicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import { ManufacturingA2LicenseRenewalApplication } from "@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface";
import { FertilizersWholesaleRenewalApplication } from "@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface";
import { FertilizersRetailRenewalApplication } from "@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface";

const smsGateWayType = process.env.SMS_GATEWAY_TYPE || "smsGateway";
const smsGateWay: SmsSender = initializeSmsGateway(
    smsGateWayType as "smsGateway"
);

interface MessageTemplateDetails {
    templateId: string;
    message: string;
}

export const getMessageTemplateDetails = (
    department: string,
    applicationType: Type,
    category: Category,
    applicationStatus: string,
    firmName: string,
    applicationId: string,
    reportType?: SeedsReportType,
    inspectionType?: InspectionType,
    licenseNumber?: string,
    expiryDate?: string,
    remainderType?: smsRemainderType
): MessageTemplateDetails => {
    let templateId = "";
    let message = "";

    const formattedCategory = category && category.length > 0 ? category.charAt(0).toUpperCase() + category.slice(1).toLowerCase() : '';

    if (department === Department.SEEDS) {
        if (remainderType) {
            switch (remainderType) {
                case smsRemainderType.MONTH:
                    message = `Dear ${firmName}, Please apply for renewal as your Seed license No. ${licenseNumber} is due for renewal on ${expiryDate} -GOVTAP`;
                    templateId = '1307174729495157657';
                    break;
                case smsRemainderType.DAYS_7:
                    templateId = '1307174729530080792';
                    message = `Dear ${firmName}, Please apply for renewal as your Seed license No. ${licenseNumber} will expire in {#var#} day(s) on ${expiryDate} -GOVTAP`;
                    break;
                case smsRemainderType.GRACE_30_DAYS:
                    templateId = '1307174729551739949';
                    message = `Dear ${firmName}, Your License No. ${licenseNumber} expired on ${expiryDate}. You can apply for renewal within 30 days grace period with late fee-GOVTAP`;
                    break;
                case smsRemainderType.GRACE_15_DAYS:
                    templateId = '1307174729238463228';
                    message = `Dear ${firmName}, Your License No. ${licenseNumber} expired on ${expiryDate}. You can apply for renewal within 15 days grace period with late fee-GOVTAP`;
                    break;
                case smsRemainderType.GRACE_7_DAYS:
                    templateId = '1307174729259129232';
                    message = `Dear ${firmName}, Your License No. ${licenseNumber} is nearing to end of its grace period and will be expired in ${expiryDate} days-GOVTAP`;
                    break;
            }
            return { templateId, message };
        }

        switch (applicationType) {
            case Type.NEW:
                if (inspectionType === InspectionType.INSPECTION_APPLICANT) {
                    templateId = '1307174729290623087';
                    message = `Dear ${firmName}, your New Seed license application with application ID ${applicationId} has been forwarded successfully along with MAO Inspection report-GOVTAP`;
                } else {
                    switch (applicationStatus) {
                        case FormStatus.SUBMITTED:
                            templateId = '1307174729397018696';
                            message = `Dear ${firmName}, your application for a new Seed license with application ID ${applicationId} has been submitted successfully-GOVTAP`;
                            break;
                        case FormStatus.APPROVED:
                            templateId = '1307174729453251388';
                            message = `Dear ${firmName}, your application for a Seed license with application ID ${applicationId} has been approved. You can download the License from website-GOVTAP`;
                            break;
                    }
                }
                break;

            case Type.AMMENDMENT:
                if (inspectionType === InspectionType.INSPECTION_APPLICANT) {
                    templateId = '1307174729320526108';
                    message = `Dear ${firmName}, Your Amendment Seed license application with application ID ${applicationId} has been forwarded successfully along with MAO Inspection report-GOVTAP`;
                }

                switch (applicationStatus) {
                    case FormStatus.SUBMITTED:
                        templateId = '1307174729418713129';
                        message = `Dear ${firmName}, your application for an amendment of the Seed license with application ID ${applicationId} has been submitted successfully-GOVTAP`;
                        break;
                    case FormStatus.APPROVED:
                        templateId = '1307174729470278145';
                        message = `Dear ${firmName}, your application for an amendment of the Seed license with application ID ${applicationId} has been approved. You can download the License from website-GOVTAP`;
                        break;
                }
                break;

            case Type.RENEWAL:
                if (inspectionType === InspectionType.INSPECTION_APPLICANT) {
                    templateId = '1307174729306382132';
                    message = `Dear ${firmName}, Your Renewal Seed license application with application ID ${applicationId} has been forwarded successfully along with MAO Inspection report-GOVTAP`;
                } else {
                    switch (applicationStatus) {
                        case FormStatus.SUBMITTED:
                            templateId = '1307174729430472747';
                            message = `Dear ${firmName}, your application for the Renewal of the Seed license with application ID ${applicationId} has been submitted successfully-GOVTAP`;
                            break;
                        case FormStatus.APPROVED:
                            templateId = '1307174729483157757';
                            message = `Dear ${firmName}, your application for the Renewal of the Seed license with application ID ${applicationId} has been approved. You can download the License from website-GOVTAP`;
                            break;
                    }
                }
                break;

            case Type.REPORTS:
                if (applicationStatus === FormStatus.SUBMITTED) {
                    switch (reportType) {
                        case SeedsReportType.FORM_D:
                            templateId = '1307174729336693597';
                            message = `Dear ${firmName}, Your Form-D report for June'2025 is pending for submission-GOVTAP`;
                            break;
                        case SeedsReportType.PRODUCTION:
                            templateId = '1307174729354064632';
                            message = `Dear ${firmName}, Your Production Program report for Karif is pending for submission-GOVTAP`;
                            break;
                        default:
                            templateId = '1307174729369232450';
                            message = `Dear ${firmName}, Your Market Plan report for Karif is pending for submission-GOVTAP`;
                            break;
                    }
                }
                break;
        }
    }
    if (department === Department.FERTILIZERS) {
        if (remainderType) {
            switch (remainderType) {
                case smsRemainderType.MONTH:
                    message = `Dear ${firmName}, your Fertilizer ${formattedCategory} license No ${licenseNumber} will be expired on ${expiryDate}. Apply for renewal before expiry date-GOVTAP`;
                    templateId = '1307174731301049173';
                    break;
                case smsRemainderType.GRACE_30_DAYS:
                    message = `Dear ${firmName}, your Fertilizer ${formattedCategory} license No ${licenseNumber} was expired on ${expiryDate}. Apply for renewal on or before ${expiryDate} with late fee-GOVTAP`;
                    templateId = '1307174731309925134';
                    break;
            }
        } else {
            switch (applicationType) {
                case Type.NEW:
                    switch (applicationStatus) {
                        case FormStatus.SUBMITTED:
                            templateId = '1307174731207902606';
                            message = `Dear ${firmName}, your application for new Fertilizer license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                            // message = `Dear ${firmName}, your application for new Fertilizer ${formattedCategory} license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                            break;
                        case FormStatus.APPROVED:
                            templateId = '1307174731214912216';
                            message = `Dear ${firmName}, your application for Fertilizer license with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                            // message = `Dear ${firmName}, your application for Fertilizer ${formattedCategory} license with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                            break;
                        case FormStatus.RETURNED:
                            templateId = '1307174731224045075';
                            message = `Dear ${firmName}, your application for Fertilizer license with application ID ${applicationId} is returned. For details contact your Mandal`;
                            // message = `Dear ${firmName}, your application for Fertilizer ${formattedCategory} license with application ID ${applicationId} is returned. For details contact your Mandal`;
                            break;
                        case FormStatus.REJECTED:
                            templateId = '1307174731231196579';
                            message = `Dear ${firmName}, your application for Fertilizer license with application ID ${applicationId} is rejected. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            // message = `Dear ${firmName}, your application for Fertilizer ${formattedCategory} license with application ID ${applicationId} is rejected. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            break;
                    }
                    break;

                case Type.AMMENDMENT:
                    switch (applicationStatus) {
                        case FormStatus.SUBMITTED:
                            templateId = '1307174731240249992';
                            message = `Dear ${firmName}, your application for Fertilizer license amendment with application ID ${applicationId} is submitted successfully-GOVTAP`;
                            // message = `Dear ${firmName}, your application for Fertilizer ${formattedCategory} license amendment with application ID ${applicationId} is submitted successfully-GOVTAP`;
                            break;
                        case FormStatus.APPROVED:
                            templateId = '1307174731247053845';
                            message = `Dear ${firmName}, your application for Fertilizer license amendment with application ID ${applicationId} is approved. Download your amendment from website-GOVTAP`;
                            // message = `Dear ${firmName}, your application for Fertilizer ${formattedCategory} license amendment with application ID ${applicationId} is approved. Download your amendment from website-GOVTAP`;
                            break;
                        case FormStatus.RETURNED:
                            templateId = '1307174731261957312';
                            message = `Dear ${firmName}, your application for Fertilizer license amendment with application ID ${applicationId} is returned. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            // message = `Dear ${firmName}, your application for Fertilizer ${formattedCategory} license amendment with application ID ${applicationId} is returned. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            break;
                        case FormStatus.REJECTED:
                            templateId = '1307174731267409439';
                            message = `Dear ${firmName}, your application for Fertilizer license amendment with application ID ${applicationId}  is rejected. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            // message = `Dear ${firmName}, your application for Fertilizer ${formattedCategory} license amendment with application ID ${applicationId}  is rejected. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            break;
                    }
                    break;

                case Type.RENEWAL:
                    switch (applicationStatus) {
                        case FormStatus.SUBMITTED:
                            templateId = '1307174731274051342';
                            message = `Dear ${firmName}, your application for the renewal of Fertilizer license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                            // message = `Dear ${firmName}, your application for the renewal of Fertilizer ${formattedCategory} license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                            break;
                        case FormStatus.APPROVED:
                            templateId = '1307174731279574993';
                            message = `Dear ${firmName}, your application for the renewal of the Fertilizer license with application ID ${applicationId} is approved. Download your renewed license from the website-GOVTAP`;
                            // message = `Dear ${firmName}, your application for the renewal of the Fertilizer ${formattedCategory} license with application ID ${applicationId} is approved. Download your renewed license from the website-GOVTAP`;
                            break;
                        case FormStatus.RETURNED:
                            templateId = '1307174731286782322';
                            message = `Dear ${firmName}, your application for the renewal of the Fertilizer license with application ID ${applicationId} is returned. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            // message = `Dear ${firmName}, your application for the renewal of the Fertilizer ${formattedCategory} license with application ID ${applicationId} is returned. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            break;
                        case FormStatus.REJECTED:
                            templateId = '1307174731294143175';
                            message = `Dear ${firmName}, your application for the renewal of the Fertilizer license with application ID  ${applicationId} is rejected. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            // message = `Dear ${firmName}, your application for the renewal of the Fertilizer ${formattedCategory} license with application ID  ${applicationId} is rejected. For details contact your Mandal Agriculture Officer-GOVTAP`;
                            break;
                    }
                    break;
            }
        }

        return { templateId, message };
    }
    if (department === Department.PESTICIDES) {
        switch (category) {
            case Category.MARKETING:
                if (remainderType) {
                    switch (remainderType) {
                        case smsRemainderType.MONTH:
                            message = `Dear ${firmName}, your Co Marketing Products renewal license No. ${licenseNumber} will be expired on ${expiryDate}. Apply for renewal before expiry date-GOVTAP`;
                            templateId = '1307174825927117917';
                            break;
                        default:
                            message = `Dear ${firmName}, your Co Marketing Products renewal license No. ${licenseNumber} was expired on ${expiryDate}. Co Marketing products will be deleted as per Insecticides Act 1968-GOVTAP`;
                            templateId = '1307174825936672336';
                            break;
                    }
                } else {
                    switch (applicationType) {
                        case Type.NEW:
                            switch (applicationStatus) {
                                case FormStatus.SUBMITTED:
                                    message = `Dear ${firmName}, your application for new license for marketing of pesticides with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                    templateId = '1307174825738439777';
                                    break;
                                case FormStatus.APPROVED:
                                    message = `Dear ${firmName}, your application for new license for marketing of pesticides with application ID ${applicationId} is approved. Download your PC and Endmnt from the website-GOVTAP`;
                                    templateId = '1307174825745649923';
                                    break;
                                case FormStatus.RETURNED:
                                    message = `Dear ${firmName}, your application for new license for marketing of pesticides with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                    templateId = '1307174825751809328';
                                    break;
                            }
                            break;
                        case Type.AMMENDMENT:
                            switch (applicationStatus) {
                                case FormStatus.SUBMITTED:
                                    message = `Dear ${firmName}, your application for amendment of pesticides marketing license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                    templateId = '1307174825758692997';
                                    break;
                                case FormStatus.APPROVED:
                                    message = `Dear ${firmName}, your application for amendment of pesticides marketing license with application ID ${applicationId} is approved. Download your amendment from website-GOVTAP`;
                                    templateId = '1307174825764183883';
                                    break;
                                case FormStatus.RETURNED:
                                    message = `Dear ${firmName}, your application for amendment of pesticides marketing license with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                    templateId = '1307174825825915529';
                                    break;
                            }
                            break;
                    }
                }
                break;

            case Category.MANUFACTURING:
                switch (applicationType) {
                    case Type.NEW:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for new Manufacturing license of pesticides with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174825831658259';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for new Manufacturing license of pesticides with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                                templateId = '1307174825842983407';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for new Manufacturing license of pesticides with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174825848941220';
                                break;
                        }
                        break;
                    case Type.AMMENDMENT:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for amendment of Manufacturing license of pesticides with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174825854742553';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for amendment of Manufacturing license of pesticides with application ID ${applicationId} is approved. Download your amendment from the website-GOVTAP`;
                                templateId = '1307174825861187689';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for amendment of Manufacturing license of pesticides with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174825866498972';
                                break;
                        }
                        break;
                }
                break;

            case Category.PCO:
                switch (applicationType) {
                    case Type.NEW:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for New PCO fumigation license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174825872490836';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for New PCO fumigation license with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                                templateId = '1307174825878373554';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for New PCO fumigation license with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174825883516799';
                                break;
                        }
                        break;
                    case Type.RENEWAL:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for renewal of PCO fumigation license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174825888778863';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for renewal of PCO fumigation license with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                                templateId = '1307174825895103036';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for renewal of PCO fumigation license with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174825900681021';
                                break;
                        }
                        break;
                    case Type.AMMENDMENT:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for the amendment of PCO fumigation license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174825907874634';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for the amendment of PCO fumigation license with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                                templateId = '1307174825913499634';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for the amendment of PCO fumigation license with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174825918956593';
                                break;
                        }
                        break;
                }
                break;

            case Category.COMMERCIAL_PCO_NON_FUMIGATION:
                switch (applicationType) {
                    case Type.NEW:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for New PCO Non-fumigation license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174826030919211';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for New PCO Non-fumigation license with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                                templateId = '1307174826041745537';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for New PCO Non-fumigation license with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174826054738089';
                                break;
                        }
                        break;
                    case Type.AMMENDMENT:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for the amendment of PCO Non-fumigation license with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174826060138125';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for the amendment of PCO Non-fumigation license with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                                templateId = '1307174826065293803';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for the amendment of PCO Non-fumigation license with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174826071855328';
                                break;
                        }
                        break;
                }
                break;

            case Category.INSECTICIDE_LICENSE:
                switch (applicationType) {
                    case Type.NEW:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for new retailer license for pesticides with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174825942206871';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for new retailer license for pesticides with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                                templateId = '1307174826006859097';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for new retailer license for pesticides with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174826011831741';
                                break;
                        }
                        break;
                    case Type.AMMENDMENT:
                        switch (applicationStatus) {
                            case FormStatus.SUBMITTED:
                                message = `Dear ${firmName}, your application for amendment of retailer license for pesticides with application ID ${applicationId} is submitted successfully-GOVTAP`;
                                templateId = '1307174826018398809';
                                break;
                            case FormStatus.APPROVED:
                                message = `Dear ${firmName}, your application for amendment of retailer license for pesticides with application ID ${applicationId} is approved. Download your license from the website-GOVTAP`;
                                templateId = '1307174826025243945';
                                break;
                            case FormStatus.RETURNED:
                                message = `Dear ${firmName}, your application for amendment of retailer license for pesticides with application ID ${applicationId} is returned with remarks-GOVTAP`;
                                templateId = '1307174826030919211';
                                break;
                        }
                        break;
                }
                break;
        }
    }
    return { templateId, message };
}

export const processApplicationStatusSmsForApplicant = async (
    application: Application,
    applicationForm: ApplicationForm,
    licenseNumber?: string,
    inspectionType?: InspectionType,
    expiryDate?: string,
    remainderType?: smsRemainderType
) => {
    try {
        const applicationData = application.formData as unknown as FormDataTypeForSMS
        let firmName = '';
        if (applicationForm.department === Department.FERTILIZERS) {
            firmName = getFertilizerFirmName(applicationForm, application);
        } else {
            firmName = getFirmName(applicationForm.department as Department, applicationForm.category as Category, applicationForm.subCategory as SubCategory, applicationData);
        }
        const reportType = (application.reportsData as unknown as SeedsReportsData)?.reportType
        const mobileNumber = applicationData.applicantDetails?.mobileNumber
        const messageDetails = getMessageTemplateDetails(
            applicationForm.department,
            applicationForm.type as Type,
            applicationForm.category as Category,
            application.status,
            firmName,
            application.referenceNo ?? '',
            reportType,
            inspectionType,
            licenseNumber,
            expiryDate,
            remainderType
        );
        if (!mobileNumber || !messageDetails.message || !messageDetails.templateId) return;
        await smsGateWay.sendSMSForApplication(mobileNumber, messageDetails.message, messageDetails.templateId);
    } catch (error) {
        console.error('Error in processApplicationStatusSmsForApplicant:', error);
    }
}

const getFertilizerFirmName = (applicationForm: ApplicationForm, application: Application) => {
    let firmName = '';
    if (applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
        const manufacturingUnitName = (application?.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)
            ?.renewalFormData?.praposedData?.manufacturingUnitName;
        firmName =
            applicationForm.type === Type.RENEWAL && manufacturingUnitName && manufacturingUnitName !== ''
                ? manufacturingUnitName
                : (application?.formData as unknown as FertilizersManufacturingFLicenseFormData)?.firmName || '';
    } else {
        const nameOfConcern = (application?.renewalData as unknown as (ManufacturingA2LicenseRenewalApplication | FertilizersWholesaleRenewalApplication | FertilizersRetailRenewalApplication))?.renewalFormData
            ?.praposedData?.businessDetails?.nameOfConcern;
        firmName =
            applicationForm.type === Type.RENEWAL && nameOfConcern && nameOfConcern !== ''
                ? nameOfConcern
                : (application?.formData as unknown as (FertilizersManufacturingA2LicenseFormData | FertilizersFormDataTypeForRetailAndWholesale))?.businessDetails?.nameOfConcern;
    }
    return firmName;
};

export const processInscpectionSmsForStaff = async (application: Application, staff: Staff, department?: Department) => {
    console.log("processInscpectionSmsForStaff :Department", department);
    if (department !== Department.SEEDS) return;
    try {
        const premisesAddress = (application?.formData as unknown as SeedsFormDataType).saleAddress
        let { district, mmc, vtc, doorNo } = premisesAddress as Address
        district = getDistrictName(district) ?? "";
        mmc = getMandalName(district, mmc || '') ?? "";
        let message: string = '';
        let templateId: string = '';
        let mobileNumber: string = '';
        const staffDesignationList = await getStaffDesignationByStaffId(staff?.id ?? '');
        if (!staffDesignationList) return;
        for (const staffDesignation of staffDesignationList) {
            if (staffDesignation.designation.includes('MAO')) {
                mobileNumber = staff?.mobileNumber ?? '';
                const staffName = staff?.name ?? '';
                message = `Dear ${staffName}, Inspection report for the premises located in  ${district},${mmc},${vtc},${doorNo} with application ID  ${application.referenceNo} has been submitted successfully-GOVTAP`;
                templateId = '1307174729275666970';
            }
            if (!mobileNumber || !message || !templateId) continue;
            await smsGateWay.sendSMSForApplication(mobileNumber, message, templateId);
        }
    } catch (error) {
        console.log("error in processInscpectionSmsForStaff", error);
    }
}

export const processGracePeriodSMSForStaff = async (application: Application, licenseNumber: string, category: string, expiryDate: string) => {
    if (!application.id) return;
    let mobileNumber: string = '';
    let message: string = '';
    let templateId: string = '';
    let formData: any;
    let mandalName: string = '';
    let districtName: string = '';

    const formattedCategory = category && category.length > 0 ? category.charAt(0).toUpperCase() + category.slice(1).toLowerCase() : '';

    if (category === Category.WHOLESALE) {
        formData = application.formData as unknown as FertilizersFormDataTypeForRetailAndWholesale;
        mandalName = getMandalName(formData?.saleAddress?.district, formData?.saleAddress?.mmc) ?? '';
        districtName = getDistrictName(formData?.saleAddress?.district) ?? '';
    } else {
        formData = (application.formData as unknown as FertilizersFormDataTypeForManufacturing);
        mandalName = getMandalName(formData?.saleAddress?.district, formData?.saleAddress?.mmc) ?? '';
        districtName = getDistrictName(formData?.saleAddress?.district) ?? '';
    }

    const applicationStatusRecords = await findApplicationStatusesByApplicationId(application.id);
    if (!applicationStatusRecords) return;
    for (const applicationStatus of applicationStatusRecords) {
        const staff = await getStaffByStaffId(applicationStatus?.processedById ?? '');
        const staffDesignationList = await getStaffDesignationByStaffId(staff?.id ?? '');
        if (!staffDesignationList) continue;
        for (const staffDesignation of staffDesignationList) {
            mobileNumber = staff?.mobileNumber ?? '';
            const staffName = staff?.name ?? '';
            const district = getDistrictName(staffDesignation.jurisdiction?.districtCode ?? '');

            if (category === Category.WHOLESALE) {
                if (staffDesignation?.designation.includes('Agriculture Officer (FCO) O/o')) {
                    message = `Dear Agriculture Officer (FCO) O/o Commissionerate, ${staffName} fertilizers with fertilizer License No ${licenseNumber} of ${mandalName} mandal of ${districtName} district was expired on ${expiryDate} and not applied for renewal. Please take necessary action as per FCO, 1985-GOVTAP.`;
                    // message = `Dear Agriculture Officer (FCO) O/o Commissionerate, ${staffName} fertilizers with fertilizer ${formattedCategory} License No ${licenseNumber} of ${mandalName} mandal of ${districtName} district was expired on ${expiryDate} and not applied for renewal. Please take necessary action as per FCO, 1985-GOVTAP.`;
                    templateId = '1307174731395752519';
                } else if (staffDesignation?.designation.includes('ADA (FCO) O/o')) {
                    message = `Dear ADA (FCO) O/o Commissionerate, ${staffName} fertilizers with fertilizer License No ${licenseNumber} of ${mandalName} mandal of ${districtName} district was expired on ${expiryDate} and not applied for renewal. Please take necessary action as per FCO, 1985-GOVTAP.`;
                    // message = `Dear ADA (FCO) O/o Commissionerate, ${staffName} fertilizers with fertilizer ${formattedCategory} License No ${licenseNumber} of ${mandalName} mandal of ${districtName} district was expired on ${expiryDate} and not applied for renewal. Please take necessary action as per FCO, 1985-GOVTAP.`;
                    templateId = '1307174731408414778';
                }
            } else {
                if (staffDesignation?.designation.includes('MAO')) {
                    message = `Dear Mandal Agriculture Officer, ${staffName} fertilizers with fertilizer License No ${licenseNumber} was expired on ${expiryDate} and not applied for renewal. Please inspect premises and take necessary action as per FCO, 1985-GOVTAP.`;
                    // message = `Dear Mandal Agriculture Officer, ${staffName} fertilizers with fertilizer ${formattedCategory} License No ${licenseNumber} was expired on ${expiryDate} and not applied for renewal. Please inspect premises and take necessary action as per FCO, 1985-GOVTAP.`;
                    templateId = '1307174731320591373';
                } else if (staffDesignation?.designation.includes('ADA')) {
                    message = `Dear Asst. Director of Agriculture of ${district}, ${staffName} Fertilizers with fertilizer License No. ${licenseNumber} of ${mandalName} mandal was expired on ${expiryDate} and not applied for renewal. Please inspect premises and take necessary action as per FCO, 1985-GOVTAP.`;
                    // message = `Dear Asst. Director of Agriculture of ${district}, ${staffName} Fertilizers with fertilizer ${formattedCategory} License No. ${licenseNumber} of ${mandalName} mandal was expired on ${expiryDate} and not applied for renewal. Please inspect premises and take necessary action as per FCO, 1985-GOVTAP.`;
                    templateId = '1307174731342231025';
                } else if (staffDesignation?.designation.includes('DAO')) {
                    message = `Dear District Agriculture Officer of ${district}, ${staffName} with fertilizer License No. ${licenseNumber} of ${mandalName} mandal was expired on ${expiryDate} and not applied for renewal. Please inspect premises and take necessary action as per FCO, 1985-GOVTAP.`;
                    // message = `Dear District Agriculture Officer of ${district}, ${staffName} with fertilizer ${formattedCategory} License No. ${licenseNumber} of ${mandalName} mandal was expired on ${expiryDate} and not applied for renewal. Please inspect premises and take necessary action as per FCO, 1985-GOVTAP.`;
                    templateId = '1307174731353391906';
                } else if (staffDesignation?.designation.includes('Agriculture Officer (O/o FCO)')) {
                    message = `Dear Agriculture Officer (FCO) O/o Commissionerate of ${district}, ${staffName} with fertilizer License No ${licenseNumber} of ${mandalName} mandal of ${districtName} district was expired on ${expiryDate} and not applied for renewal. Please take necessary action as per FCO, 1985-GOVTAP.`;
                    // message = `Dear Agriculture Officer (FCO) O/o Commissionerate of ${district}, ${staffName} with fertilizer ${formattedCategory} License No ${licenseNumber} of ${mandalName} mandal of ${districtName} district was expired on ${expiryDate} and not applied for renewal. Please take necessary action as per FCO, 1985-GOVTAP.`;
                    templateId = '1307174731367276715';
                } else if (staffDesignation?.designation.includes('ADA (O/o FCO)')) {
                    message = `Dear ADA (FCO) O/o Commissionerate of ${district}, ${staffName} with fertilizer License No ${licenseNumber} of ${mandalName} mandal of ${districtName} district was expired on ${expiryDate} and not applied for renewal. Please take necessary action as per FCO, 1985-GOVTAP.`;
                    // message = `Dear ADA (FCO) O/o Commissionerate of ${district}, ${staffName} with fertilizer ${formattedCategory} License No ${licenseNumber} of ${mandalName} mandal of ${districtName} district was expired on ${expiryDate} and not applied for renewal. Please take necessary action as per FCO, 1985-GOVTAP.`;
                    templateId = '1307174731379305454';
                }
            }
            if (!message || !templateId) continue;
            smsGateWay.sendSMSForApplication(mobileNumber, message, templateId);
        }
    }
}