import { BASE_URL } from '@env';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { Applicant } from '../../shared/interfaces/applicant/Applicant.interface';

export function useProfile() {
    return {
        profileApi,
        updateProfilePicture
    }
};

const profileApi = async (id: string): Promise<Applicant> => {
    const response = await axiosInstance.get(`${BASE_URL}/applicant/profile/${id}`);
    return response.data;
};

export const updateProfilePicture = async (id: string, applicant: Applicant): Promise<Applicant> => {
    try {
        const response = await axiosInstance.put(`${BASE_URL}/applicant/profile/${id}`, applicant);

        if (!response.data) {
            throw new Error("Failed to update the photo");
        }

        return response.data;
    } catch (error) {
        console.error("Error updating the applicant photo:", error);
        throw new Error("Error updating applicant photo");
    }
}
//20250430-131208-41369b55-3484-44b6-a0e1-8ec7eec542a7-1000000032.jpg
