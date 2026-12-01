import { Redirect, Stack, usePathname } from "expo-router";
import { AdminShell } from "@/components/admin/AdminShell";
import { isAdminPreviewEnabled } from "@/features/admin/config/admin-preview";
import { useAdminPreview } from "@/features/admin/context/admin-preview-context";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { isAdminRole, isSuperAdminRole } from "@/features/auth/utils/roles";

export default function AdminLayout() {
  const { isSignedIn: previewSignedIn } = useAdminPreview();
  const { isAuthenticated, isLoading, user } = useAuthStore();
  const pathname = usePathname();
  if (isLoading) return null;
  const isRealAdmin = isAuthenticated && isAdminRole(user?.role);
  if (!(isAdminPreviewEnabled && previewSignedIn) && !isRealAdmin) return <Redirect href="/login" />;
  if (pathname === "/admin/dashboard" && !(isAdminPreviewEnabled && previewSignedIn) && !isSuperAdminRole(user?.role)) return <Redirect href="/admin/users" />;
  return <AdminShell><Stack screenOptions={{ headerShown: false }} /></AdminShell>;
}
