'use server';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { getApplicantById } from '../applicant/applicant';
import { preAuthorizeApplicant } from '../applicant/authorizeApplicant';
import { findApplicationByID, submitApplicantionById, updateApplicationStatus } from '../application/application';
import { preAuthorizeStaff } from '../staff/authorizeStaff';
import {
    findApplicationStatusById,
    updateApplicationStatusById,
    updateStatusOfApplicationStatus,
} from '../applicationStatus/applicationStatus';
import { seedsInspectionReportPreview } from '../pdf-forms/seed/reports/inspectionReport';
import { processInscpectionSmsForStaff } from '../utils/sms/smsTemplateDetails';
import { getStaffByStaffId } from '../staff/staff';
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { Department } from '@/sharedutilities/enum/department';
import { Application } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { sendOtp, verifyOtp } from '../auth/otp';
import { generateFertilizerApplicationNumber } from '../utils/generateRefNumber';
import { findApplicationForm, findApplicationFormById } from '../applicationForm/applicationForm';
import { Category } from '@/sharedutilities/enum/category';
import { inspectionFormatForMfg } from '../pdf-forms/pesticides/reports/inspectionFormateForMFG';
import { inspectionFormatForNewOrRenewalFumigation } from '../pdf-forms/pesticides/reports/inspectionFormatForNewOrRenewalFumigation';
import { inspectionFormatForNonFumigationSellStock } from '../pdf-forms/pesticides/reports/inspectionFormatForNonFumigationSellStock';
import { inspectionFormatForBioPesticides } from '../pdf-forms/pesticides/reports/inspectionReportForBioPesticides';
import { HouseHoldInspection } from '@/sharedutilities/enum/houseHoldInspection';
import { PesticidesNonFumigationInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { ipForNonFumigationStock_Use } from '../pdf-forms/pesticides/reports/ipForNonFumigationStock_Use';
import { generateRetailInspectionAmendmentReport } from '../pdf-forms/pesticides/reports/retailInspectionAmendmentReport';
import { generateRetailInspectionReport } from '../pdf-forms/pesticides/reports/retailInspectionReport';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { ApplicationFormSearchParams } from '@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import {
    FertilizersWholesaleFormData,
    WholeSaleLicenseType,
} from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { Level } from '@/sharedutilities/enum/level';
import { updateLegacyFertilizerApplicant } from '../legacy/fertilizers/fertilizersLegacyApplication';
import { ApplicationStageStatus } from '@/sharedutilities/enum/applicationStageStatus';
import { InspectionReportType } from '@/sharedinterfaces/seeds/seedsTypes';
import { generateVerifiedFormC } from '../pdf-forms/seed/form-C/verifiedFormC';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { signReportsDigitally } from '../pdf-forms/fertilisers/reports/digitalSignReports/signReportsDigitally';
import { generateSeasonalInspectionReportPdfs } from '../seasonal/seasonalInspections';

export const signWithOtp = async (
    phoneNumber: string,
    applicationId: string,
    token: string,
    submittedOtp?: string,
    isAmendment: boolean = false,
    isResponsiblePerson: boolean = false,
    selectedType?: string,
    isReports?: boolean,
    isFertilizersLegacy?: boolean,
    applicantId?: string,
    data?: any,
    responsiblePersonName?: string,
    isFormC?: boolean,
    licenseId?: string,
    fileName?: string,
    level?: Level
) => {
    if (isFertilizersLegacy && applicantId) {
        const name = await getApplicantById(applicantId).then((res) => res?.fullName);
        if (submittedOtp) {
            const result = await verifyOtp(phoneNumber, submittedOtp);
            await updateLegacyFertilizerApplicant(applicationId, applicantId, data, token);
            return result;
        } else {
            await sendOtp(phoneNumber, name ?? '');
            return true;
        }
    } else {
        await preAuthorizeApplicant(token);
        let application = await findApplicationByID(applicationId);
        const name = await getApplicantById(application.applicantId).then((res) => res?.fullName);
        let applicationForm = await findApplicationFormById(application.applicationFormId);
        if (!application) {
            throw new Error('Invalid User sign');
        }
        if (applicationForm.department === Department.FERTILIZERS && applicationForm.category === Category.WHOLESALE) {
            const result = await updateFertilizersWholesaleApplicationForm(applicationForm, application);
            application = JSON.parse(JSON.stringify(result.updatedApplication));
            applicationForm = JSON.parse(JSON.stringify(result.newApplicationForm));
        }
        if (submittedOtp) {
            if (isResponsiblePerson) {
                const result = await verifyOtp(phoneNumber, submittedOtp);
                return result;
            }
            if (isReports) {
                await updateApplicationStatus(applicationId);
                return true;
            }
            if (isFormC) {
                const result = await verifyOtp(phoneNumber, submittedOtp);
                await generateVerifiedFormC(licenseId ?? '', applicationId, fileName ?? '', token, level ?? '');
                return result;
            }
            const result = await verifyOtp(phoneNumber, submittedOtp);
            if (result === true) {
                await submitApplicantionById(application, token, isAmendment);
            }
            return result;
        } else {
            if (isResponsiblePerson) {
                await sendOtp(phoneNumber, responsiblePersonName ?? '');
                return true;
            }
            await sendOtp(phoneNumber, name ?? '');
            return true;
        }
    }
};

