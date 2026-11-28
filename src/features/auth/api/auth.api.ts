import { api } from "../../../core/api/axios";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

export const authApi = {
  login: async (payload: LoginPayload) => {
    const response = await api.post<LoginResponse>(
      "/users/login",
      payload
    );

    return response.data;
  },

  logout: async () => {
    const response = await api.post("/users/logout");
    return response.data;
  },
};