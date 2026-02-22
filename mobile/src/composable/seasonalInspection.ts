import {
  SeasonalInspection,
  SeasonsInspectionReport,
} from '../../shared/interfaces/seasonal/seasonalInspection.interface';
import { Department } from '../../shared/utilities/enum/department';
import { Category } from '../../shared/utilities/enum/category';
import { Level } from '../../shared/utilities/enum/level';
import axios from 'axios';
import { getAuthHeaders } from './auth';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { BASE_URL } from '@env';
import { Document } from '../../shared/interfaces/document/document.interface';

const API_URL = `${BASE_URL}`;

export interface FetchCompletedInspectionsResponse {
  success: boolean;
  data?: SeasonsInspectionReport[];
  error?: {
    message: string;
    statusCode?: number;
    statusText?: string;
    responseData?: unknown;
  };
}

export interface PickRandomLicenseResponse {
  success: boolean;
  data?: {
    id?: string;
    licenseNumber?: string;
    firmName?: string;
    address?: {
      mmc?: string;
      vtc?: string;
      state?: string;
      doorNo?: string;
      pinCode?: string;
      district?: string;
      location?: string;
      coordinates?: string;
      isOutsideAp?: boolean;
      subDivision?: string;
      processingType?: string;
    };
    storageAddress?: {
      mmc?: string;
      vtc?: string;
      state?: string;
      doorNo?: string;
      pinCode?: string;
      district?: string;
      location?: string;
      coordinates?: string;
      isOutsideAp?: boolean;
      subDivision?: string;
      processingType?: string;
    };
    validity?: string;
    dateOfLicenseIssue?: string;
    status?: string;
    category?: Category;
    level?: Level;
    department?: Department;
    subCategory?: string;
    isDraft?: boolean;
    inspectionId?: string;
  };
  error?: {
    message: string;
    statusCode?: number;
    statusText?: string;
    responseData?: unknown;
  };
}

export interface SubmitSeasonalInspectionResponse {
  success: boolean;
  data?: unknown;
  error?: {
    message: string;
    statusCode?: number;
    statusText?: string;
    responseData?: unknown;
  };
}

