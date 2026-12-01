import { api } from "@/core/api/client";
import { API_ENDPOINTS } from "@/core/api/endpoints";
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

export interface AdminUsersResponse {
  success: boolean;
  data?: {
    users?: AdminUserApiRecord[];
    total?: number;
    totalAll?: number;
    totalActive?: number;
    totalPages?: number;
    page?: number;
    limit?: number;
  };
}

export interface AdminUsersPage {
  users: AdminUser[];
  total: number;
  totalAll: number;
  totalActive: number;
  page: number;
  limit: number;
  totalPages: number;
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

export async function getUsersPage({ page = 1, limit = 10, search }: { page?: number; limit?: number; search?: string } = {}): Promise<AdminUsersPage> {
  const response = await api.get<AdminUsersResponse>(API_ENDPOINTS.admin.users, {
    params: { page, limit, ...(search ? { search } : {}), role: "user" },
  });
  const data = response.data.data;
  const records = data?.users;
  if (!response.data.success || !records) {
    throw new Error("The users endpoint returned an unavailable response.");
  }
  return {
    users: records.map(mapUser),
    total: data.total ?? records.length,
    totalAll: data.totalAll ?? data.total ?? records.length,
    totalActive: data.totalActive ?? records.filter((user) => user.isActive).length,
    page: data.page ?? page,
    limit: data.limit ?? limit,
    totalPages: data.totalPages ?? 1,
  };
}

export async function getUsers(): Promise<AdminUser[]> {
  const firstPage = await getUsersPage();
  if (firstPage.totalPages <= 1) return firstPage.users;

  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) => getUsersPage({ page: index + 2, limit: firstPage.limit }))
  );
  return [firstPage, ...remainingPages].flatMap((page) => page.users);
}

export async function getUserById(userId: string): Promise<AdminUser | undefined> {
  const response = await api.get<{ success: boolean; data?: AdminUserApiRecord }>(API_ENDPOINTS.users.byId(userId));
  if (!response.data.success || !response.data.data) return undefined;
  return mapUser(response.data.data);
}
