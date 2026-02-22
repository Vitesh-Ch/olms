import axiosInstance from '../../shared/utilities/axios-interceptor';
import { ApplicationStatus } from '../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { BASE_URL } from '@env';
import { Application } from '../../../shared/interfaces/application/Application.interface';

export interface StaffInspectionsResponse {
  success: boolean;
  data: ApplicationStatus[];
  error?: string;
}

export interface LicenseDataResponse {
  success: boolean;
  data: {
    id: string;
    number: string;
    validity?: string;
    department?: string;
    level?: string;
    category?: string;
    subCategory?: string;
    companyName?: string;
  };
  error?: string;
}

/**
 * Fetch inspections for a specific staff member
 * @param staffId - Staff ID to fetch inspections for
 * @returns Promise<StaffInspectionsResponse>
 */
export const getStaffInspections = async (staffId: string): Promise<StaffInspectionsResponse> => {
  try {
    const response = await axiosInstance.get(`${BASE_URL}/staff/inspections?staffId=${staffId}`);
    return response.data;
  } catch (error) {
    console.error('Error in getStaffInspections:', error);
    throw error;
  }
};

/**
 * Fetch application status by ID
 * @param id - Application status ID
 * @returns Promise<ApplicationStatus>
 */
export const findApplicationStatusById = async (id: string): Promise<ApplicationStatus> => {
  try {
    const response = await axiosInstance.get(`${BASE_URL}/application-status/${id}`);

    // The web API returns { success: true, data: result }
    // We need to extract the data property
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    } else {
      return response.data;
    }
  } catch (error) {
    console.error('Error in findApplicationStatusById:', error);
    throw error;
  }
};

/**
 * Update application status by ID
 * @param id - Application status ID
 * @param applicationStatus - Updated application status data
 * @returns Promise<ApplicationStatus>
 */
export const updateApplicationStatusById = async (
  id: string,
  applicationStatus: ApplicationStatus,
): Promise<ApplicationStatus> => {
  try {
    // The web API expects { applicationStatus: data, isChildInspection?: boolean }
    const requestBody = {
      applicationStatus,
    };

    const response = await axiosInstance.put(`${BASE_URL}/application-status/${id}`, requestBody);

    // The web API returns { success: true, data: result }
    // We need to extract the data property
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    } else {
      return response.data;
    }
  } catch (error) {
    console.error('Error in updateApplicationStatusById:', error);
    throw error;
  }
};

/**
 * Send OTP for staff inspection report verification
 * @param phoneNumber - Staff mobile number
 * @param applicationStatusId - Application status ID
 * @param isSeasonal - Whether this is for seasonal inspection
 * @param seasonalInspectionId - Whether this is for seasonal inspection
 * @returns Promise<boolean>
 */
export const sendStaffOtp = async (
  phoneNumber: string,
  applicationStatusId: string,
  isSeasonal?: boolean,
  seasonalInspectionId?: string,
): Promise<boolean> => {
  try {
    const response = await axiosInstance.post<any, { success?: boolean; data?: boolean } | boolean>(
      `${BASE_URL}/sign`,
      {
        phoneNumber,
        applicationStatusId,
        isInspectionReport: true, // This indicates it's for inspection report verification
        ...(isSeasonal && { isSeasonal: true }),
        seasonalInspectionId,
      },
    );

    // Extract data from axios response
    const responseData = response.data;

    // Handle different response formats
    if (typeof responseData === 'boolean') {
      return responseData;
    }
    if (responseData && typeof responseData === 'object' && 'success' in responseData) {
      return responseData.success ?? false;
    }
    if (responseData && typeof responseData === 'object' && 'data' in responseData) {
      return responseData.data === true;
    }

    // Default to false if response format is unexpected
    console.warn('Unexpected response format in sendStaffOtp:', responseData);
    return false;
  } catch (error) {
    console.error('Error in sendStaffOtp:', error);
    throw error;
  }
};

/**
 * Verify OTP for staff inspection report
 * @param phoneNumber - Staff mobile number
 * @param applicationStatusId - Application status ID
 * @param otp - OTP code
 * @param isSeasonal - Whether this is for seasonal inspection
 * @param seasonalInspectionId - Whether this is for seasonal inspection
 * @returns Promise<boolean>
 */
