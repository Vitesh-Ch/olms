import { NextRequest, NextResponse } from 'next/server';
import { 
  fetchLicenseData, 
  fetchLicensesByApplicant, 
  processLicenseData 
} from '../../../../lib/utils/licenseUtils';

// First POST method: Get license data with product details
export async function POST(req: NextRequest) {
  const apiKey = req.headers.get('x-api-key');
  const expectedApiKey = process.env.INSIGHT_API_KEY;

  if (!apiKey || apiKey !== expectedApiKey) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { firmId, licenseId } = body;
  
  if (!firmId) {
    return NextResponse.json({ error: 'Missing firmId in request body' }, { status: 400 });
  }

  // Map firmId to applicantId for internal use
  const applicantId = firmId;

  try {
    if (licenseId) {
      // Fetch specific license by licenseId
      const { record, source } = await fetchLicenseData(licenseId);

      if (!record) {
        return NextResponse.json({ error: 'License not found' }, { status: 404 });
      }

             const licenseData = processLicenseData(record, source);
       return NextResponse.json([licenseData]);
     } else {
       // Fetch all active licenses for the applicant
       const allLicenses = await fetchLicensesByApplicant(applicantId);

       if (allLicenses.length === 0) {
         return NextResponse.json({ error: 'No licenses found for this applicant' }, { status: 404 });
       }

       const licensesData = allLicenses.map(record => 
         processLicenseData(record, record.source)
       );

       return NextResponse.json(licensesData);
    }
  } catch (error) {
    console.error('Error in Insight license API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

