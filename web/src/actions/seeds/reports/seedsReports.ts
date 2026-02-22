'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { findApplicationForm } from "@/actions/applicationForm/applicationForm";
import { ApplicationFormSearchParams } from "@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface";
import { prisma } from "../../../../lib/prisma";
import { FormStatus, Type } from "@prisma/client";
import { findLicenseByID } from "@/actions/license/license";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface"
import { mapApplicationToSeedsReportsApplication } from "../seedsApplicationMapper";
import { generateReferenceNumber } from "@/actions/utils/generateRefNumber";

export const createSeedsReports = async (searchParams: ApplicationFormSearchParams, token: string) => {
    await preAuthorizeApplicant(token);

    if (!searchParams.department || !searchParams.level || !searchParams.category || !searchParams.type || !searchParams.applicantId || !searchParams.licenseId) {
        throw new Error('Missing required search parameters');
    }

    const applicationForm = await findApplicationForm(searchParams);
    const license = await findLicenseByID(searchParams.licenseId)
    const referenceNo = await generateReferenceNumber();
    const application = await prisma.application.create({
        data: {
            applicantId: searchParams.applicantId,
            formData: JSON.parse(JSON.stringify(license.licenseData)),
            department: searchParams.department,
            status: FormStatus.IN_PROGRESS,
            referenceNo: referenceNo,
            existingLicenseId: searchParams.licenseId,
            applicationFormId: applicationForm.id,
            reportsData: {
                reportType: searchParams?.reportType || ''
            },
            isDeleted: false
        }
    });
    return mapApplicationToSeedsReportsApplication(application);
};

export const updateSeedsReports = async (id: string, seedsReportsApplication: SeedsReportsApplication, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await prisma.application.update({
        where: { id },
        data: {
            status: seedsReportsApplication.status as FormStatus,
            reportsData: JSON.parse(JSON.stringify(seedsReportsApplication.reportsData)),
            updatedTimeStamp: new Date(),
            isDeleted: false
        }
    });
    return mapApplicationToSeedsReportsApplication(application);
};

export const findSeedsReportsById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await prisma.application.findUnique({
        where: {
            id,
            isDeleted: false,
        }
    });
    if (!application) {
        throw new Error('Seeds Rports Application Not Found')
    }
    return mapApplicationToSeedsReportsApplication(application);
};

export const findSeedsReportsByLicenseId = async (licenseId: string, token: string) => {
    await preAuthorizeApplicant(token);
    const applications = await prisma.application.findMany({
        where: {
            existingLicenseId: licenseId,
            isDeleted: false,
            applicationForm: {
                type: Type.REPORTS,
            },
        }
    });
    if (!applications) {
        return []
    }
    const seedsReports = applications.map((application) => {
        return mapApplicationToSeedsReportsApplication(application)
    })
    return seedsReports;
};

export const findSeedReportsByCategory = async (categoryName: string, token: string, id: string) => {
    await preAuthorizeApplicant(token);
    const applications = await prisma.application.findMany({
        where: {
            existingLicenseId: id,                  // ← only return that one application
            reportsData: {
                path: ['reportType'],
                equals: categoryName,
            },
            isDeleted: false
        }
    })
    if (!applications) {
        return [];
    }

    const seedReportsByCategory = applications.map((application) => {
        return mapApplicationToSeedsReportsApplication(application);
    })
    return seedReportsByCategory;
}