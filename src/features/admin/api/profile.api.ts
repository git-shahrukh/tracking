import { useAuthStore } from "@/features/auth/store/auth.store";
import { userApi } from "@/features/users/api/user.api";
import type { AdminProfile } from "../types";

export async function getAdminProfile(): Promise<AdminProfile> {
  const user = useAuthStore.getState().user;
  return {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: "",
    role: user?.role ?? "",
    joinedAt: "",
    timezone: "Asia/Kolkata",
  };
}

export async function updateAdminProfile(profile: AdminProfile): Promise<AdminProfile> {
  const user = useAuthStore.getState().user;
  if (!user?.id) throw new Error("No authenticated user is available for profile updates.");
  const updated = await userApi.update(user.id, { name: profile.name, email: profile.email });
  const next = updated ?? { id: user.id, name: profile.name, email: profile.email, role: user.role };
  useAuthStore.setState({ user: { ...user, name: next.name, email: next.email } });
  return { ...profile, name: next.name, email: next.email };
}