export const signWithOtpForStaff = async (
    phoneNumber: string,
    applicationStatusId: string,
    token: string,
    submittedOtp?: string,
    existingDoc?: Document,
    remarks?: string,
    isInspectionReport?: boolean,
    isSeasonal?: boolean,
    seasionalInspectionId?: string
) => {
    let staffSeasional = await preAuthorizeStaff(token);
    if (isSeasonal === true) {
        console.log('console in isSeasonal ', isSeasonal, seasionalInspectionId);
        if (submittedOtp) {
            const result = await verifyOtp(phoneNumber, submittedOtp);
            console.log('console of verify otp method result', result);
            console.log('seasionalInspectionId value:', seasionalInspectionId);
            // fertilizers UAT Testing suggested by the department
            if (result === true && isSeasonal === true && seasionalInspectionId) {
                console.log('Calling generateSeasonalInspectionReportPdfs with id:', seasionalInspectionId);
                await generateSeasonalInspectionReportPdfs(seasionalInspectionId, token);
                return true;
            }
            // If OTP verification failed or seasionalInspectionId is missing, return false
            console.log(
                'Condition failed - result:',
                result,
                'isSeasonal:',
                isSeasonal,
                'seasionalInspectionId:',
                seasionalInspectionId
            );
            return false;
        } else {
            await sendOtp(phoneNumber, staffSeasional?.name ?? '');
            return true;
        }
    }

    let applicationStatus = await findApplicationStatusById(applicationStatusId, token);
    if (!applicationStatus) {
        throw new Error('Invalid User sign');
    }
    const staff = await getStaffByStaffId(applicationStatus.processedById ?? '');

    if (submittedOtp) {
        const result = await verifyOtp(phoneNumber, submittedOtp); // fertilizers UAT Testing suggested by the department
        if (result == true && isInspectionReport == true && existingDoc && remarks) {
            await signReportsDigitally(applicationStatusId, existingDoc, remarks, token, true);
            return true;
        }
        await generateInspectionReports(applicationStatusId, applicationStatus, token);
        const application = applicationStatus?.application;
        const dept = application?.applicationForm?.department;
        await processInscpectionSmsForStaff(application as unknown as Application, staff as any, dept);
        // await processApplicationStatusSmsForApplicant(
        //     application as unknown as Application,
        //     application?.applicationForm as ApplicationForm,
        //     '',
        //     InspectionType.INSPECTION_APPLICANT
        // );
        applicationStatus = await findApplicationStatusById(applicationStatusId, token);
        if (applicationStatus?.verificationData) {
            console.log('inside id in sms with otp');
            (applicationStatus.verificationData as InspectionReportType).inspectionStatus = ApplicationStageStatus.COMPLETED;
        }
        await updateStatusOfApplicationStatus(applicationStatusId, applicationStatus?.verificationData as InspectionReportType);
        return result;
    } else {
        await sendOtp(phoneNumber, staff?.name ?? '');
        return true;
    }
};

export const generateFertilizerRefernceNumber = async (application: Application) => {
    const referenceNumber = await generateFertilizerApplicationNumber(application, false);
    await prisma.application.update({
        where: {
            id: application.id,
        },
        data: {
            referenceNo: referenceNumber,
        },
    });
};

