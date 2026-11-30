import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";
import { AuthUser } from "@/features/auth/types/auth.types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  role?: string;
  data: {
    token: string;
    user: AuthUser;
    /** Some APIs return the role beside user rather than inside it. */
    role?: string;
  };
}

export const authApi = {
  login: async (payload: LoginPayload) => {
    const response = await api.post<LoginResponse>(
      API_ENDPOINTS.auth.login,
      payload
    );

    return response.data;
  },

  logout: async () => {
    const response = await api.post(API_ENDPOINTS.auth.logout);
    return response.data;
  },
};
