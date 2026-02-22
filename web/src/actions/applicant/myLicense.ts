'use server';

import { prisma } from '../../../lib/prisma';
import { mapApplicationToForm, mapLegacyLicenseToForm, mapLicenseToForm } from '../application/applicationMapper';
import { preAuthorizeApplicant } from './authorizeApplicant';
import { Level } from '@/sharedutilities/enum/level';
import { Department } from '@/sharedutilities/enum/department';
import { Category } from '@/sharedutilities/enum/category';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { findLicenseByID } from '../license/license';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { LegacyDataType, SeedsAndFertilizersFormDataType, SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { Application } from '@/sharedinterfaces/application/Application.interface';
import { Status } from '@/sharedinterfaces/staff/staff.interface';
import { get } from 'lodash';
import { getReturnedApplicationRemarks } from '../applicationStatus/applicationStatus';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { setSessionVariablesForSystem } from '../utils/rls/setSessionVariables';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';

export const findAllForms = async (applicantId: string, token: string) => {
    await preAuthorizeApplicant(token);
    await setSessionVariablesForSystem();
    const applications = await prisma.application.findMany({
        where: { applicantId: applicantId, isDeleted: false },
        include: { applicationForm: true },
    });

    const licenses = await prisma.license.findMany({
        where: {
          applicantId: applicantId,
          isDeleted: false,
          status: {
            in: [FormStatus.APPROVED, FormStatus.CANCELLED],
          },
        },
        include: {
          applications: {
            include: { applicationForm: true },
            orderBy: { updatedTimeStamp: 'desc' },
          },
        },
      });
    // filtering the licenses which is not approved  or completed
    const pendingLicenseIds = new Set(
        applications
            .filter(
                (app) =>
                    app.status !== FormStatus.APPROVED && app.applicationForm.type === Type.NEW && app.existingLicenseId !== null
            )
            .map((app) => app.existingLicenseId)
    );

    let filteredLicenses = licenses.filter((license) => !pendingLicenseIds.has(license.id));
    const legacyLicenses = await prisma.legacyData.findMany({
        where: {
            applicantId: applicantId,
            isDeleted: false,
            // department: {
            //     not: Department.SEEDS,
            // },
            // status: {
            //     not: LegacyStatus.COMPLETED,
            // },
        },
    });

    const legacyLicenseIds = new Set(
        licenses.map((license) => {
            const parsed = JSON.parse(JSON.stringify(license?.licenseData ?? {}));
            return parsed.legacyId;
        })
    );

    let filteredLegacyLicenses = legacyLicenses.filter((license) =>
        !legacyLicenseIds.has(license.id) ||
        license.status === LegacyStatus.PENDING

    );

    const pendingPesticidesLegacyIds = new Set(
        legacyLicenses.filter((license) =>
            license.department === Department.PESTICIDES &&
            license.status === LegacyStatus.PENDING
        ).map((license) => license.id)
    )
    if (pendingPesticidesLegacyIds) {
        filteredLicenses = filteredLicenses.filter(
            (license) => !pendingPesticidesLegacyIds.has(
                (license.licenseData as unknown as SeedsFormDataType)?.legacyId as string
            )
        );

    }
    // console.log('filteredLegacyLicenses', filteredLegacyLicenses);`
    const licensedApplicationIds = new Set(licenses.flatMap((license) => license.applications.map((app) => app.id)));

    const filteredApplications = applications.filter(
        (app) => !licensedApplicationIds.has(app.id) && app.status !== FormStatus.APPROVED
    );
    const applicationForms = filteredApplications?.map((application) =>
        mapApplicationToForm(
            application,
            application.applicationForm.level as Level,
            application.applicationForm.category as Category,
            application.applicationForm.subCategory as SubCategory,
            application.applicationForm
        )
    );
    // const applicationFormIds = applications.map((app) => app.applicationFormId);
    // const newApplicationForms = await findApplicationFormsByApplicationIds(applicationFormIds);
    // const newApplicationFormsMap = new Map(newApplicationForms.map((form) => [form.id, form]));
    // const filteredLicenses = licenses.filter((license) => {
    //     if (typeof license.licenseData === 'object' && license.licenseData !== null && !Array.isArray(license.licenseData)) {

    //         const data = license.licenseData as { eSigned?: boolean | string };
    //         return data.eSigned === true || data.eSigned === "true";
    //     }
    //     return false;
    // });

    let legacylicenseList: any = [];
    let legacydataList: any = [];
    let licenseForms: Form[] = await Promise.all(
        filteredLicenses?.map(async (license) => {
            const isCancelledLicense = license.status === FormStatus.CANCELLED
            let department;
            let level;
            let category;
            let subCategory;
            let isLegacy;
            let isApplicationReturned: boolean = false;
            const newApplication = license.applications.find(app => app.applicationForm.type === Type.NEW);
            const legacyId = (license.licenseData as unknown as SeedsFormDataType).legacyId;
            let latestApplication;
            let isRenewalAvailable = await calculateRenewal(license.validity as Date);
            if (!legacyId) {
                latestApplication = newApplication || license.applications[0];
            }
            if (latestApplication) {
                department = latestApplication.department;
                level = latestApplication.applicationForm.level;
                category = latestApplication.applicationForm.category;
                subCategory = latestApplication.applicationForm.subCategory;
                isLegacy = false;
            } else {
                legacylicenseList.push(license);
                const legacyId = (license.licenseData as unknown as SeedsAndFertilizersFormDataType).legacyId;
                if (legacyId) {
                    const legacyData = await findLegacyDataById(legacyId);
                    if (legacyData) {
                        legacydataList.push(legacyData);
                        department = legacyData.department;
                        level = legacyData.level;
                        category = legacyData.category;
                        subCategory = legacyData.subCategory;
                        isLegacy = true;
                    }
                }
            }
            if (license.applications) {
                const returnedApplications = await getStatusOfLicenseApplications(
                    license?.applications as unknown as Application[]
                );
                if (returnedApplications.length > 0) {
                    isApplicationReturned = true;
                }
            }
            const isLegacyLicense = (license.licenseData as unknown as SeedsFormDataType).isLegacyLicense;
            return mapLicenseToForm(
                license,
                department as Department,
                level as Level,
                category as Category,
                subCategory as SubCategory,
                license.validity ? license.validity : undefined,
                isCancelledLicense,
                isLegacy,
                isApplicationReturned,
                isLegacyLicense,
                isRenewalAvailable
            );
        })
    );

    const legacyLicensesForms = filteredLegacyLicenses?.map((legacyLicense) => {
        return mapLegacyLicenseToForm(legacyLicense as unknown as any);
    });
    // console.log(legacyLicensesForms,"legacyLicensesForms")
    return [...licenseForms, ...applicationForms, ...legacyLicensesForms];
};

export const findLegacyDataById = async (id: string) => {
    const legacyData = await prisma.legacyData.findUnique({
        where: { id: id },
    });
    return legacyData as LegacyDataType | null;
};

export const getStatusOfLicenseApplications = async (applications: Application[]) => {
    return applications.filter((app) => app.status === FormStatus.RETURNED);
};

// export const checkCancellationOfLicense = async (applications: Application[]) => {
//     const applicationIds = applications.map(app => app.id);

//     if (applicationIds.length === 0) return false;

//     const matchedApplications: Application[] = await prisma.$queryRaw<Application[]>`
//   SELECT *
//   FROM "application"
//   WHERE "id" = ANY(${applicationIds}::uuid[])
//   AND "application_form_id" IN (
//     SELECT "id" FROM "application_form"
//     WHERE "type" = 'AMENDMENT'
//   )
//   AND "status" = 'APPROVED'
//   AND (
//     LOWER(amendment_data->>'firmType') IN (
//       'cancellation of license',
//       'request cancellation of the license',
//       'cancellation and currender of license',
//       'cancellation / surrender of license'
//     )
//     OR EXISTS (
//       SELECT 1
//       FROM jsonb_array_elements_text(amendment_data->'firmType') AS firm_type
//       WHERE LOWER(firm_type) IN (
//         'cancellation of license',
//         'request cancellation of the license',
//         'cancellation and surrender of license',
//         'cancellation / surrender of license'
//       )
//     )
//   );
// `;
//     return matchedApplications.length > 0;
// };

export const findHistoryForLicense = async (licenseId: string, token: string) => {
    await preAuthorizeApplicant(token);
    const license = await prisma.license.findUnique({
        where: { id: licenseId, isDeleted: false },
        include: {
            applications: {
                where: {
                    status: {
                        not: 'IN_PROGRESS',
                    },
                },
                include: { applicationForm: true },
            },
        },
    });

    let remarks;
    const applicationForms = await Promise.all(
        license?.applications?.map(async (application) => {
            remarks = await getReturnedApplicationRemarks(application.id);
            return mapApplicationToForm(
                application,
                application.applicationForm.level as Level,
                application.applicationForm.category as Category,
                application.applicationForm.subCategory as SubCategory,
                application.applicationForm,
                remarks
            );
        }) ?? []
    );
    if (!applicationForms) return [];
    return applicationForms;
};

export const findLicenseFormById = async (id: string) => {
    const license = await findLicenseByID(id);
    const latestApplication = license.applications[0];

    return mapLicenseToForm(
        license,
        latestApplication?.department as Department,
        latestApplication?.applicationForm?.level as Level,
        latestApplication?.applicationForm?.category as Category,
        latestApplication?.applicationForm?.subCategory as SubCategory,
        license.validity ? license.validity : undefined
    );
};


export const calculateRenewal = async (validity: Date): Promise<boolean> => {
    if (!validity) return false;

    const today = new Date();

    // Start range = validity - 2 months
    const startDate = new Date(validity);
    startDate.setMonth(startDate.getMonth() - 2);

    // End range = validity + 1 month (grace period)
    const endDate = new Date(validity);
    endDate.setMonth(endDate.getMonth() + 1);

    return today >= startDate && today <= endDate;
};
