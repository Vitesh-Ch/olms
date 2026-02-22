import DistrictsSub from '../../../shared/locations/districts-SubDivisions.json';

interface DistrictSub {
    code: string;
    name: string;
    subdivisions: SubDivisions[];
}

interface SubDivisions {
    code: string;
    name: string;
    mandals: Mandal[];
}
interface Mandal {
    code: string;
    name: string;
    villages: Village[];
}

interface Village {
    code: string;
    name: string;
}

export function fetchDistrictName(code?: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === code);
    return district ? district.name : null;
}
// Function to fetch sub divisions name by code
export function fetchSubDivisionName(districtCode: string, subDivisionCode?: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    const subDivision = district?.subdivisions.find((s: SubDivisions) => s.code === subDivisionCode);
    return subDivision ? subDivision.name : null;
}

export function fetchSubdivisionCode(districtCode: string, mandalCode: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    if (!district) {
        return null;
    }
    const subdivision = district.subdivisions.find((s: SubDivisions) => s.mandals.some((m: Mandal) => m.code === mandalCode));
    return subdivision ? subdivision.code : null;
}

export function fetchMandalName(districtCode: string, mandalCode: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    const subdivisionCode = fetchSubdivisionCode(districtCode, mandalCode);
    const subdivision = district?.subdivisions.find((s: SubDivisions) => s.code === subdivisionCode);
    const mandal = subdivision?.mandals.find((m: Mandal) => m.code === mandalCode);
    return mandal ? mandal.name : null;
}

export function fetchVillageName(districtCode: string, mandalCode: string, villageCode: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    const subdivisioncode = fetchSubdivisionCode(districtCode, mandalCode);
    const subdivision = district?.subdivisions.find((s: SubDivisions) => s.code === subdivisioncode);
    const mandal = subdivision?.mandals.find((m: Mandal) => m.code === mandalCode);
    const village = mandal?.villages.find((v: Village) => v.code === villageCode);
    return village ? village.name : null;
}
