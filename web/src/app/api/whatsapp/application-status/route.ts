import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { setSystemRole } from '../../../../actions/utils/rls/setSessionVariables';
import { decryptAadhaar } from '../../../../../../mobile/shared/utilities/crypto/aadhaarCrypto';

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface ApplicationStatusResult {
  application_id: string | null;
  reference_number: string | null;
  license_number: string | null;
  form_name: string;
  application_type: string;
  designation: string | null;
  status: string;
  form_data: any;
}

interface AadhaarQueryResult {
  aadhaarFound: boolean;
  data: ApplicationStatusResult[];
}

/* -------------------------------------------------------------------------- */
/*                                  HELPERS                                   */
/* -------------------------------------------------------------------------- */

const maskAadhaar = (aadhaar: string) =>
  aadhaar.replace(/^(\d{2})\d{8}(\d{2})$/, '$1********$2');

/**
 * Extract firm name from application form_data
 */
/**
 * Unified helper to extract firm name from form/license data
 * Priorities:
 * 1. Specific Pesticide/Insecticide details
 * 2. Commercial/Fumigation details
 * 3. Co-Marketing / Manufacture Units
 * 4. Amendment specifics (Name changes)
 * 5. Generic/Fallback fields
 */
/**
 * Unified helper to extract firm name from form/license data
 * Priorities:
 * 1. firmDetails (General master source)
 * 2. Specific Pesticide/Insecticide details
 * 3. Commercial/Fumigation details
 * 4. Co-Marketing / Manufacture Units
 * 5. Amendment specifics (Name changes)
 * 6. Generic/Fallback fields
 */
const extractFirmName = (data: any): string => {
  if (!data || typeof data !== 'object') return 'N/A';
  
  // 0. PRIMARY SOURCE (General)
  if (data.firmDetails?.firmName) return data.firmDetails.firmName;

  // 1. PESTICIDES / INSECTICIDES
  if (data.insecticideFirmDetails) {
      if (data.insecticideFirmDetails.firmName) return data.insecticideFirmDetails.firmName;
      if (data.insecticideFirmDetails.concernName) return data.insecticideFirmDetails.concernName;
  }
  
  // 2. COMMERCIAL / PCO
  if (data.nonFumigationFirmDetails?.firmName) return data.nonFumigationFirmDetails.firmName;
  if (data.fumigationFirmDetails?.firmName) return data.fumigationFirmDetails.firmName;
  if (data.pesticidesFumigationFirmDetails?.firmName) return data.pesticidesFumigationFirmDetails.firmName;
  
  // 3. CO-MARKETING / MANUFACTURING
  if (data.mainManufactureUnitDetails?.firmName) return data.mainManufactureUnitDetails.firmName;

  // 4. FERTILIZERS SPECIFIC
  if (data.firmName && typeof data.firmName === 'string') return data.firmName;
  
  // Business Details (Fallback for A2/Retail)
  if (data.businessDetails?.nameOfConcern) return data.businessDetails.nameOfConcern;

  // 5. AMENDMENTS
  if (data.changeOfFirmName) {
      if (data.changeOfFirmName.firmName) return data.changeOfFirmName.firmName; 
      if (data.changeOfFirmName.oldFirmName) return data.changeOfFirmName.oldFirmName;
  }
  if (data.changeInNameOfManufacturingUnit) {
      if (data.changeInNameOfManufacturingUnit.proposedName) return data.changeInNameOfManufacturingUnit.proposedName;
      if (data.changeInNameOfManufacturingUnit.existingManufacturingUnit) return data.changeInNameOfManufacturingUnit.existingManufacturingUnit;
  }

  // 6. GENERIC FALLBACKS
  if (data.manufacturerName) return data.manufacturerName;
  // if (data.companyName) return data.companyName;
  // if (data.name) return data.name;

  return 'N/A';
};

const getFirmNameFromApplication = (formData: any): string => extractFirmName(formData);
const getFirmNameFromLicense = (licenseData: any): string => extractFirmName(licenseData);


