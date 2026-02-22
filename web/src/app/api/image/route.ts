// app/api/image/route.ts
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get('name');
  // Validate input
  if (!name || name.includes('..') || name.includes('/')) {
    return NextResponse.json({ error: 'Invalid image name' }, { status: 400 });
  }

  try {
    const filePath = path.join(process.cwd(), 'public', 'assets', name);
    const buffer = await fs.readFile(filePath);
    const ext = path.extname(name).substring(1) || 'jpeg';
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': `image/${ext}`,
        'Content-Disposition': `inline; filename="${name}"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }
}
