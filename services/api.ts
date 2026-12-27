import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { notifySessionExpired } from "./authSession";
import { NativeModules } from "react-native";

const { TokenStorage } = NativeModules;

const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (__DEV__
    ? "http://10.0.2.2:3000"
    : "https://expense-tracker-backend-production-4041.up.railway.app");

console.log("API BASE URL : ", BASE_URL)

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // CRITICAL: Allows Axios to send/receive cookies
  headers: {
    // Prevents Android's HTTP cache from serving stale 304 responses.
    // This is a transport-level header — the backend never receives it as a
    // query param, so it cannot cause 400 validation errors.
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
  },
});

// 1. Request Interceptor: Attach Access Token
api.interceptors.request.use(async (config) => {
  if (
    config.url?.includes("/auth/login") ||
    config.url?.includes("/auth/signup")
  ) {
    // Reset session state so a fresh login works after expiry
    isRefreshing = false;
    sessionExpired = false;
    return config;
  }

  const token = await SecureStore.getItemAsync("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 2. Response Interceptor: Handle Token Refresh
let isRefreshing = false;
let sessionExpired = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Refresh endpoint itself failed — propagate without retry
    if (originalRequest.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      // Session already marked expired — reject immediately, no more refresh attempts
      if (sessionExpired) {
        return Promise.reject(error);
      }

      // Another refresh is already in flight — reject so we don't pile up attempts
      if (isRefreshing) {
        return Promise.reject(error);
      }

      if (!originalRequest._retry) {
        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const res = await axios.post(
            `${BASE_URL}/auth/refresh`,
            {},
            {
              withCredentials: true,
            },
          );

          const { accessToken, refreshToken } = res.data;

          if (accessToken) {
            await SecureStore.setItemAsync("accessToken", accessToken);

            if (refreshToken) {
              await SecureStore.setItemAsync("refreshToken", refreshToken);

              if(TokenStorage) {
                await TokenStorage.saveTokens(accessToken, refreshToken);
              }
            }

            originalRequest.headers["Authorization"] = `Bearer ${accessToken}`;

            isRefreshing = false;

            return api(originalRequest);
          }
        } catch (refreshError) {
          console.log(`refreshError : ${refreshError}`)
          isRefreshing = false;
          sessionExpired = true;
          notifySessionExpired();
        }
      }
    }

    return Promise.reject(error);
  },
);

export default api;
