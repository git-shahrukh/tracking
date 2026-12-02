import { useAuthStore } from "@/features/auth/store/auth.store";
import { isAdminRole, isSuperAdminRole } from "@/features/auth/utils/roles";
import { Redirect } from "expo-router";

export default function Index() {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) return null;

  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  if (isSuperAdminRole(user?.role)) return <Redirect href="/admin/dashboard" />;
  return isAdminRole(user?.role)
    ? <Redirect href="/admin/users" />
    : <Redirect href="/(user)/tracking" />;
}
