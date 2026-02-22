
import { BASE_URL } from '@env';
import axiosInstance from '../shared/utilities/axios-interceptor';

export const getLicense = async (id: string) => {
  try {
    const params = new URLSearchParams();
    params.append('id', id);
    const response = await axiosInstance.get(`${BASE_URL}/applicant/license/${id}`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching license:', error);
    throw error;
  }
};