import { NextRequest, NextResponse } from 'next/server';
import { 
  fetchLicensesByApplicant, 
  processLicenseData, 
  validateCategory, 
  getValidCategories 
} from '../../../../../lib/utils/licenseUtils';

// POST method for category-based license filtering
export async function POST(req: NextRequest) {
  const apiKey = req.headers.get('x-api-key');
  const expectedApiKey = process.env.INSIGHT_API_KEY;

  if (!apiKey || apiKey !== expectedApiKey) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { firmId, category } = body;
  
  if (!firmId) {
    return NextResponse.json({ error: 'Missing firmId in request body' }, { status: 400 });
  }

  if (!category) {
    return NextResponse.json({ error: 'Missing category in request body' }, { status: 400 });
  }

  // Map firmId to applicantId for internal use
  const applicantId = firmId;

  // Validate category
  if (!validateCategory(category)) {
    return NextResponse.json({ 
      error: `Invalid category. Must be one of: ${getValidCategories().join(', ')}` 
    }, { status: 400 });
  }

  try {
    const allLicenses = await fetchLicensesByApplicant(applicantId, category);

    if (allLicenses.length === 0) {
      return NextResponse.json({ 
        error: `No ${category.toLowerCase()} licenses found for this applicant` 
      }, { status: 404 });
    }

    const licensesData = allLicenses.map(record => 
      processLicenseData(record, record.source)
    );

    return NextResponse.json(licensesData);
  } catch (error) {
    console.error('Error in Insight license category API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
