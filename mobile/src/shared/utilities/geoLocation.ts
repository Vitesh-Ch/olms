import { Address } from '../../../shared/interfaces/address/address.interface';
import locations from '../../../shared/locations/districts.json';

export const fetchAddress = async (latitude: number, longitude: number): Promise<Address> => {
  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=AIzaSyB_xRtYbz-IAHEuZ0xySxz9fPAKlPFNoOI`,
    );
    const data = await response.json();

    if (data.status === 'OK') {
      const addressComponents = data.results[0]?.address_components;

      let pincode = '';
      let district = '';
      let state = '';
      let area = '';
      let location = '';
      let doorNo = '';
      addressComponents.forEach((component: { types: string | string[]; long_name: string }) => {
        if (component.types.includes('subpremise')) {
          doorNo = component.long_name;
        }

        if (component.types.includes('postal_code')) {
          pincode = component.long_name;
        }
        if (
          component.types.includes('administrative_area_level_2') ||
          component.types.includes('administrative_area_level_3')
        ) {
          district = component.long_name;
        }

        if (component.types.includes('administrative_area_level_1')) {
          state = component.long_name;
        }
        if (component.types.includes('sublocality_level_2')) {
          area = component.long_name;
        }
        if (component.types.includes('route')) {
          location = component.long_name;
        }
      });

      const getDistrictCode = (districtName: string): string | null => {
        if (!districtName) return null; // Prevent searching for an empty district
        const matchedDistrict = locations.districts.find(
          (d) => d.name.toLowerCase() === districtName.toLowerCase(),
        );
        return matchedDistrict ? matchedDistrict.code : null;
      };

      const getMandalCode = (mandalName: string): string | null => {
        if (!mandalName) return null;

        for (const district of locations.districts) {
          const matchedMandal = district.mandals.find(
            (m) => m.name.toLowerCase() === mandalName.toLowerCase(),
          );
          if (matchedMandal) {
            return matchedMandal.code;
          }
        }

        return '';
      };

      const getVillageCode = (villageName: string): string | null => {
        if (!villageName) return null;

        for (const district of locations.districts) {
          for (const mandal of district.mandals) {
            const matchedVillage = mandal.villages.find(
              (v) => v.name.toLowerCase() === villageName.toLowerCase(),
            );
            if (matchedVillage) {
              return matchedVillage.code;
            }
          }
        }

        return null;
      };

      const districtCode = getDistrictCode(district);
      const mandalCode = getMandalCode(area);
      const villageCode = getVillageCode(area);

      // Construct Address Object
      const addressObject: Address = {
        doorNo: doorNo || '',
        location: location || '',
        vtc: villageCode || '',
        mmc: mandalCode || '',
        district: districtCode || '',
        state: state || '',
        pinCode: pincode || '',
      };

      return addressObject;
    } else {
      return {
        doorNo: '',
        location: '',
        vtc: '',
        mmc: '',
        district: '',
        state: '',
        pinCode: '',
      };
    }
  } catch (error) {
    console.error('Error:', error);
    return {
      doorNo: '',
      location: '',
      vtc: '',
      mmc: '',
      district: '',
      state: '',
      pinCode: '',
    };
  }
};
