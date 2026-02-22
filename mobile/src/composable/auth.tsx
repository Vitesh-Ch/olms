import React, { createContext, useContext, useState } from 'react';
import { Applicant } from '../../shared/interfaces/applicant/Applicant.interface';
import { useKeychain } from '../shared/utilities/async-storage';
import { UserResponse } from '../shared/interfaces/user-response.interface';
import { jwtDecode } from 'jwt-decode';
import { BASE_URL } from '@env';
import axios from 'axios';
import { Staff } from '../../shared/interfaces/staff/staff.interface';
import { showErrorToast } from '../shared/utilities/toasts';
import { loginService } from './loginService';
import { StaffLoginResponse } from '../api/staff/staffAuth';

interface OtpResponse {
  message: string;
  success: boolean;
}

type Role = 'applicant' | 'staff';
type Method = 'otp' | 'credentials';

interface AuthContextType {
  // State
  user: Applicant | null;
  staff: Staff | null;
  mobileNumber: string | null;
  staffId: string | null;
  isAuthenticated: boolean;
  role: Role;
  method: Method;

  // Actions
  setRole: (role: Role) => void;
  setMethod: (method: Method) => void;
  setStaffId: (staffId: string) => void;
  logout: () => Promise<void>;
  clearStoredData: () => Promise<void>;

  // Applicant Functions
  registerApplicant: (applicantData: Applicant) => Promise<Applicant>;
  loginApplicant: (phoneNumber: string) => Promise<OtpResponse>;
  verifyApplicantLoginWithOtp: (phoneNumber: string, otp: string) => Promise<UserResponse>;
  verifyApplicantWithOtp: (
    phoneNumber: string,
    otp: string,
    applicantData: Applicant | null,
    txn?: string,
    aadharNumber?: string,
  ) => Promise<UserResponse>;

  // Staff Functions
  loginStaffWithOtp: (phoneNumber: string) => Promise<StaffLoginResponse>;
  verifyStaffLoginWithOtp: (phoneNumber: string, otp: string) => Promise<UserResponse>;
  loginStaffWithCredentials: (username: string, password: string) => Promise<StaffLoginResponse>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const { getItem } = useKeychain();

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Applicant | null>(null);
  const [staff, setStaff] = useState<Staff | null>(null);
  const [mobileNumber, setMobileNumber] = useState<string | null>(null);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<Role>('applicant');
  const [method, setMethod] = useState<Method>('otp');
  const { setItem } = useKeychain();

  // Helper function to handle successful authentication
  const handleSuccessfulAuth = async (
    phoneNumber: string,
    response: UserResponse,
    userRole: Role,
  ) => {
    setMobileNumber(phoneNumber);
    setRole(userRole);
    setIsAuthenticated(true);
    await setItem('responseData', response);
  };

  // Applicant Functions
  const registerApplicant = async (applicantData: Applicant): Promise<Applicant> => {
    return await loginService.applicant.register(applicantData);
  };

  const loginApplicant = async (phoneNumber: string): Promise<OtpResponse> => {
    return await loginService.applicant.sendOtp(phoneNumber);
  };

  const verifyApplicantLoginWithOtp = async (
    phoneNumber: string,
    otp: string,
  ): Promise<UserResponse> => {
    const response = await loginService.applicant.verifyOtp(phoneNumber, otp);

    if (response.success && response?.accessToken) {
      await handleSuccessfulAuth(phoneNumber, response, 'applicant');
    } else {
      showErrorToast('Something went wrong!');
    }
    return response;
  };

  const verifyApplicantWithOtp = async (
    phoneNumber: string,
    otp: string,
    applicantData: Applicant | null,
    txn: string | undefined,
    aadharNumber: string | undefined,
  ): Promise<UserResponse> => {
    const response = await loginService.applicant.verifyRegistrationOtp(
      phoneNumber,
      otp,
      applicantData,
      txn,
      aadharNumber,
    );

    if (response.success) {
      await handleSuccessfulAuth(phoneNumber, response, 'applicant');
    }
    return response;
  };

