import axios from "axios";
import { ENV } from "../config/env";
import { secureStorage } from "../storage/secure-storage";

export const api = axios.create({
  baseURL: ENV.BASE_URL,
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await secureStorage.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle expired or invalid JWT.
      // Clear session and redirect through auth state.
    }

    return Promise.reject(error);
  }
);