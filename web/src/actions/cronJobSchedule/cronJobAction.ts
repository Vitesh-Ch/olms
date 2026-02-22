
import cron from 'node-cron';
import { createLegacyLicense, getLicensesAfterGracePeriod, getLicensesByGraceDayOffset, getLicensesExpiringInDays } from '../../actions/license/license'
import { processApplicationStatusSmsForApplicant, processGracePeriodSMSForStaff } from '../utils/sms/smsTemplateDetails';
import { findApplicationByLicenseId } from '../application/application';
import { Category } from '@/sharedutilities/enum/category';
import { InspectionType, smsRemainderType } from '@/sharedutilities/enum/type';
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { Application, Department, LegacyData, Level, License } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { initializeSmsGateway, SmsSender } from '../utils/sms/smsSender';
import { InputJsonValue } from '@prisma/client/runtime/library';
import { LegacyDataType, SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { find } from 'lodash';
import { findLegacyDataById } from '../applicant/myLicense';
import { setSessionVariablesForSystem } from '../utils/rls/setSessionVariables';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { generateLegacyLicenseNumber } from '../utils/generateRefNumber';


const smsGateWayType = process.env.SMS_GATEWAY_TYPE || "smsGateway";
const smsGateWay: SmsSender = initializeSmsGateway(
    smsGateWayType as "smsGateway"
);
export async function scheduleLicenseRemainderJob() {
    try {
        await setSessionVariablesForSystem();
        await scheduleJobs();
    } catch (error) {
        console.error('Error starting cron jobs:', error);
        return { success: false, message: 'Failed to start cron jobs' };
    }
}

export const scheduleJobs = async () => {
    const job = cron.schedule('0 1 * * *', async () => {
        console.log(`[${new Date().toISOString()}] ✅ Cron Job Started successfully`);
        try {
            const { start: start7, end: end7 } = calculateDateRange(7);
            const { start: start15, end: end15 } = calculateDateRange(15);
            const { start: start30, end: end30 } = calculateDateRange(30);

            const licensesWith7DaysRemainder = await getLicensesExpiringInDays(start7, end7);
            const licensesWith15DaysRemainder = await getLicensesExpiringInDays(start15, end15);
            const licensesWith30DaysRemainder = await getLicensesExpiringInDays(start30, end30);

            await scheduleRemainderJobForGracePeriod();

            if (licensesWith30DaysRemainder) {
                for (const license of licensesWith30DaysRemainder) {
                    const application = await findApplicationByLicenseId(license.id);
                    if (!application) continue;
                    const applicationForm = application.applicationForm as unknown as ApplicationForm;
                    const expiryDate = formatDate(new Date(license?.validity as Date));
                    processApplicationStatusSmsForApplicant(
                        application as unknown as Application,
                        applicationForm,
                        license.licenseNumber,
                        '' as InspectionType,
                        expiryDate,
                        smsRemainderType.MONTH
                    );
                }
            }

            if (licensesWith7DaysRemainder) {
                for (const license of licensesWith7DaysRemainder) {
                    const application = await findApplicationByLicenseId(license.id);
                    if (!application) continue;
                    const applicationForm = application.applicationForm as unknown as ApplicationForm;
                    const expiryDate = formatDate(new Date(license?.validity as Date));
                    processApplicationStatusSmsForApplicant(
                        application as unknown as Application,
                        applicationForm,
                        license.licenseNumber,
                        '' as InspectionType,
                        expiryDate,
                        smsRemainderType.DAYS_7
                    );
                }
            }
        } catch (error) {
            console.error(`[${new Date().toISOString()}] Error during cron job execution:`, error);
        }

        console.log(`[${new Date().toISOString()}] Cron Job execution finished`);
    });
};


export const scheduleRemainderJobForGracePeriod = async () => {
    await setSessionVariablesForSystem();
    console.log("Grace period notifications running...");

    // today == validity + 0 → show "you have 30 days"
    const graceDay0 = await getLicensesByGraceDayOffset(0);
    // today == validity + 15 → show "15 days left"
    const graceDay15 = await getLicensesByGraceDayOffset(15);
    // today == validity + 28 → show "only 2 days left"
    const graceDay28 = await getLicensesByGraceDayOffset(28);

    const gracePeriodEndedFertilizerApplications = await getLicensesAfterGracePeriod();

    if (graceDay0) {
        for (const license of graceDay0) {
            const application = await findApplicationByLicenseId(license.id);
            if (!application) continue;
            const applicationForm = application?.applicationForm as unknown as ApplicationForm;
            const licenseNumber = license?.licenseNumber;
            const expiryDate = formatDate(new Date(license?.validity as Date));
            processApplicationStatusSmsForApplicant(application as unknown as Application, applicationForm, licenseNumber, '' as InspectionType, expiryDate, smsRemainderType.GRACE_30_DAYS);
        }
    }

    if (graceDay15) {
        for (const license of graceDay15) {
            const application = await findApplicationByLicenseId(license.id);
            if (!application) continue;
            const applicationForm = application?.applicationForm as unknown as ApplicationForm;
            const licenseNumber = license?.licenseNumber;
            const expiryDate = formatDate(new Date(license?.validity as Date));
            processApplicationStatusSmsForApplicant(application as unknown as Application, applicationForm, licenseNumber, '' as InspectionType, expiryDate, smsRemainderType.GRACE_15_DAYS);
        }
    }

    if (graceDay28) {
        for (const license of graceDay28) {
            const application = await findApplicationByLicenseId(license.id);
            if (!application) continue;
            const applicationForm = application?.applicationForm as unknown as ApplicationForm;
            const licenseNumber = license?.licenseNumber;
            const expiryDate = formatDate(new Date(license?.validity as Date));
            processApplicationStatusSmsForApplicant(application as unknown as Application, applicationForm, licenseNumber, '' as InspectionType, expiryDate, smsRemainderType.GRACE_7_DAYS);
        }
    }

    if (gracePeriodEndedFertilizerApplications) {
        for (const license of gracePeriodEndedFertilizerApplications) {
            const application = await findApplicationByLicenseId(license.id);
            if (!application) continue;
            const licenseNumber = license?.licenseNumber;
            const applicationForm = application?.applicationForm as unknown as ApplicationForm;
            const category = applicationForm?.category as Category;
            const expiryDate = formatDate(new Date(license?.validity as Date));
            await processGracePeriodSMSForStaff(application as unknown as Application, licenseNumber, category, expiryDate);
        }
    }
}

const calculateDateRange = (daysAhead: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() + daysAhead);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setHours(23, 59, 59, 999);

    return { start, end };
};

