import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';

// Helper to extract firm name from JSON license_data
function getFirmNameFromData(data: any): string {
  return (
    data?.firmDetails?.firmName ||
    data?.insecticideFirmDetails?.firmName ||
    data?.nonFumigationFirmDetails?.firmName ||
    data?.fumigationFirmDetails?.firmName ||
    ''
  );
}

// Function to fetch firms by department and mandal code
async function fetchFirmsByDepartmentAndMandal(department: string, mandalCode: string) {
  // Fetch from license table
  const licenses = await prisma.license.findMany({
    where: {
      isDeleted: false,
    },
    include: {
      applicant: true,
    },
  });

  // Filter licenses by department and mandal code
  const filteredLicenses = licenses.filter(license => {
    const data = license.licenseData as any;
    const licenseDepartment = data?.department || 'UNKNOWN';
    const licenseMandalCode = data?.mandalCode || data?.jurisdiction?.mandalCode || 'UNKNOWN';
    
    return licenseDepartment === department && licenseMandalCode === mandalCode;
  });

  // Fetch from legacy_data table
  const legacyData = await prisma.legacyData.findMany({
    where: {
      isDeleted: false,
      department: department as any,
      mandalCode: mandalCode,
    },
    include: {
      applicant: true,
    },
  });

  // Combine and deduplicate firms
  const allFirms = new Map<string, { firmId: string; firmName: string }>();

  // Process license firms
  filteredLicenses.forEach(license => {
    if (license.applicant) {
      const firmId = license.applicant.id;
      const data = license.licenseData as any;
      const firmName = getFirmNameFromData(data) || 'Unknown';
      
      if (!allFirms.has(firmId)) {
        allFirms.set(firmId, { firmId, firmName });
      }
    }
  });

  // Process legacy firms
  legacyData.forEach(legacy => {
    if (legacy.applicant) {
      const firmId = legacy.applicant.id;
      const data = legacy.licenseData as any;
      const firmName = getFirmNameFromData(data) || 'Unknown';
      
      if (!allFirms.has(firmId)) {
        allFirms.set(firmId, { firmId, firmName });
      }
    }
  });

  return Array.from(allFirms.values());
}

// POST method for fetching firms by department and mandal code
export async function POST(req: NextRequest) {
  console.log('Fetching firms by department and mandal code');
  const apiKey = req.headers.get('x-api-key');
  const expectedApiKey = process.env.INSIGHT_API_KEY;

  if (!apiKey || apiKey !== expectedApiKey) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { department, mandalCode } = body;
  
  if (!department) {
    return NextResponse.json({ error: 'Missing department in request body' }, { status: 400 });
  }

  if (!mandalCode) {
    return NextResponse.json({ error: 'Missing mandalCode in request body' }, { status: 400 });
  }

  // Validate department
  const validDepartments = ['SEEDS', 'PESTICIDES', 'FERTILIZERS'];
  if (!validDepartments.includes(department)) {
    return NextResponse.json({ 
      error: 'Invalid department. Must be one of: SEEDS, PESTICIDES, FERTILIZERS' 
    }, { status: 400 });
  }

  try {
    const firms = await fetchFirmsByDepartmentAndMandal(department, mandalCode);

    if (firms.length === 0) {
      return NextResponse.json({ 
        error: `No firms found for department ${department} in mandal ${mandalCode}` 
      }, { status: 404 });
    }

    return NextResponse.json(firms);
  } catch (error) {
    console.error('Error in Insight firms API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
