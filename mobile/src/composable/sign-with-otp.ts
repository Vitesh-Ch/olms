import { BASE_URL } from '@env';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { LegacyFertilizerDetails } from '../../shared/interfaces/legacy/legacy.interface';
import { sendStaffOtp, verifyStaffOtp } from '../api/staff/staffInspections';

const API_URL = `${BASE_URL}/sign`;

export function useSignWithOtp() {
  return {
    verifyMobileNumber,
  };
}

const verifyMobileNumber = async (
  phoneNumber: string,
  applicationId: string,
  submittedOtp?: string,
  isAmendment?: boolean,
  isReports?: boolean,
  isResponsiblePerson?: boolean,
  isInspectionReport?: boolean, // Changed from isReports to isInspectionReport
  isFertilizersLegacy?: boolean,
  applicantId?: string,
  data?:LegacyFertilizerDetails ,
  responsiblePersonName?:string,
  isInspection?: boolean,
  isSeasonal?: boolean,
  seasonalInspectionId?: string
): Promise<boolean> => {
  // If it's an inspection report or seasonal inspection, use staff-specific API
  if (isInspectionReport || isSeasonal) {
    if (submittedOtp) {
      // Verify OTP
      return await verifyStaffOtp(phoneNumber, applicationId, submittedOtp, isSeasonal, seasonalInspectionId);
    } else {
      // Send OTP
      return await sendStaffOtp(phoneNumber, applicationId, isSeasonal, seasonalInspectionId);
    }
  }

  // Regular applicant verification flow
  const response = await axiosInstance.post<{success: boolean, message?: string}>(`${API_URL}`, {
    phoneNumber,
    applicationId,
    submittedOtp,
    isAmendment,
    isResponsiblePerson,
    selectedType: 'applicant', // Add missing selectedType parameter
    isReports: isReports, // Fix parameter mapping
    isInspectionReport, // Keep this for API compatibility
    isFertilizersLegacy,
    applicantId,
    data,
    responsiblePersonName,
    isInspection,
    isSeasonal, // Add isSeasonal flag
    seasonalInspectionId
  });
  
  // Handle API response properly - API returns {success: boolean, message?: string}
  if (response.data && typeof response.data === 'object' && 'success' in response.data) {
    return response.data.success;
  }
  
  // Fallback for boolean response (backward compatibility)
  return response.data as boolean;
};
