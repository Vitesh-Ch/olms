import { NextResponse } from 'next/server';
import DistrictsSub from '@/sharedlocations/districts-SubDivisions.json';

export async function GET() {
    try {
        const districts = DistrictsSub.districts.map((d: any) => ({
            code: d.code,
            name: d.name,
        }));

        return NextResponse.json({ districts }, { status: 200 });
    } catch (error) {
        console.error("Error fetching districts:", error);
        return NextResponse.json({ error: "Failed to fetch districts" }, { status: 500 });
    }
}
