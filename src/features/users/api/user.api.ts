import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
}

export interface ManagedUser {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

interface CreateUserResponse {
  data: ManagedUser & {
    password: string;
  };
}

export const userApi = {
  create: async (payload: CreateUserPayload): Promise<ManagedUser> => {
    const response = await api.post<CreateUserResponse>(
      API_ENDPOINTS.users.collection,
      payload
    );
    const createdUser = response.data.data;

    return {
      id: createdUser.id,
      createdAt: createdUser.createdAt,
      updatedAt: createdUser.updatedAt,
      deletedAt: createdUser.deletedAt,
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
      isActive: createdUser.isActive,
    };
  },
};