  // Staff Functions
  const loginStaffWithOtp = async (phoneNumber: string): Promise<StaffLoginResponse> => {
    return await loginService.staff.sendOtp(phoneNumber);
  };

  const verifyStaffLoginWithOtp = async (
    phoneNumber: string,
    otp: string,
  ): Promise<UserResponse> => {
    const response = await loginService.staff.verifyOtp(phoneNumber, otp);

    if (response.success && response?.accessToken) {
      await handleSuccessfulAuth(phoneNumber, response, 'staff');
      // Note: OTP verification currently returns UserResponse without staff details
      // Staff data will need to be fetched separately or the API updated
    } else {
      showErrorToast('Something went wrong!');
    }
    return response;
  };

  const loginStaffWithCredentials = async (
    username: string,
    password: string,
  ): Promise<StaffLoginResponse> => {
    try {
      const response = await loginService.staff.loginWithCredentials(username, password);
      if (response.success) {
        // Handle successful staff login with credentials
        setRole('staff');
        setIsAuthenticated(true);
        setStaffId(response.tokens.userId);

        // Store the complete response data
        const userResponse: UserResponse = {
          success: response.success,
          accessToken: response.tokens.accessToken,
          refreshToken: response.tokens.refreshToken,
          userId: response.tokens.userId,
          role: response.role,
        };

        await setItem('responseData', userResponse);

        // Set staff data in context
        setStaff({
          id: response.tokens.userId,
          name: response.tokens.fullName, // Map fullName to name for Staff interface
          role: response.role,
          designation: response.tokens.designation,
          lastLoginTime: response.tokens.lastLoginTime,
          privileges: response.privileges,
        } as any);
      }

      return response;
    } catch (error) {
      console.error('Staff login failed:', error);
      // Clear any stored tokens on login failure
      await setItem('responseData', null);
      throw error;
    }
  };

  const logout = async () => {
    setUser(null);
    setStaff(null);
    setMobileNumber(null);
    setStaffId(null);
    setIsAuthenticated(false);
    setRole('applicant');
    setMethod('otp');

    // Clear stored tokens and data
    await setItem('responseData', null);
  };

  const clearStoredData = async () => {
    await setItem('responseData', null);
  };

  return (
    <AuthContext.Provider
      value={{
        // State
        user,
        staff,
        mobileNumber,
        staffId,
        isAuthenticated,
        role,
        method,

        // Actions
        setRole,
        setMethod,
        setStaffId,
        logout,
        clearStoredData,

        // Applicant Functions
        registerApplicant,
        loginApplicant,
        verifyApplicantLoginWithOtp,
        verifyApplicantWithOtp,

        // Staff Functions
        loginStaffWithOtp,
        verifyStaffLoginWithOtp,
        loginStaffWithCredentials,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Utility functions
export const getAuthHeaders = async () => {
  const userResponse = await getItem<UserResponse>('responseData');
  if (!userResponse?.accessToken) {
    throw new Error('Access token not found');
  }
  return { Authorization: `Bearer ${userResponse.accessToken}` };
};

export const refreshToken = async (refreshToken: string): Promise<string> => {
  const response = await axios.post<string>(
    `${BASE_URL}/token/refreshAccessToken`,
    {},
    {
      headers: {
        Authorization: `Bearer ${refreshToken}`,
      },
    },
  );
  return response.data;
};

export const isTokenExpired = (accessToken: string): boolean => {
  try {
    if (!accessToken || typeof accessToken !== 'string') {
      return true;
    }

    const decodedToken = jwtDecode<{ exp: number }>(accessToken);
    if (!decodedToken?.exp) return true;

    const currentTimeInSeconds = Math.floor(Date.now() / 1000);
    const expired = decodedToken.exp < currentTimeInSeconds;
    return expired;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true; // Consider invalid tokens as expired
  }
};
