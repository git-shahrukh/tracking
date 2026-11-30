import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";

export default function AdminLayout() {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) return null;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  if (user?.role?.trim().toLowerCase() !== "admin") {
    return <Redirect href="/(user)/tracking" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
