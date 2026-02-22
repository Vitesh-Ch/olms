import axios from 'axios';
import { useKeychain } from './async-storage';
import { UserResponse } from '../interfaces/user-response.interface';
import { showErrorToast } from './toasts';
import { isTokenExpired, refreshToken } from '../../composable/auth';

const { setItem,getItem } = useKeychain();
const axiosInstance = axios.create();

axiosInstance.interceptors.request.use(
  async (config) => {
    const userResponse = await getItem<UserResponse>('responseData');
    if (!userResponse?.accessToken) {
      return config;
    }

    if (userResponse && isTokenExpired(userResponse.accessToken)) {
      try{
        const newTokens = await refreshToken(userResponse.refreshToken);
        const updatedUserResponse: UserResponse = {
          ...userResponse,
          accessToken: newTokens,
        };
        await setItem('responseData', updatedUserResponse);
        config.headers.Authorization = `Bearer ${newTokens}`;
      }catch(error){
        console.log(error);
      }
    }else{
      config.headers.Authorization = `Bearer ${userResponse.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response) {
      const errorMessage = error.response.data?.error || 'Something went wrong.';
      showErrorToast(errorMessage);
      return Promise.reject(new Error(errorMessage));
    }

    showErrorToast('Network error or server unreachable.');
    return Promise.reject(new Error('Network error or server unreachable.'));
  }
);

export default axiosInstance;