const submitSeasonalInspection = async (
  inspectionId: string,
  inspectionData: SeasonalInspection,
): Promise<SubmitSeasonalInspectionResponse> => {
  try {
    // Get auth headers for the request
    const headers = await getAuthHeaders();

    console.log('Submit Seasonal Inspection API Call:', {
      url: `${API_URL}/seasonal/submit/${inspectionId}`,
      method: 'PUT',
      body: inspectionData,
    });

    // Use axios directly to catch the original error before interceptor transforms it
    const response = await axios.put<unknown>(
      `${API_URL}/seasonal/submit/${inspectionId}`,
      inspectionData,
      {
        headers,
      },
    );

    console.log('Submit Seasonal Inspection Response:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Error in submitSeasonalInspection:', error);

    let errorMessage = 'Failed to submit seasonal inspection';
    let statusCode: number | undefined;
    let statusText: string | undefined;
    let responseData: unknown;

    if (axios.isAxiosError(error)) {
      // Extract error details from axios error
      if (error.response) {
        // Server responded with error status
        statusCode = error.response.status;
        statusText = error.response.statusText;
        responseData = error.response.data;

        // Try to extract error message from response
        if (error.response.data) {
          if (typeof error.response.data === 'string') {
            errorMessage = error.response.data;
          } else if (error.response.data.error) {
            errorMessage = error.response.data.error;
          } else if (error.response.data.message) {
            errorMessage = error.response.data.message;
          } else {
            errorMessage = `Server error: ${statusCode} ${statusText}`;
          }
        } else {
          errorMessage = `Server error: ${statusCode} ${statusText}`;
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Network error: No response from server';
      } else {
        // Error setting up the request
        errorMessage = error.message || 'Request setup error';
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error('Submit Seasonal Inspection Error Details:', {
      message: errorMessage,
      statusCode,
      statusText,
      responseData,
      fullError: error,
    });

    return {
      success: false,
      error: {
        message: errorMessage,
        statusCode,
        statusText,
        responseData,
      },
    };
  }
};

export interface DeleteSeasonalInspectionResponse {
  success: boolean;
  data?: {
    message?: string;
  };
  error?: {
    message: string;
    statusCode?: number;
    statusText?: string;
    responseData?: unknown;
  };
}

const deleteSeasonalInspection = async (
  inspectionId: string,
): Promise<DeleteSeasonalInspectionResponse> => {
  try {
    // Get auth headers for the request
    const headers = await getAuthHeaders();

    console.log('Delete Seasonal Inspection API Call:', {
      url: `${API_URL}/seasonal/inspections/${inspectionId}`,
      method: 'DELETE',
    });

    // Use axios directly to catch the original error before interceptor transforms it
    const response = await axios.delete<{ message?: string }>(
      `${API_URL}/seasonal/inspections/${inspectionId}`,
      {
        headers,
      },
    );

    console.log('Delete Seasonal Inspection Response:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Error in deleteSeasonalInspection:', error);

    let errorMessage = 'Failed to delete seasonal inspection';
    let statusCode: number | undefined;
    let statusText: string | undefined;
    let responseData: unknown;

    if (axios.isAxiosError(error)) {
      // Extract error details from axios error
      if (error.response) {
        // Server responded with error status
        statusCode = error.response.status;
        statusText = error.response.statusText;
        responseData = error.response.data;

        // Try to extract error message from response
        if (error.response.data) {
          if (typeof error.response.data === 'string') {
            errorMessage = error.response.data;
          } else if (error.response.data.error) {
            errorMessage = error.response.data.error;
          } else if (error.response.data.message) {
            errorMessage = error.response.data.message;
          } else {
            errorMessage = `Server error: ${statusCode} ${statusText}`;
          }
        } else {
          errorMessage = `Server error: ${statusCode} ${statusText}`;
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Network error: No response from server';
      } else {
        // Error setting up the request
        errorMessage = error.message || 'Request setup error';
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error('Delete Seasonal Inspection Error Details:', {
      message: errorMessage,
      statusCode,
      statusText,
      responseData,
      fullError: error,
    });

    return {
      success: false,
      error: {
        message: errorMessage,
        statusCode,
        statusText,
        responseData,
      },
    };
  }
};

export function useSeasonalInspections() {
  return {
    fetchCompletedInspections,
    pickRandomLicenseToSeasonalInspection,
    getSeasonalInspectionData,
    submitSeasonalInspection,
    deleteSeasonalInspection,
    getSeasonalInspectionPdfById,
    fetchFertilizersSeasonalDocsWithInspectionData,
  };
}

const fetchCompletedInspections = async (
  department: Department,
  category?: Category,
  level?: Level,
): Promise<FetchCompletedInspectionsResponse> => {
  try {
    // Use plain object instead of URLSearchParams to avoid axios serialization issues
    const params: Record<string, string> = {
      department,
    };
    if (category) params.category = category;
    if (level) params.level = level;

    // Get auth headers for the request
    const headers = await getAuthHeaders();
    console.log('APIURLLLLLLL', `${API_URL}/seasonal/completed`);
    console.log('Request params:', params);
    // Use axios directly to catch the original error before interceptor transforms it
    const response = await axios.get<SeasonsInspectionReport[]>(`${API_URL}/seasonal/completed`, {
      params,
      headers,
    });

    console.log('response', response);

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Error in fetchCompletedInspections:', error);

    let errorMessage = 'Failed to fetch completed inspections';
    let statusCode: number | undefined;
    let statusText: string | undefined;
    let responseData: unknown;

    if (axios.isAxiosError(error)) {
      // Extract error details from axios error
      if (error.response) {
        // Server responded with error status
        statusCode = error.response.status;
        statusText = error.response.statusText;
        responseData = error.response.data;

        // Try to extract error message from response
        if (error.response.data) {
          if (typeof error.response.data === 'string') {
            errorMessage = error.response.data;
          } else if (error.response.data.error) {
            errorMessage = error.response.data.error;
          } else if (error.response.data.message) {
            errorMessage = error.response.data.message;
          } else {
            errorMessage = `Server error: ${statusCode} ${statusText}`;
          }
        } else {
          errorMessage = `Server error: ${statusCode} ${statusText}`;
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Network error: No response from server';
      } else {
        // Error setting up the request
        errorMessage = error.message || 'Request setup error';
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      success: false,
      error: {
        message: errorMessage,
        statusCode,
        statusText,
        responseData,
      },
    };
  }
};

const pickRandomLicenseToSeasonalInspection = async (
  department: Department,
  category: Category | undefined,
  level: Level | undefined,
  staffId: string,
): Promise<PickRandomLicenseResponse> => {
  try {
    // Get auth headers for the request
    const headers = await getAuthHeaders();

    // Prepare request body - staffId and department are required, level is required by API
    const requestBody: {
      staffId: string;
      department: Department;
      level?: Level;
      category?: Category;
    } = {
      staffId,
      department,
    };

    // Add level if provided (required for seeds, optional for fertilizers - but API requires it)
    if (level) {
      requestBody.level = level;
    }

    // Add category if provided
    if (category) {
      requestBody.category = category;
    }

    console.log('Pick Random License API Call:', {
      url: `${API_URL}/seasonal/random`,
      method: 'POST',
      body: requestBody,
    });

    // Use axios directly to catch the original error before interceptor transforms it
    // The API returns SeasonalInspectionDetails directly (not wrapped in license property)
    const response = await axios.post<{
      id?: string;
      licenseNumber?: string;
      firmName?: string;
      address?: {
        mmc?: string;
        vtc?: string;
        state?: string;
        doorNo?: string;
        pinCode?: string;
        district?: string;
        location?: string;
        coordinates?: string;
        isOutsideAp?: boolean;
        subDivision?: string;
        processingType?: string;
      };
      storageAddress?: {
        mmc?: string;
        vtc?: string;
        state?: string;
        doorNo?: string;
        pinCode?: string;
        district?: string;
        location?: string;
        coordinates?: string;
        isOutsideAp?: boolean;
        subDivision?: string;
        processingType?: string;
      };
      validity?: string;
      dateOfLicenseIssue?: string;
      status?: string;
      category?: Category;
      level?: Level;
      department?: Department;
      subCategory?: string;
      isDraft?: boolean;
      inspectionId?: string;
    }>(`${API_URL}/seasonal/random`, requestBody, {
      headers,
    });

    console.log('Pick Random License Response:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Error in pickRandomLicenseToSeasonalInspection:', error);

    let errorMessage = 'Failed to pick random license for seasonal inspection';
    let statusCode: number | undefined;
    let statusText: string | undefined;
    let responseData: unknown;

    if (axios.isAxiosError(error)) {
      // Extract error details from axios error
      if (error.response) {
        // Server responded with error status
        statusCode = error.response.status;
        statusText = error.response.statusText;
        responseData = error.response.data;

        // Try to extract error message from response
        if (error.response.data) {
          if (typeof error.response.data === 'string') {
            errorMessage = error.response.data;
          } else if (error.response.data.error) {
            errorMessage = error.response.data.error;
          } else if (error.response.data.message) {
            errorMessage = error.response.data.message;
          } else {
            errorMessage = `Server error: ${statusCode} ${statusText}`;
          }
        } else {
          errorMessage = `Server error: ${statusCode} ${statusText}`;
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Network error: No response from server';
      } else {
        // Error setting up the request
        errorMessage = error.message || 'Request setup error';
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error('Pick Random License Error Details:', {
      message: errorMessage,
      statusCode,
      statusText,
      responseData,
      fullError: error,
    });

    return {
      success: false,
      error: {
        message: errorMessage,
        statusCode,
        statusText,
        responseData,
      },
    };
  }
};

const getSeasonalInspectionData = async (id: string): Promise<SeasonalInspection> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<SeasonalInspection>(
    `${API_URL}/seasonal/fetchbyId/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const getSeasonalInspectionPdfById = async (id: string): Promise<{ base64String: string, contentType: string }> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<{ base64String: string, contentType: string }>(
    `${API_URL}/seasonal/pdf-report/${id}`,
    {
      params,
    },
  );
  return response.data;
}

const fetchFertilizersSeasonalDocsWithInspectionData = async (id: string): Promise<{ inspection: SeasonalInspection, docs: Document[] }> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<{ inspection: SeasonalInspection, docs: Document[] }>(`${API_URL}/seasonal/fertilizers/docs/${id}`,
    { params },
  );
  return response.data;
}