const formatDate = (date: Date): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
};

export const scheduleJobForSeedsLegacyMappingAlert = async (oldLicenseNumber: string, license: License) => {
    await setSessionVariablesForSystem();
    const templateId = '1307175758386499021';
    console.log("Seeds legacy mapping alert running...");

    try {        // Process each license with legacy mapping
        const licenseData = license?.licenseData as unknown as SeedsFormDataType;
        const licenseNumber = license?.licenseNumber;
        const mobileNumber = licenseData?.applicantDetails?.mobileNumber;
        const applicantName = licenseData?.applicantDetails?.fullName;
        const companyName = licenseData?.firmDetails?.firmName;

        const message = `Dear ${applicantName}, your login for ${companyName} seed license with ${oldLicenseNumber} and new license number of ${licenseNumber} has been successfully mapped. Login with Registered mobile number in the link https://agile.ap.gov.in/auth/login for Renewal/Amendment of your license. Agri Dept, AP`;

        const messageDetails = {
            message: message,
            templateId: templateId
        };

        // Send SMS notification
        await smsGateWay.sendSMSForApplication(
            mobileNumber,
            messageDetails.message,
            messageDetails.templateId
        );

        console.log(`SMS sent for license ${license.licenseNumber}`);

    } catch (error) {
        console.error(`Error processing license`, error);
    }
}

export const createExistingLegacyLicense = async () => {
    await setSessionVariablesForSystem();
    try {
        const legacyApplications = await prisma.legacyData.findMany({
            where: {
                isDeleted: false,
                department: Department.SEEDS,
                level: Level.DISTRICT,
                status: LegacyStatus.COMPLETED
            }
        });
        if (legacyApplications.length > 0) {
            legacyApplications.forEach(async (application) => {
                (application.licenseData as unknown as SeedsFormDataType).isLegacyLicense = true;
                (application.licenseData as unknown as SeedsFormDataType).isFirstRenewal = false;
                await createApprovedLegacyLicense(JSON.parse(JSON.stringify(application)));
            });
        }
    } catch (error) {
        console.error(`Error processing license`, error);
    }
}

export const createApprovedLegacyLicense = async (data: LegacyDataType) => {
    let validity;
    if (data.department === Department.SEEDS) {
        validity = data.dateOfValidity;
    } else {
        validity = new Date();
        validity.setFullYear(validity.getFullYear() + 5);
    }
    let licenseData = JSON.parse(JSON.stringify(data.licenseData));
    if (licenseData) {
        licenseData.legacyId = data.id;
    }
    console.log(licenseData, 'licenseDatalicenseData');
    data.licenseData = JSON.parse(JSON.stringify(licenseData)); // update licenseData
    const licenseNumber = await generateLegacyLicenseNumber(JSON.parse(JSON.stringify(data)) as LegacyData);

    const license = await prisma.license.create({
        data: {
            applicantId: data.applicantId ?? '',
            licenseData: JSON.parse(JSON.stringify(data.licenseData)) as InputJsonValue,
            validity: validity, // added validity by default 5 years need to modify based on license type.
            licenseNumber: licenseNumber ?? '',
            isDeleted: false,
            createdTimeStamp: data.dateOfLicenseIssue ? new Date(data.dateOfLicenseIssue) : new Date(),
        },
    });
    if (license) {
        await scheduleJobForSeedsLegacyMappingAlert(data?.licenseNumber ?? '', license);
    }
    return license;
};
