import DistrictsSub from "../../../shared/locations/districts-SubDivisions.json";
import Districts from '../../../shared/locations/districts.json';

interface District {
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
  interface SubDivisions {
    code: string;
    name: string;
    mandals: Mandal[];
  }
  interface DistrictSub {
    code: string;
    name: string;
    subdivisions: SubDivisions[];
  }
  export function getDistrictName(code: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === code);
    return district ? district.name : null;
  }
  export function getMandalName(districtCode: string, mandalCode: string): string | null {
    const district = Districts.districts.find((d: District) => d.code === districtCode);
    const mandal = district?.mandals.find((m: Mandal) => m.code === mandalCode);
    return mandal ? mandal.name : null;
  }
  
  export function getVillageName(districtCode: string, mandalCode: string, villageCode: string): string | null {
    const district = Districts.districts.find((d: District) => d.code === districtCode);
    const mandal = district?.mandals.find((m: Mandal) => m.code === mandalCode);
    const village = mandal?.villages.find((v: Village) => v.code === villageCode);
    return village ? village.name : null;
  }

  export function getSubDivisionName(districtCode: string, subDivisionCode?: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    const subDivision = district?.subdivisions.find((s: SubDivisions) => s.code === subDivisionCode);
    return subDivision ? subDivision.name : null;
  }