import { prisma } from '../../../lib/prisma';

// Common function to fetch license data from both tables
export async function fetchLicenseData(licenseId: string) {
  let record = await prisma.license.findFirst({
    where: {
      id: licenseId,
      isDeleted: false,
    },
  });

  let source: 'license' | 'legacy' = 'license';

  // Fallback to legacy_data table
  if (!record) {
    record = await prisma.legacyData.findFirst({
      where: {
        id: licenseId,
        isDeleted: false,
      },
    }) as any;
    source = 'legacy';
  }

  return { record, source };
}

// Common function to fetch licenses by applicant with optional category filtering
export async function fetchLicensesByApplicant(applicantId: string, category?: string) {
  const licenses = await prisma.license.findMany({
    where: {
      applicantId,
      isDeleted: false,
    },
  });

  // Filter licenses by category from licenseData if category is provided
  const filteredLicenses = category 
    ? licenses.filter(license => {
        const data = license.licenseData as any;
        return data?.category === category || data?.department === category;
      })
    : licenses;

  const legacyLicenses = await prisma.legacyData.findMany({
    where: {
      applicantId,
      isDeleted: false,
      ...(category && { category: category as any }),
    },
  });

  const allLicenses = [
    ...filteredLicenses.map(license => ({ ...license, source: 'license' as const })),
    ...legacyLicenses.map(license => ({ ...license, source: 'legacy' as const }))
  ];

  return allLicenses;
}

// Common function to process license data into standardized format
export function processLicenseData(record: any, source: 'license' | 'legacy') {
  const data = (record.licenseData as any) || {};

  // Extract section (department)
  const section = data?.department || (record as any).department || 'UNKNOWN';

  // Extract category
  const category = data?.category || (record as any).category || 'UNKNOWN';

  const type = data?.subCategory || (record as any).subCategory || '';

  // Extract validity dates based on source
  let licenseValidityStartDate: string | null = null;
  let licenseValidityEndDate: string | null = null;

  if (source === 'license') {
    const start = (record as any).updatedTimeStamp ? new Date((record as any).updatedTimeStamp) : null;
    const end = (record as any).validity ? new Date((record as any).validity) : null;
    licenseValidityStartDate = start ? start.toISOString().split('T')[0] : null;
    licenseValidityEndDate = end ? end.toISOString().split('T')[0] : null;
  } else {
    const start = (record as any).dateOfLicenseIssue ? new Date((record as any).dateOfLicenseIssue) : null;
    const end = (record as any).dateOfValidity ? new Date((record as any).dateOfValidity) : null;
    licenseValidityStartDate = start ? start.toISOString().split('T')[0] : null;
    licenseValidityEndDate = end ? end.toISOString().split('T')[0] : null;
  }

  // Extract product details: use cibrcDetails names only; otherwise []
  const products = Array.isArray(data?.cibrcDetails)
    ? (data.cibrcDetails as Array<any>).map(item => item?.name).filter(Boolean)
    : [];

  return {
    licenseId: record.id,
    section,
    category,
    type,
    licenseValidityStartDate,
    licenseValidityEndDate,
    products,
    source,
  };
}

// Common function to validate category
export function validateCategory(category: string): boolean {
  const validCategories = ['MANUFACTURING', 'MARKETING', 'PCO', 'BIO_PESTICIDES', 'WHOLESALE', 'RETAIL', 'INSECTICIDE_LICENSE', 'COMMERCIAL_PCO_NON_FUMIGATION'];
  return validCategories.includes(category);
}

// Common function to get valid categories list
export function getValidCategories(): string[] {
  return ['MANUFACTURING', 'MARKETING', 'PCO', 'BIO_PESTICIDES', 'WHOLESALE', 'RETAIL', 'INSECTICIDE_LICENSE', 'COMMERCIAL_PCO_NON_FUMIGATION'];
}
