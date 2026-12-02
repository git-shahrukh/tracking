import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
}

export interface UpdatePasswordPayload {
  currentPassword: string;
  newPassword: string;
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

interface UserResponse {
  success: boolean;
  data?: ManagedUser;
}

interface StatusResponse {
  success: boolean;
  data?: {
    isActive: boolean;
  };
}

interface MessageResponse {
  success: boolean;
  message?: string;
}

function mapManagedUser(user: ManagedUser): ManagedUser {
  return {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    deletedAt: user.deletedAt ?? null,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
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
      ...mapManagedUser(createdUser),
    };
  },

  createSuperAdmin: async (payload: CreateUserPayload): Promise<ManagedUser> => {
    const response = await api.post<UserResponse>(API_ENDPOINTS.users.superAdmin, payload);
    if (!response.data.success || !response.data.data) {
      throw new Error("The super-admin endpoint returned an unavailable response.");
    }
    return mapManagedUser(response.data.data);
  },

  update: async (userId: string, payload: UpdateUserPayload): Promise<ManagedUser | undefined> => {
    const response = await api.patch<UserResponse>(API_ENDPOINTS.users.byId(userId), payload);
    if (!response.data.success) {
      throw new Error("The update user endpoint returned an unsuccessful response.");
    }
    return response.data.data ? mapManagedUser(response.data.data) : undefined;
  },

  updatePassword: async (userId: string, payload: UpdatePasswordPayload): Promise<void> => {
    const response = await api.patch<MessageResponse>(API_ENDPOINTS.users.password(userId), payload);
    if (!response.data.success) {
      throw new Error("The update password endpoint returned an unsuccessful response.");
    }
  },

  toggleStatus: async (userId: string): Promise<boolean | undefined> => {
    const response = await api.patch<StatusResponse>(API_ENDPOINTS.users.status(userId));
    if (!response.data.success) {
      throw new Error("The status endpoint returned an unsuccessful response.");
    }
    return response.data.data?.isActive;
  },

  remove: async (userId: string): Promise<void> => {
    const response = await api.delete<MessageResponse>(API_ENDPOINTS.users.byId(userId));
    if (!response.data.success) {
      throw new Error("The delete user endpoint returned an unsuccessful response.");
    }
  },
};
