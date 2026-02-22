import { NextRequest, NextResponse } from 'next/server';

// POST method for saving insight test results
export async function POST(req: NextRequest) {
  const apiKey = req.headers.get('x-api-key');
  const expectedApiKey = process.env.INSIGHT_API_KEY;

  if (!apiKey || apiKey !== expectedApiKey) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  console.log("Insight Result: "+JSON.stringify(body));
  return NextResponse.json({ status: 200 });
  
}
