import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";
import { isAdminPreviewSessionActive } from "../context/admin-preview-context";
import { users } from "../mocks/data";
import type { AdminUser } from "../types";

interface AdminUserApiRecord {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

interface AdminUsersResponse {
  success: boolean;
  data?: {
    users?: AdminUserApiRecord[];
    total?: number;
    totalPages?: number;
    page?: number;
    limit?: number;
  };
}

function mapUser(user: AdminUserApiRecord): AdminUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    status: user.isActive ? "Active" : "Offline",
    lastActiveAt: user.updatedAt ?? user.createdAt ?? new Date(0).toISOString(),
    role: user.role,
  };
}

export async function getUsers(): Promise<AdminUser[]> {
  if (isAdminPreviewSessionActive()) {
    return users.map((user) => ({ ...user }));
  }

  const response = await api.get<AdminUsersResponse>(API_ENDPOINTS.admin.users, {
    params: { page: 1, limit: 10, role: "user" },
  });
  const records = response.data.data?.users;
  if (!response.data.success || !records) {
    throw new Error("The users endpoint returned an unavailable response.");
  }
  return records.map(mapUser);
}

export async function getUserById(userId: string): Promise<AdminUser | undefined> {
  const availableUsers = await getUsers();
  return availableUsers.find((user) => user.id === userId);
}
