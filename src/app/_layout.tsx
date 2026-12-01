import { useEffect } from "react";
import { Stack } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { AdminPreviewProvider } from "@/features/admin/context/admin-preview-context";

export default function RootLayout() {
  const restoreSession = useAuthStore(
    (state) => state.restoreSession
  );

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return <AdminPreviewProvider><Stack screenOptions={{ headerShown: false }} /></AdminPreviewProvider>;
}
