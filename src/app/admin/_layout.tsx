import { Redirect, Stack } from "expo-router";
import { AdminShell } from "@/components/admin/AdminShell";
import { isAdminPreviewEnabled } from "@/features/admin/config/admin-preview";
import { useAdminPreview } from "@/features/admin/context/admin-preview-context";
import { useAuthStore } from "@/features/auth/store/auth.store";

export default function AdminLayout() {
  const { isSignedIn: previewSignedIn } = useAdminPreview();
  const { isAuthenticated, isLoading, user } = useAuthStore();
  if (isLoading) return null;
  const isRealAdmin = isAuthenticated && user?.role?.trim().toLowerCase() === "admin";
  if (!(isAdminPreviewEnabled && previewSignedIn) && !isRealAdmin) return <Redirect href="/login" />;
  return <AdminShell><Stack screenOptions={{ headerShown: false }} /></AdminShell>;
}
