import { useEffect } from "react";
import { Stack } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";

export default function RootLayout() {
  const restoreSession = useAuthStore(
    (state) => state.restoreSession
  );

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return <Stack screenOptions={{ headerShown: false }} />;
}