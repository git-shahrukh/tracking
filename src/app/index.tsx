import { Redirect } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";

export default function Index() {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) return null;

  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  const isAdmin = user?.role?.trim().toLowerCase() === "admin";
  return isAdmin
    ? <Redirect href="/(admin)/dashboard" />
    : <Redirect href="/(user)/tracking" />;
}
