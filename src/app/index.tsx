import { Redirect } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";

export default function Index() {
  const authenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const loading = useAuthStore(
    (state) => state.isLoading
  );

  if (loading) return null;

  return authenticated
    ? <Redirect href="/tracking" />
    : <Redirect href="/login" />;
}