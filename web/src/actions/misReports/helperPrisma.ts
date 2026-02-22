import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { FormType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { ApplicationStageStatus, Category, Department, Level, Prisma, PrismaClient } from '@prisma/client';
import { setSystemRole } from '../utils/rls/setSessionVariables';
import { prisma } from '../../../lib/prisma';
 
 export async function fetchTotalLicensesBasedOnDepartment(department: Department) {
  return setSystemRole((tx) =>
    tx.license.findMany({
      where: {
        applications: {
          some: { department },
        },
        isDeleted: false,
      },
      select: {
        id: true,
        licenseNumber: true,
        licenseData: true,
        validity: true,
        createdTimeStamp: true,
        applications: {
          select: {
            id: true,
            applicationForm: { select: { subCategory: true } },
          },
        },
      },
    })
  );
}

export async function fetchSeedsLicenseFormDApplication(licenseId: string) {
  return setSystemRole((tx) =>
    tx.application.findMany({
      where: {
        existingLicenseId: licenseId,
        applicationForm: { type: Type.REPORTS },
        isDeleted: false,
        status: FormStatus.SUBMITTED,
        reportsData: { path: ['reportType'], equals: 'FORM_D' },
      },
    })
  );
}

export async function fetchSeedsLicenseMarketPlanApplication(licenseId: string) {
  return setSystemRole((tx) =>
    tx.application.findMany({
      where: {
        existingLicenseId: licenseId,
        applicationForm: { type: Type.REPORTS },
        isDeleted: false,
        status: FormStatus.SUBMITTED,
        reportsData: { path: ['reportType'], equals: 'MARKET_PLAN' },
      },
    })
  );
}

export async function fetchSeedsLicenseProductionPlanApplication(licenseId: string) {
  return setSystemRole((tx) =>
    tx.application.findMany({
      where: {
        existingLicenseId: licenseId,
        applicationForm: { type: Type.REPORTS },
        isDeleted: false,
        status: FormStatus.SUBMITTED,
        reportsData: { path: ['reportType'], equals: 'PRODUCTION' },
      },
    })
  );
}

export async function getSubmittedApplication(department: Department, statuses: FormStatus[] = [FormStatus.SUBMITTED]) {
  return setSystemRole((tx) =>
    tx.application.findMany({
      where: { department: department, status: { in: statuses }, isDeleted: false },
      select: {
        id: true,
        referenceNo: true,
        createdTimeStamp: true,
        updatedTimeStamp: true,
        formData: true,
        status: true,
        applicationForm: { select: { type: true, subCategory: true, category: true } },
        applicationStatuses: {
          where: { status: ApplicationStageStatus.PENDING },
          orderBy: { updatedTimeStamp: 'desc' },
          take: 1,
          select: {
            processedById: true,
            designationId: true,
            processedBy: {
              select: {
                id: true,
                name: true,
                empId: true,
                staffDesignations: {
                  select: {
                    designation: { select: { designation: true } },
                    jurisdiction: {
                      select: {
                        districtCode: true,
                        divisionCode: true,
                        mandalCode: true,
                      },
                    },
                  },
                },
              },
            },
            createdTimeStamp: true,
            updatedTimeStamp: true,
          },
        },
      },
    })
  );
}

export async function fetchFertilizerApplications(fromDate?: Date, toDate?: Date) {
  return setSystemRole((tx) =>
    tx.application.findMany({
      where: {
        department: Department.FERTILIZERS,
        isDeleted: false,
        status: { in: ['REJECTED', 'APPROVED', 'SUBMITTED'] },
        createdTimeStamp: { gte: fromDate, lte: toDate },
      },
      include: { applicationForm: { select: { category: true, subCategory: true } } },
      orderBy: { createdTimeStamp: 'desc' },
    })
  );
}

export async function fetchTotalFertilizerLicenses() {
  return setSystemRole((tx) =>
    tx.license.findMany({
      where: {
        isDeleted: false,
        applications: { some: { department: Department.FERTILIZERS } },
      },
      include: {
        applications: {
          include: { applicationForm: { select: { category: true, subCategory: true } } },
        },
      },
      orderBy: { createdTimeStamp: 'desc' },
    })
  );
}

export async function fetchFertilizerManufacturingLicenses(subCategory: SubCategory) {
  return setSystemRole((tx) =>
    tx.license.findMany({
      where: {
        applications: {
          some: {
            department: Department.FERTILIZERS,
            applicationForm: { subCategory },
          },
        },
        isDeleted: false,
      },
      select: {
        id: true,
        licenseNumber: true,
        licenseData: true,
        validity: true,
        createdTimeStamp: true,
        status: true,
        applications: {
          select: {
            id: true,
            applicationForm: { select: { subCategory: true, category: true } },
          },
        },
      },
    })
  );
}

export async function fetchLegacyFertilizerManufacturingLicenses(subCategory: SubCategory, extraWhere?: Prisma.LegacyDataWhereInput) {
  return setSystemRole((tx) =>
    tx.legacyData.findMany({
      where: {
        department: Department.FERTILIZERS,
        category: Category.MANUFACTURING,
        subCategory: subCategory,
        isDeleted: false,
        ...extraWhere
      },
    })
  );
}


export async function fetchFertilizerManufacturingLicensesWithDetails(
  subCategory: SubCategory,
  extraWhere?: Prisma.LicenseWhereInput
) {
  // Construct the base logic conditions
  const coreConditions: Prisma.LicenseWhereInput[] = [
    {
        OR: [
            // Case 1: Linked to Fertilizer Applications (Approved or In-Progress)
            {
                applications: {
                    some: {
                        department: Department.FERTILIZERS,
                        applicationForm: { 
                            category: Category.MANUFACTURING,
                            subCategory: subCategory 
                        },
                    }
                }
            },
            // Case 2: Orphan Licenses (No Applications)
            // Fix Overfetching: Add pattern check to safeguard against fetching ALL orphans globally
            {
                applications: { none: {} },
                licenseNumber: { contains: '/FM/', mode: 'insensitive' } // manufacturing pattern
            }
        ]
    }
  ];

  // Merge extraWhere conditions if they exist
  if (extraWhere?.AND) {
    if (Array.isArray(extraWhere.AND)) {
        coreConditions.push(...(extraWhere.AND as Prisma.LicenseWhereInput[]));
    } else {
        coreConditions.push(extraWhere.AND as Prisma.LicenseWhereInput);
    }
  }

  // Construct the final where clause carefully avoiding overwrites
  const finalWhere: Prisma.LicenseWhereInput = {
      isDeleted: false,
      status: 'APPROVED',
      AND: coreConditions,
      // Merge other properties from extraWhere if necessary, but exclude AND/isDeleted/status if they conflict
      // For now, we assume extraWhere mainly carries district filters in AND.
  };

  return setSystemRole((tx) =>
    tx.license.findMany({
      where: finalWhere,

      include: {
        applications: {
          where: { isDeleted: false },
          orderBy: { createdTimeStamp: 'desc' },
          include: {
            applicationForm: true,
            applicationStatuses: {
              where: { isDeleted: false },
              orderBy: { createdTimeStamp: 'desc' },
              include: {
                processedBy: {
                  include: {
                    staffDesignations: {
                      include: {
                        designation: true
                      }
                    }
                  }
                }
              }
            }
          }
        },
        applicant: true
      }
    })
  );
}

export async function fetchAllLinkedLegacyIds(
  subCategory: SubCategory,
) {
  // Construct the base logic conditions (Same as fetchFertilizerManufacturingLicensesWithDetails but simplified)
  const coreConditions: Prisma.LicenseWhereInput[] = [
    {
        OR: [
            {
                applications: {
                    some: {
                        department: Department.FERTILIZERS,
                        applicationForm: { 
                            category: Category.MANUFACTURING,
                            subCategory: subCategory 
                        },
                    }
                }
            },
            {
                applications: { none: {} },
                licenseNumber: { contains: '/FM/', mode: 'insensitive' } 
            }
        ]
    }
  ];

  return setSystemRole((tx) =>
    tx.license.findMany({
      where: {
        isDeleted: false,
        AND: coreConditions,
      },
      select: {
        licenseData: true,
      },
      // Optimization: Fetch only ID/licenseData to keep it lightweight
    })
  );
}


export async function fetchFertilizerLicensesforValidity(fromDate?: Date, toDate?: Date) {
  const whereClause: any = {
    isDeleted: false,
    applications: { some: { department: Department.FERTILIZERS } },
  };
  if (fromDate || toDate) {
    whereClause.createdTimeStamp = {};
    if (fromDate) whereClause.createdTimeStamp.gte = fromDate;
    if (toDate) whereClause.createdTimeStamp.lte = toDate;
  }

  return setSystemRole((tx) =>
    tx.license.findMany({
      where: whereClause,
      include: {
        applications: {
          include: { applicationForm: { select: { category: true, subCategory: true } } },
        },
      },
      orderBy: { createdTimeStamp: 'desc' },
    })
  );
}

export async function fetchFertilizerWholeSaleLicenseDetails(
  department: Department,
  category: Category
) {
  return setSystemRole((tx) =>
    tx.license.findMany({
      where: {
        applications: { some: { applicationForm: { category }, department } },
        isDeleted: false,
      },
      select: {
        id: true,
        licenseNumber: true,
        licenseData: true,
        applications: {
          where: { applicationForm: { type: Type.NEW } },
          select: { applicationForm: { select: { subCategory: true } } },
        },
      },
    })
  );
}

export async function fetchPesticidesManufacturingApplications(department: Department, category: Category) {
  return setSystemRole((tx) =>
    tx.application.findMany({
      where: {
        applicationForm: { category },
        status: FormStatus.SUBMITTED,
        department,
      },
      select: {
        id: true,
        formData: true,
        applicationStatuses: { select: { actionTaken: true, updatedTimeStamp: true } },
      },
    })
  );
}

export async function fetchPesticidesLicenseDetails(department: Department, category: Category) {
  return setSystemRole((tx) =>
    tx.license.findMany({
      where: {
        applications: { some: { applicationForm: { category }, department } },
        isDeleted: false,
      },
      select: {
        id: true,
        licenseNumber: true,
        licenseData: true,
        applications: {
          where: { applicationForm: { type: Type.NEW } },
          select: { applicationForm: { select: { subCategory: true } } },
        },
      },
    })
  );
}

export async function getPesticidesManufacturingReports(department: Department, category: Category, month?: number, year?: number) {
  try {
    let startDate: Date | undefined;
    let endDate: Date | undefined;
    if (month && year) {
      if (month < 1 || month > 12) throw new Error('Invalid month');
      if (year < 1900 || year > 9999) throw new Error('Invalid year');
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0, 23, 59, 59, 999);
    }

    return setSystemRole((tx) =>
      tx.license.findMany({
        where: {
          applications: {
            some: {
              applicationForm: { category },
              department,
              ...(startDate && endDate ? { updatedTimeStamp: { gte: startDate, lte: endDate } } : {}),
            },
          },
          isDeleted: false,
        },
        select: {
          id: true,
          licenseNumber: true,
          licenseData: true,
          applications: {
            where: {
              applicationForm: { type: Type.REPORTS },
              status: FormStatus.SUBMITTED,
              ...(startDate && endDate ? { updatedTimeStamp: { gte: startDate, lte: endDate } } : {}),
            },
            select: { id: true, updatedTimeStamp: true },
          },
        },
      })
    );
  } catch (error) {
    console.error('Error fetching pesticides manufacturing reports:', error);
    throw error;
  }
}

