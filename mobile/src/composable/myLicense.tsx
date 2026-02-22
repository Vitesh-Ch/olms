import { BASE_URL } from '@env';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { Form } from '../../shared/interfaces/license/myLicense.interface';

const API_URL = `${BASE_URL}/application`;

/**
 * Calculate renewal availability based on validity date
 * - Renewal window: 2 months before expiry to 1 month after expiry (grace period)
 * - Returns true if current date is within the renewal window
 * - Returns false if no validity date or outside the window
 */
const calculateRenewal = (validity: Date): boolean => {
  if (!validity) return false;

  const today = new Date();
  
  // Start range = validity - 2 months
  const startDate = new Date(validity);
  startDate.setMonth(startDate.getMonth() - 2);
  
  // End range = validity + 1 month (grace period)
  const endDate = new Date(validity);
  endDate.setMonth(endDate.getMonth() + 1);
  //remove later
  return today >= startDate && today <= endDate;
  // return true;
};

export function useLicenses() {
  return {
    getLicenses,
    deleteLicense,
    getLicenseHistory,
    getLicenseHistoryPDF,
  };
}

const getLicenses = async (id: string): Promise<Form[]> => {
  const response = await axiosInstance.get<Form[]>(`${API_URL}/myLicense/${id}`);
  
  // Add isRenewalAvailable property to each license based on validity date
  const licensesWithRenewalInfo = response.data.map((license: Form) => ({
    ...license,
    isRenewalAvailable: license.validity ? calculateRenewal(license.validity) : false,
  }));
  
  return licensesWithRenewalInfo;
};

const deleteLicense = async (id: string) => {
  const response = await axiosInstance.delete(`${API_URL}/${id}`);
  return response.data;
};

const getLicenseHistory = async (id: string): Promise<Form[]> => {
  const response = await axiosInstance.get<Form[]>(`${API_URL}/myLicense/history/${id}`);
  return response.data;
};

const getLicenseHistoryPDF = async (license: Form): Promise<Uint8Array<ArrayBufferLike>> => {
  const params = new URLSearchParams();
  params.append('id', license.id);
  params.append('subCategory', license.subCategory || '');
  params.append('level', license.level);
  params.append('status', license.status);
  params.append('amendmentType', license.amendmentType || '');
  const response = await axiosInstance.get<Uint8Array<ArrayBufferLike>>(
    `${API_URL}/myLicense/downloadHistory/${license.id}`,
    { params },
  );
  return response.data;
};