const generateInspectionReports = async (
    applicationStatusId: string,
    applicationStatus: ApplicationStatus,
    token: string
): Promise<void> => {
    const { department, category, type } = applicationStatus?.application?.applicationForm || {};

    if (department === Department.SEEDS) {
        await seedsInspectionReportPreview(applicationStatus, token);
    } else if (department === Department.FERTILIZERS) {
        applicationStatus.actionTaken.status = StepStatus.INSPECTION_COMPLETED;
        await updateApplicationStatusById(applicationStatus.id ?? '', applicationStatus, token);
    } else if (department === Department.PESTICIDES) {
        switch (category) {
            case Category.MANUFACTURING:
                await inspectionFormatForMfg(applicationStatusId, token);
                break;

            case Category.PCO:
                await inspectionFormatForNewOrRenewalFumigation(applicationStatusId, token);
                break;

            case Category.COMMERCIAL_PCO_NON_FUMIGATION: {
                const reportType: PesticidesNonFumigationInspectionReport = JSON.parse(
                    JSON.stringify(applicationStatus?.verificationData)
                );
                const inspectionType = reportType.saleInspectionDetails?.inspectionType;

                if (inspectionType === HouseHoldInspection.SELL_STOCK) {
                    await inspectionFormatForNonFumigationSellStock(applicationStatusId, token);
                } else if (inspectionType === HouseHoldInspection.STOCK_AND_USE) {
                    await ipForNonFumigationStock_Use(applicationStatusId, token);
                } else {
                    console.warn(`Unhandled inspection type in NON_FUMIGATION: ${inspectionType}`);
                    throw new Error(`Unsupported inspection type: ${inspectionType}`);
                }
                break;
            }

            case Category.BIO_PESTICIDES:
                await inspectionFormatForBioPesticides(applicationStatusId, token);
                break;

            case Category.INSECTICIDE_LICENSE:
                if (type === Type.AMMENDMENT) {
                    await generateRetailInspectionAmendmentReport(applicationStatusId, token);
                } else {
                    await generateRetailInspectionReport(applicationStatusId, token);
                }
                break;

            default:
                console.warn(`Unhandled PESTICIDES category: ${category}`);
                throw new Error(`Unsupported PESTICIDES category: ${category}`);
        }
    } else {
        // Final fallback: unknown department
        console.warn(`Unsupported department: ${department}`);
        throw new Error(`Unsupported department: ${department}`);
    }
};

const subCategoryMap: Record<WholeSaleLicenseType, SubCategory> = {
    [WholeSaleLicenseType.STATE_LEVEL]: SubCategory.WHOLESALE_STATE,
    [WholeSaleLicenseType.DISTRICT_LEVEL]: SubCategory.WHOLESALE_DISTRICT,
    [WholeSaleLicenseType.DIVISION_LEVEL]: SubCategory.WHOLESALE_DIVISIONAL,
    [WholeSaleLicenseType.WHOLESALE_DISTRICT]: SubCategory.WHOLESALE_DISTRICT,
    [WholeSaleLicenseType.WHOLESALE_DIVISIONAL]: SubCategory.WHOLESALE_DIVISIONAL,
    [WholeSaleLicenseType.WHOLESALE_STATE]: SubCategory.WHOLESALE_STATE,
};

const updateFertilizersWholesaleApplicationForm = async (applicationForm: ApplicationForm, application: Application) => {
    try {
        const formData: FertilizersWholesaleFormData = JSON.parse(JSON.stringify(application.formData));
        const applicationSubCategory = formData.wholesaleLicenseType ? subCategoryMap[formData.wholesaleLicenseType] : undefined;

        if (!applicationSubCategory) {
            throw new Error(`Invalid wholesale license type: ${formData.wholesaleLicenseType}`);
        }
        const applicationLevel = applicationSubCategory === SubCategory.WHOLESALE_STATE ? Level.STATE : Level.DISTRICT;
        const searchParams: ApplicationFormSearchParams = {
            department: applicationForm.department,
            level: applicationLevel,
            category: applicationForm.category,
            type: applicationForm.type,
            subCategory: applicationSubCategory,
            applicantId: '',
        };
        const newApplicationForm = await findApplicationForm(searchParams);
        const updatedApplication = await prisma.application.update({
            where: { id: application.id },
            data: {
                applicationFormId: newApplicationForm.id,
            },
        });
        return { updatedApplication, newApplicationForm };
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error('Failed to update fertilizers wholesale application:', error);
            throw new Error(`Failed to update fertilizers wholesale application: ${error.message}`);
        } else {
            console.error('An unknown error occurred');
            throw new Error('An unknown error occurred');
        }
    }
};
