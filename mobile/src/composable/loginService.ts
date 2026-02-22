import axiosInstance from '../shared/utilities/axios-interceptor';
import { BASE_URL } from '@env';
import { Applicant } from '../../shared/interfaces/applicant/Applicant.interface';
import { UserResponse } from '../shared/interfaces/user-response.interface';
import {
  checkStaffAndSendOtp,
  verifyStaffForLogin,
  StaffLoginResponse,
} from '../api/staff/staffAuth';

const API_URL = `${BASE_URL}/applicant`;

interface OtpResponse {
  message: string;
  success: boolean;
}

// Applicant Login Services
export const applicantLoginService = {
  /**
   * Send OTP to applicant mobile number
   */
  sendOtp: async (phoneNumber: string): Promise<OtpResponse> => {
    const response = await axiosInstance.post<OtpResponse>(`${API_URL}/login`, {
      phoneNumber,
    });
    return response.data;
  },

  /**
   * Verify applicant OTP and login
   */
  verifyOtp: async (phoneNumber: string, otp: string): Promise<UserResponse> => {
    const response = await axiosInstance.put<UserResponse>(`${API_URL}/login`, {
      phoneNumber,
      otp,
    });
    return response.data;
  },

  /**
   * Register new applicant
   */
  register: async (applicantData: Applicant): Promise<Applicant> => {
    const response = await axiosInstance.post<Applicant>(`${API_URL}/register`, applicantData);
    return response.data;
  },

  /**
   * Verify OTP during registration
   */
  verifyRegistrationOtp: async (
    phoneNumber: string,
    otp: string,
    applicantData: Applicant | null,
    txn?: string,
    aadharNumber?: string,
  ): Promise<UserResponse> => {
    const response = await axiosInstance.put<UserResponse>(`${BASE_URL}/mobileRegistration`, {
      applicantData,
      otp,
      txn,
      aadharNumber,
    });
    return response.data;
  },
};

// Staff Login Services
export const staffLoginService = {
  /**
   * Send OTP to staff mobile number
   */
  sendOtp: async (phoneNumber: string): Promise<StaffLoginResponse> => {
    return await checkStaffAndSendOtp(phoneNumber);
  },

  /**
   * Verify staff OTP and login
   */
  verifyOtp: async (phoneNumber: string, otp: string): Promise<UserResponse> => {
    // TODO: Implement staff OTP verification API call
    const response = await axiosInstance.put<UserResponse>(`${BASE_URL}/staff/login/verify`, {
      phoneNumber,
      otp,
    });
    return response.data;
  },

  /**
   * Login staff with username and password
   */
  loginWithCredentials: async (username: string, password: string): Promise<StaffLoginResponse> => {
    return await verifyStaffForLogin(username, password);
  },
};

// Unified Login Service
export const loginService = {
  applicant: applicantLoginService,
  staff: staffLoginService,
};