export async function fetchPesticidesMarketingByOthersReports(
  department: Department,
  category: Category,
  subCategory: SubCategory,
  month?: number,
  year?: number
) {
  try {
    let startDate: Date | undefined;
    let endDate: Date | undefined;
    if (month && year) {
      if (month < 1 || month > 12) throw new Error('Invalid month');
      if (year < 1900 || year > 9999) throw new Error('Invalid year');
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0, 23, 59, 59, 999);
    }

    return setSystemRole((tx) =>
      tx.license.findMany({
        where: {
          applications: {
            some: {
              applicationForm: { category, subCategory },
              department,
              ...(startDate && endDate ? { updatedTimeStamp: { gte: startDate, lte: endDate } } : {}),
            },
          },
          isDeleted: false,
        },
        select: {
          id: true,
          licenseNumber: true,
          licenseData: true,
          applications: {
            where: {
              applicationForm: { type: Type.REPORTS },
              status: FormStatus.SUBMITTED,
              ...(startDate && endDate ? { updatedTimeStamp: { gte: startDate, lte: endDate } } : {}),
            },
            select: { id: true, updatedTimeStamp: true },
          },
        },
      })
    );
  } catch (error) {
    console.error('Error fetching pesticide marketing by others reports:', error);
    throw error;
  }
}

export async function fetchSeedsFormDReports(department: Department, level: Level, month?: number, year?: number) {
  try {
    let startDate: Date | undefined;
    let endDate: Date | undefined;
    if (month && year) {
      if (month < 1 || month > 12) throw new Error('Invalid month');
      if (year < 1900 || year > 9999) throw new Error('Invalid year');
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0, 23, 59, 59, 999);
    }

    return setSystemRole((tx) =>
      tx.license.findMany({
        where: {
          applications: {
            some: {
              department,
              ...(startDate && endDate ? { updatedTimeStamp: { gte: startDate, lte: endDate } } : {}),
            },
          },
          isDeleted: false,
        },
        select: {
          id: true,
          licenseNumber: true,
          licenseData: true,
          applications: {
            where: {
              applicationForm: { type: Type.REPORTS, level },
              status: FormStatus.SUBMITTED,
              ...(startDate && endDate ? { updatedTimeStamp: { gte: startDate, lte: endDate } } : {}),
              reportsData: { path: ['reportType'], equals: 'FORM_D' },
            },
            select: { id: true, updatedTimeStamp: true, reportsData: true },
          },
        },
      })
    );
  } catch (error) {
    console.error('Error fetching seeds reports:', error);
    throw error;
  }
}