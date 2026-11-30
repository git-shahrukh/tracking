import { Redirect } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { isAdminRole } from "@/features/auth/utils/roles";

export default function Index() {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) return null;

  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return isAdminRole(user?.role)
    ? <Redirect href="/(admin)/dashboard" />
    : <Redirect href="/(user)/tracking" />;
}
