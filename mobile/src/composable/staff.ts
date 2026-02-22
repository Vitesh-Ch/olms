import { checkStaffAndSendOtp, verifyStaffForLogin, StaffLoginResponse } from '../api/staff/staffAuth';
import { getStaffInspections, StaffInspectionsResponse } from '../api/staff/staffInspections';

export interface StaffLoginRequest {
  mobileNumber: string;
}

export type { StaffLoginResponse, StaffInspectionsResponse };

export const useStaff = () => {
  return {
    checkStaffAndSendOtp,
    verifyStaffForLogin,
    getStaffInspections,
  };
};