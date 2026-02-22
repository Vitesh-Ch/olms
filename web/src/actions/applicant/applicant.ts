"use server";
import { Applicant } from "../../../../mobile/shared/interfaces/applicant/Applicant.interface";
import { prisma } from "../../../lib/prisma";
import { preAuthorizeForDocUpload } from '../admin/authorizeAdmin';
import { setSessionVariablesForSystem } from "../utils/rls/setSessionVariables";
import { preAuthorizeApplicant } from './authorizeApplicant';
import { FormStatus } from '@/sharedutilities/enum/formStatus';

//create Applicant
export const createApplicant = async (applicantData: Applicant) => {
  const applicant = await getApplicantByMobileNumber(
    applicantData.mobileNumber
  );
  if (applicant) {
    throw new Error(
      `User already exists with mobile number ${applicantData.mobileNumber}`
    );
  }
  try {
    return await prisma.applicant.create({
      data: {
        fullName: applicantData.fullName,
        mobileNumber: applicantData.mobileNumber,
        gstNumber: applicantData.gstNumber ? applicantData.gstNumber : null,
        aadharNumber: applicantData.aadharNumber ? applicantData.aadharNumber : null,
        panNumber: applicantData.panNumber ? applicantData.panNumber : null,
        // companyName: applicantData.companyName ? applicantData.companyName : null,
        emailID: applicantData.emailID ? applicantData.emailID : null,
        photo: applicantData.photo
          ? JSON.parse(JSON.stringify(applicantData.photo))
          : {},
        isDeleted: false,
      },
    });
  } catch (error: any) {
    if (error.code === 'P2002') {
      console.log('Unique constraint violation details:', error.meta);
      throw new Error(
        `Unique constraint failed on field(s): ${JSON.stringify(error.meta)}`
      );
    }
    throw error;
  }
};
// Read Applicant by ID
export const getApplicantById = async (
  id: string
): Promise<Applicant | null> => {
  const applicant = await prisma.applicant.findUnique({
    where: {
      id,
      isDeleted: false,
    },
  });
  if (!applicant) return null;
  return applicant as unknown as Applicant;
};

// Read Applicant by Mobile Number
export const getApplicantByMobileNumber = async (mobileNumber: string) => {
  return await prisma.applicant.findFirst({
    where: {
      mobileNumber: mobileNumber,
      isDeleted: false,
    },
  });
};

// Update Applicant by ID
export const updateApplicantById = async (
  id: string,
  updatedData: Partial<Applicant>
) => {
  return await prisma.applicant.update({
    where: {
      id,
      isDeleted: false,
    },
    data: {
      mobileNumber: updatedData.mobileNumber,
      photo: updatedData.photo
        ? JSON.parse(JSON.stringify(updatedData.photo))
        : null,
    },
  });
};

export const getApplicantProfileById = async (id: string, token: string) => {
  await preAuthorizeApplicant(token);
  const result = getApplicantById(id);
  if (!result) {
    throw new Error("User not found");
  }
  return result;
};

export const updateApplicantProfileById = async (
  id: string,
  token: string,
  updatedData: Partial<Applicant>
) => {
  await preAuthorizeApplicant(token);
  const result = updateApplicantById(id, updatedData);
  if (!result) {
    throw new Error("User not found");
  }
  return result;
};

export const getAllApplicants = async (token: string): Promise<Applicant[]> => {
  await preAuthorizeForDocUpload(token);
  const applicants = await prisma.applicant.findMany({
    where: {
      isDeleted: false,
    },
    orderBy: {
      fullName: 'asc',
    },
  });

  return applicants as unknown as Applicant[];
};
export interface LicenseFirmPair {
  licenseNumber: string;
  firmName: string | null;
}

export interface ApplicantWithDetails extends Applicant {
  licenseFirmPairs: LicenseFirmPair[];
  totalApplications: number;
}

export const getApplicantByIdWithDetails = async (
  id: string,
  token: string
): Promise<ApplicantWithDetails | null> => {
  await preAuthorizeForDocUpload(token);
  const applicant = await prisma.applicant.findUnique({
    where: { id, isDeleted: false },
  });

  if (!applicant) return null;

  const licenses = await prisma.license.findMany({
    where: {
      applicantId: id,
      isDeleted: false,
      status: FormStatus.APPROVED,
    },
    select: {
      licenseNumber: true,
      licenseData: true,
    },
    orderBy: {
      createdTimeStamp: 'desc',
    },
  });

  const applicationsCount = await prisma.application.count({
    where: { applicantId: id, isDeleted: false },
  });

  const licenseFirmPairs: LicenseFirmPair[] = licenses.map((license) => {
    const data = license.licenseData as any;

    const firmName =
      data?.firmDetails?.firmName ||
      data?.businessDetails?.nameOfConcern ||
      data?.firmName ||
      null;

    return {
      licenseNumber: license.licenseNumber || '—',
      firmName: firmName || '—',
    };
  });

  return {
    ...(applicant as unknown as Applicant),
    licenseFirmPairs,
    totalApplications: applicationsCount,
  };
};

export const updateDealerById = async (
  id: string,
  updatedData: Partial<Applicant>
) => {
  return await prisma.applicant.update({
    where: {
      id,
      isDeleted: false,
    },
    data: {
      fullName: updatedData.fullName,
      mobileNumber: updatedData.mobileNumber,
      photo: updatedData.photo
        ? JSON.parse(JSON.stringify(updatedData.photo))
        : null,
      aadharNumber: updatedData.aadharNumber
    },
  });
};

export const updateApplicantProfile = async (
  applicantId: string,
  token: string,
  updatedData: Partial<Applicant>
): Promise<Applicant> => {
  await preAuthorizeForDocUpload(token);
  return await updateDealerById(applicantId, updatedData) as unknown as Applicant;
};


export const getAllApplicantsByIds = async (ids: string[]): Promise<Applicant[]> => {
  await setSessionVariablesForSystem();
  const applicants = await prisma.applicant.findMany({
    where: {
      id: { in: ids },
      isDeleted: false,
    },
    orderBy: {
      fullName: 'asc',
    },
  });

  return applicants as unknown as Applicant[];
}; 