export const verifyStaffOtp = async (
  phoneNumber: string,
  applicationStatusId: string,
  otp: string,
  isSeasonal?: boolean,
  seasonalInspectionId?: string,
): Promise<boolean> => {
  try {
    const response = await axiosInstance.post<any, { success?: boolean; data?: boolean } | boolean>(
      `${BASE_URL}/sign`,
      {
        phoneNumber,
        applicationStatusId,
        submittedOtp: otp,
        isInspectionReport: true, // This indicates it's for inspection report verification
        ...(isSeasonal && { isSeasonal: true }),
        seasonalInspectionId,
      },
    );

    // Extract data from axios response
    const responseData = response.data;

    // Handle different response formats
    if (typeof responseData === 'boolean') {
      return responseData;
    }
    if (responseData && typeof responseData === 'object' && 'success' in responseData) {
      return responseData.success ?? false;
    }
    if (responseData && typeof responseData === 'object' && 'data' in responseData) {
      return responseData.data === true;
    }

    // Default to false if response format is unexpected
    console.warn('Unexpected response format in verifyStaffOtp:', responseData);
    return false;
  } catch (error) {
    console.error('Error in verifyStaffOtp:', error);
    throw error;
  }
};

/**
 * Fetch license data by ID (similar to web's findLicenseFormById)
 * @param licenseId - License ID to fetch data for
 * @returns Promise<{ number: string; validity: string | undefined }>
 */
export const findLicenseFormById = async (
  licenseId: string,
): Promise<{ number: string; validity: string | undefined }> => {
  try {
    const response = await axiosInstance.get<LicenseDataResponse>(
      `${BASE_URL}/staff/license/${licenseId}`,
    );

    // Extract the license data from the response
    if (response.data && response.data.success && response.data.data) {
      const licenseData = response.data.data;

      return {
        number: licenseData.number || '',
        validity: licenseData.validity || undefined,
      };
    } else {
      const licenseData = response.data;

      return {
        number: licenseData?.data?.number || '',
        validity: licenseData?.data?.validity || undefined,
      };
    }
  } catch (error) {
    console.error('Error in findLicenseFormById:', error);
    throw error;
  }
};

// New API functions for fertilizer inspection reports
export const submitFertilizerInspectionReport = async (
  applicationData: ApplicationStatus,
): Promise<{ isSigned: boolean }> => {
  try {
    const response = await axiosInstance.post(
      `${BASE_URL}/fertilizer-inspection-reports`,
      applicationData,
    );
    return response.data.data;
  } catch (error) {
    console.error('Error in submitFertilizerInspectionReport:', error);
    throw error;
  }
};

export const submitEquipmentReport = async (
  applicationData: ApplicationStatus,
  category: string,
): Promise<{ isSigned: boolean }> => {
  try {
    // Send category in request body to match web backend expectation
    const requestBody = {
      applicationStatus: applicationData,
      type: category,
    };
    const response = await axiosInstance.post(`${BASE_URL}/equipment-reports`, requestBody);
    return response.data;
  } catch (error) {
    console.error('Error in submitEquipmentReport:', error);
    throw error;
  }
};

// Wholesale inspection report submission (steps 1 & 2)
export const submitWholesaleInspectionReport = async (
  applicationData: ApplicationStatus,
): Promise<{ isSigned: boolean }> => {
  try {
    const response = await axiosInstance.post(
      `${BASE_URL}/fertilizer-wholesale-inspection-reports`,
      applicationData,
    );
    return response.data.data;
  } catch (error) {
    console.error('Error in submitWholesaleInspectionReport:', error);
    throw error;
  }
};

export const submitGodownReport = async (
  applicationId: string,
  godownData: any[],
): Promise<{ isSigned: boolean }> => {
  try {
    const response = await axiosInstance.post(`${BASE_URL}/godown-reports`, {
      id: applicationId,
      godowns: godownData,
    });
    return response.data.data;
  } catch (error) {
    console.error('Error in submitGodownReport:', error);
    throw error;
  }
};

export const generateFertilizerPDF = async (applicationId: string): Promise<{ pdfUrl: string }> => {
  try {
    const response = await axiosInstance.get(
      `${BASE_URL}/pdf-forms/fertilizers/reports/${applicationId}`,
    );
    return response.data.data;
  } catch (error) {
    console.error('Error in generateFertilizerPDF:', error);
    throw error;
  }
};

// EXACT WEB LOGIC: Retail inspection report submission
export const submitRetailInspectionReport = async (
  applicationData: ApplicationStatus,
): Promise<{ isSigned: boolean }> => {
  try {
    const params = new URLSearchParams();
    params.append('id', applicationData.id as string);
    const response = await axiosInstance.put(`${BASE_URL}/fertilizer-retail-inspection-reports`, {
      params,
    });
    return response.data.data;
  } catch (error) {
    console.error('Error in submitRetailInspectionReport:', error);
    throw error;
  }
};

export const deleteDocument = async (
  url: string,
  applicationId: string,
  applicationData?: ApplicationStatus,
) => {
  const params = new URLSearchParams();
  params.append('id', url);

  const requestBody = {
    applicationId,
    applicationData,
    // isStaff: false
  };

  const response = await axiosInstance.delete(`${BASE_URL}/documents/${url}`, {
    data: requestBody,
    params,
  });

  return response.data;
};
