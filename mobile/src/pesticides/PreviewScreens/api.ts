import { FertilizerLicenseType } from '../../../shared/utilities/enum/fertilizerLicense';
import { Type } from '../../../shared/utilities/enum/type';
import axiosInstance from '../../shared/utilities/axios-interceptor';
import { BASE_URL } from '@env';

const API_URL = `${BASE_URL}/pdf-forms`;

// export const fetchDataById = async <T>(
//   path: string,
//   id: string,
//   licenseType?: FertilizerLicenseType,
//   type?: Type,
// ): Promise<T> => {
//   try {
//     const query = new URLSearchParams();
//     if (licenseType) query.append('licenseType', licenseType);
//     if (type) query.append('type', type);
//     const response = await axiosInstance.get<T>(`${API_URL}${path}/${id}?licenseType=A2&type=NEW`);
//     return response.data;
//   } catch (error) {
//     console.error(`Error fetching from ${path}:`, error);
//     throw error;
//   }
// };
export const fetchDataById = async <T>(
  path: string,
  id: string,
  type?: Type,
  licenseType?: FertilizerLicenseType,
): Promise<T> => {
  try {
    const query = new URLSearchParams();
    if (licenseType) query.append("licenseType", licenseType);
    if (type) query.append("type", type);

    const url = `${API_URL}${path}/${id}${query.toString() ? `?${query.toString()}` : ""}`;
    const response = await axiosInstance.get<T>(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching from ${path}:`, error);
    throw error;
  }
};
export const ENDPOINTS = {
  //Seeds
  SEEDS_DISTRICT_FORM: '/seed/form-A/district',
  SEEDS_DISTRICT_SNAPSHOT: '/seed/form-A/district/snapshot',
  SEEDS_STATE_NOTIFIED_FORM: '/seed/form-A/state/notified',
  SEEDS_STATE_NOTIFIED_SNAPSHOT: '/seed/form-A/state/notified/snapshot',
  SEEDS_STATE_NON_NOTIFIED_FORM: '/seed/form-A/state/nonNotified',
  SEEDS_STATE_NON_NOTIFIED_SNAPSHOT: '/seed/form-A/state/nonNotified/snapshot',
  SEEDS_STATE_BOTH_FORM: '/seed/form-A/state/both',
  SEEDS_STATE_BOTH_SNAPSHOT: '/seed/form-A/state/both/snapshot',
  //SeedsApplicationComplete
  SEEDS_DISTRICT_FORM_C: '/seed/form-B/district',
  SEEDS_DISTRICT_SNAPSHOT_C: '/seed/form-B/district/snapshot',
  SEEDS_STATE_NOTIFIED_FORM_C: '/seed/form-B/state/notified',
  SEEDS_STATE_NOTIFIED_SNAPSHOT_C: '/seed/form-B/state/notified/snapshot',
  SEEDS_STATE_NON_NOTIFIED_FORM_C: '/seed/form-B/state/nonNotified',
  SEEDS_STATE_NON_NOTIFIED_SNAPSHOT_C: '/seed/form-B/state/nonNotified/snapshot',
  SEEDS_STATE_BOTH_FORM_C: '/seed/form-B/state/both',
  SEEDS_STATE_BOTH_SNAPSHOT_C: '/seed/form-B/state/both/snapshot',

  //Pesticides
  PESTICIDES_MANUFACTURING_FORMULATIONS_FORM: '/pesticides/form-II/manufacturing/formulations',
  PESTICIDES_MANUFACTURING_FORMULATIONS_SNAPSHOT:
    '/pesticides/form-II/manufacturing/formulations/snapshot',
  PESTICIDES_MANUFACTURING_TECHNICAL_FORM: '/pesticides/form-II/manufacturing/technicals',
  PESTICIDES_MANUFACTURING_TECHNICAL_SNAPSHOT:
    '/pesticides/form-II/manufacturing/technicals/snapshot',
  PESTICIDES_MANUFACTURING_BOTH_FORM: '/pesticides/form-II/manufacturing/both',
  PESTICIDES_MANUFACTURING_BOTH_SNAPSHOT: '/pesticides/form-II/manufacturing/both/snapshot',
  PESTICIDES_MANUFACTURING_LEAVE_LICENCE_FORM: '/pesticides/leave-license',
  PESTICIDES_MANUFACTURING_LEAVE_LICENCE_SNAPSHOT: '/pesticides/leave-license/snapshot',
  PESTICIDES_MANUFACTURING_NOC_FORM: '/pesticides/noc-form-B',
  PESTICIDES_MANUFACTURING_NOC_SNAPSHOT: '/pesticides/noc-form-B/snapshot',
  PESTICIDES_PCO_FORM: '/pesticides/commercial-PCO',
  PESTICIDES_PCO_SNAPSHOT: '/pesticides/pco/snapshot',
  PESTICIDES_BIO_PESTICIDES_FORM: '/pesticides/bioPesticides/generateFinalBioPesticidesPreview',
  PESTICIDES_BIO_PESTICIDES_SNAPSHOT: '/pesticides/form-II/manufacturing/formulations/snapshot',
  PESTICIDES_HOUSEHOLD_SNAPSHOT: '/pesticides/household/snapshot',
  PESTICIDES_HOUSEHOLD_FORM: '/pesticides/household',

  //Marketing
  PESTICIDES_MARKETING_CO_MARKETING_FORM: '/pesticides/marketing/co-marketing',
  PESTICIDES_MARKETING_CO_MARKETING_SNAPSHOT: '/pesticides/marketing/co-marketing/snapshot',
  PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_FORM: '/pesticides/marketing/own-products-in-ap',
  PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_SNAPSHOT:
    '/pesticides/marketing/own-products-in-ap/snapshot',
  PESTICIDES_MARKETING_OWN_PRODUCT_OTHER_AP_FORM: '/pesticides/marketing/other-than-ap',
  PESTICIDES_MARKETING_OWN_PRODUCT_OTHER_AP_SNAPSHOT:
    '/pesticides/marketing/other-than-ap/snapshot',
  PESTICIDES_MARKETING_MARKETED_BY_OTHERS_FORM: '/pesticides/marketing/marketing-by-others',
  PESTICIDES_MARKETING_MARKETED_BY_OTHERS_SNAPSHOT:
    '/pesticides/marketing/marketing-by-others/snapshot',
  PESTICIDES_DISTRICT_INSECTICIDE_FORM: '/pesticides/retail/',
  PESTICIDES_DISTRICT_INSECTICIDE_SNAPSHOT: '/pesticides/retail/snapshot',


  FERTILIZERS_WHOLESALE_FORM: '/fertilizers/a-2-license',
  FERTILIZERS_WHOLESALE_SNAPSHOT: '/fertilizers/a-2-license/snapshot',
  FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM: '/fertilizers/a2-license',
  FERTILIZERS_F_LICENSE_FORM: '/fertilizers/f-License',
  FERTILIZERS_LICENSE_FORM:'/fertilizers/license',
};
