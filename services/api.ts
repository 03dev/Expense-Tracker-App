import axios from 'axios';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'http://192.168.29.148:3000'; 

const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = await SecureStore.getItemAsync('refreshToken');
        
        // Use a clean axios instance (not 'api') for the refresh call 
        // to avoid infinite loops
        const res = await axios.post(`${BASE_URL}/auth/refresh`, { 
          refreshToken: refreshToken 
        });

        // IMPORTANT: Verify the property name matches your backend response!
        // Is it res.data.accessToken or res.data.token?
        const newAccessToken = res.data.accessToken; 

        if (newAccessToken) {
          await SecureStore.setItemAsync('accessToken', newAccessToken);
          
          // Apply new token to the original request
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
          
          // Use the internal axios instance to retry
          return axios(originalRequest);
        }
      } catch (refreshError) {
        console.log("CRITICAL: Refresh failed, logging out.");
        await SecureStore.deleteItemAsync('accessToken');
        await SecureStore.deleteItemAsync('refreshToken');
        router.replace('/(auth)/login');
      }
    }
    return Promise.reject(error);
  }
);

export default api;