/* -------------------------------------------------------------------------- */
/*                                   API                                      */
/* -------------------------------------------------------------------------- */

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const startedAt = Date.now();

  console.info(`[${requestId}] Application status request received`);

  try {
    const body = await req.json().catch(() => null);

    if (!body?.aadhaarNumber) {
      console.warn(`[${requestId}] Missing aadhaarNumber in request`);
      return NextResponse.json(
        { success: false, message: 'aadhaarNumber is required' },
        { status: 400 }
      );
    }

    const { aadhaarNumber } = body;

    if (!/^\d{12}$/.test(aadhaarNumber)) {
      console.warn(
        `[${requestId}] Invalid Aadhaar format: ${maskAadhaar(aadhaarNumber)}`
      );
      return NextResponse.json(
        { success: false, message: 'Invalid Aadhaar number' },
        { status: 400 }
      );
    }

    const result: AadhaarQueryResult = await setSystemRole(
      async (tx: Prisma.TransactionClient) => {
        /* ------------------------ FIND MATCHED APPLICANT ----------------------- */

        console.info(`[${requestId}] Searching applicant for Aadhaar`);

        const applicants = (await tx.$queryRawUnsafe(
          `
          SELECT id, aadhar_number
          FROM applicant
          WHERE is_deleted = false
            AND aadhar_number IS NOT NULL
        `
        )) as { id: string; aadhar_number: string }[];

        let applicantId: string | null = null;

        for (const applicant of applicants) {
          try {
            if (decryptAadhaar(applicant.aadhar_number) === aadhaarNumber) {
              applicantId = applicant.id;
              break;
            }
          } catch {
            // Ignore decrypt failures safely
          }
        }

        if (!applicantId) {
          console.info(`[${requestId}] Aadhaar not found in applicant table`);
          return { aadhaarFound: false, data: [] };
        }

        console.info(
          `[${requestId}] Aadhaar matched with applicantId=${applicantId}`
        );

        /* ----------------------------- APPLICATIONS ----------------------------- */

        console.info(`[${requestId}] Fetching applications`);

        const applications =
          (await tx.$queryRawUnsafe(
            `
          SELECT DISTINCT ON (a.id)
  a.id               AS application_id,
  a."referenceNo"    AS reference_number,
  l.license_number   AS license_number,   -- ✅ NOW POPULATED
  af.name            AS form_name,
  af.type            AS application_type,
  a.status           AS status,
  d.designation      AS designation,
  a.form_data        AS form_data
FROM application a
JOIN application_form af
  ON af.id = a.application_form_id
LEFT JOIN application_status ast
  ON ast.application_id = a.id
 AND ast.is_deleted = false
LEFT JOIN designation d
  ON d.id = ast.designation_id
LEFT JOIN license l                       -- ✅ ADD THIS
  ON l.id = a.existing_license_id
 AND l.is_deleted = false
WHERE a.applicant_id = $1::uuid
  AND a.is_deleted = false
ORDER BY a.id, ast.sequence_number DESC, ast.created_timestamp DESC;

        `,
            applicantId
          )) as ApplicationStatusResult[];

        /* --------------------------- LEGACY LICENSES ----------------------------- */

        console.info(`[${requestId}] Fetching legacy licenses`);

        const legacyLicenses =
          (await tx.$queryRawUnsafe(
            `
          SELECT
            NULL              AS application_id,
            NULL                AS reference_number,
            l.license_number  AS license_number,
            'Legacy License'  AS form_name,
            'LEGACY'          AS application_type,
            l.status          AS status,
            NULL              AS designation,
            l.license_data    AS form_data
          FROM license l
          WHERE l.applicant_id = $1::uuid
            AND l.is_deleted = false
            AND  NOT EXISTS (
              SELECT 1
              FROM application a
              WHERE a.existing_license_id = l.id
                AND a.is_deleted = false
            )
        `,
            applicantId
          )) as ApplicationStatusResult[];

        return {
          aadhaarFound: true,
          data: [...applications, ...legacyLicenses],
        };
      }
    );

    if (!result.aadhaarFound) {
      return NextResponse.json({
        success: false,
        message: 'Aadhaar number not found',
      });
    }

    const responseData = result.data.map((row) => {
      const firmName =
        row.application_type === 'LEGACY'
          ? getFirmNameFromLicense(row.form_data)
          : getFirmNameFromApplication(row.form_data);

      return {
        applicationId: row.application_id,
        referenceNumber: row.reference_number,
        licenseNumber: row.license_number,
        firmName,
        applicationType: row.application_type,
        designation: row.designation,
        status: row.status,
      };
    });

    console.info(
      `[${requestId}] Successfully processed ${responseData.length} records in ${Date.now() - startedAt
      }ms`
    );

    return NextResponse.json({
      success: true,
      // count: responseData.length,
      data: responseData,
    });
  } catch (error) {
    console.error(
      `[${requestId}] Unhandled error in Application Status API`,
      error
    );

    return NextResponse.json(
      { success: false, message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
