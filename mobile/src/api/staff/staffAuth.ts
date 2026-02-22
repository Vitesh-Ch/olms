import { BASE_URL } from '@env';
import axiosInstance from '../../shared/utilities/axios-interceptor';
import axios from 'axios';

export interface StaffLoginRequest {
  mobileNumber: string;
  loginType: string;
}

export interface StaffLoginResponse {
  success: boolean;
  message: string;
  role: string;
  privileges: string[] | undefined;
  tokens: {
    accessToken: string;
    refreshToken: string;
    designation: string | undefined;
    lastLoginTime: Date | undefined;
    userId: string;
    fullName: string;
  };
}

/**
 * Sends OTP to staff mobile number for authentication
 * @param mobileNumber - Staff mobile number
 * @returns Promise<StaffLoginResponse>
 */
export const checkStaffAndSendOtp = async (mobileNumber: string): Promise<StaffLoginResponse> => {
  try {
    const response = await axiosInstance.post(`${BASE_URL}/staff/login`, {
      mobileNumber,
      loginType: 'OTP',
    });

    return response.data;
  } catch (error) {
    console.error('Error in checkStaffAndSendOtp:', error);
    // Re-throw the error to be handled by the calling component
    throw error;
  }
};

/**
 * Staff login with username and password
 * @param username - Staff username
 * @param password - Staff password
 * @returns Promise<StaffLoginResponse>
 */
export const verifyStaffForLogin = async (
  username: string,
  password: string,
): Promise<StaffLoginResponse> => {
  try {
    const response = await axiosInstance.post(`${BASE_URL}/staff/login`, {
      username,
      password,
      loginType: 'USERNAME_PASSWORD',
    });

    return response.data;
  } catch (error) {
    console.error('Error in verifyStaffForLogin:', error);
    if (axios.isAxiosError(error)) {
      console.error('Response status:', error.response?.status);
      console.error('Response data:', error.response?.data);
    }
    throw error;
  }
};
