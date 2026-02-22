import { Department } from "@prisma/client";

export const ERROR_MESSAGES = {
    AMENDMENT_ALREADY_EXISTS: (firmType: string) =>
        `Amendment already submitted for amendment type: ${firmType}`,
    INTERNAL_CHECK_ERROR: 'Internal error while checking for existing amendments.',
    APPLICATION_UPDATE_FAILED: (details?: string) =>
        `Failed to update application${details ? `: ${details}` : '.'}`,
    LICENSE_NUMBER_ALREADY_EXISTS: (licenseNumber: string, department: Department) => `A ${department} legacy with the license ${licenseNumber} already exists.`,
    SEEDS_LEGACY_FAILED: (details?: string) =>
        `Failed to create SEEDS legacy${details ? `: ${details}` : '.'}`,
    PESTICIDES_LEGACY_FAILED: (details?: string) =>
        `Failed to create Pesticides legacy${details ? `: ${details}` : '.'}`,
    PENDING_INSPECTIONS: 'There are some pending Inspections. Please complete them before forwarding the Application.',
    PENDING_CHILD_INSPECTIONS: 'This application cannot be forwarded until all associated child inspections are completed. Please review and complete them first.',
    LICENSE_NOT_FOUND: (LicenseNumber: string) => `${LicenseNumber} is not found `,
};