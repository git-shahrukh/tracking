import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { isAdminRole } from "@/features/auth/utils/roles";

export default function AdminLayout() {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) return null;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  if (!isAdminRole(user?.role)) {
    return <Redirect href="/(user)/tracking" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
