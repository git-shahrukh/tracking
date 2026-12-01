import { BarChart3, FileUp, History, LayoutDashboard, LogOut, MapPinned, PanelLeftClose, PanelLeftOpen, UserRound, UsersRound, X } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, usePathname } from "expo-router";
import { useAdminPreview } from "@/features/admin/context/admin-preview-context";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { isSuperAdminRole } from "@/features/auth/utils/roles";
import { ADMIN_COLORS } from "./adminTheme";

const navItems = [
  { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/admin/users", label: "Users", icon: UsersRound },
  { path: "/admin/live-tracking", label: "Live Tracking", icon: MapPinned },
  { path: "/admin/history", label: "History", icon: History },
  { path: "/admin/sessions", label: "Sessions", icon: BarChart3 },
  { path: "/admin/files", label: "Files", icon: FileUp },
  { path: "/admin/profile", label: "Profile", icon: UserRound },
] as const;

export function AdminSidebar({ collapsed, onToggle, onClose, drawer = false }: { collapsed: boolean; onToggle: () => void; onClose?: () => void; drawer?: boolean }) {
  const pathname = usePathname();
  const { isSignedIn: previewSignedIn, signOut: signOutPreview } = useAdminPreview();
  const { logout: logoutReal, user } = useAuthStore();
  const visibleNavItems = navItems.filter((item) => item.path !== "/admin/dashboard" || previewSignedIn || isSuperAdminRole(user?.role));
  const logout = async () => {
    if (previewSignedIn) await signOutPreview();
    else await logoutReal();
    onClose?.();
    router.replace("/login");
  };

  return (
    <View style={[styles.sidebar, collapsed && !drawer && styles.sidebarCollapsed, drawer && styles.drawer]}>
      <View style={styles.brandRow}><View style={styles.brandMark}><MapPinned size={18} color={ADMIN_COLORS.white} /></View>{(!collapsed || drawer) && <View style={styles.brandCopy}><Text style={styles.brandTitle}>Tracking App</Text><Text style={styles.brandSubtitle}>Admin console</Text></View>}{drawer && <Pressable onPress={onClose} style={styles.iconButton}><X size={18} color={ADMIN_COLORS.muted} /></Pressable>}</View>
      {(!collapsed || drawer) && <Text style={styles.sectionLabel}>Workspace</Text>}
      <View style={styles.nav}>{visibleNavItems.map(({ path, label, icon: Icon }) => { const active = pathname === path || pathname.startsWith(`${path}/`); return <Pressable key={path} accessibilityRole="button" onPress={() => { router.push(path); onClose?.(); }} style={({ pressed }) => [styles.navItem, active && styles.navItemActive, pressed && { opacity: 0.76 }]}><Icon size={17} color={active ? ADMIN_COLORS.blue : "#7E8D99"} />{(!collapsed || drawer) && <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>}</Pressable>; })}</View>
      <View style={styles.bottom}><Pressable onPress={onToggle} style={styles.navItem}><>{collapsed && !drawer ? <PanelLeftOpen size={17} color="#7E8D99" /> : <PanelLeftClose size={17} color="#7E8D99" />}</>{(!collapsed || drawer) && <Text style={styles.navLabel}>{collapsed ? "Expand sidebar" : "Collapse sidebar"}</Text>}</Pressable><Pressable onPress={logout} style={[styles.navItem, styles.logout]}><LogOut size={17} color={ADMIN_COLORS.red} />{(!collapsed || drawer) && <Text style={[styles.navLabel, { color: ADMIN_COLORS.red }]}>Logout</Text>}</Pressable>{previewSignedIn && (!collapsed || drawer) && <View style={styles.demo}><View style={styles.demoDot} /><Text style={styles.demoText}>Preview mode active</Text></View>}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: { width: 224, backgroundColor: "#FFFFFF", borderRightWidth: 1, borderRightColor: "#E3E9EF", padding: 16, justifyContent: "space-between" },
  sidebarCollapsed: { width: 72, paddingHorizontal: 11 },
  drawer: { width: 292, height: "100%", borderRightWidth: 0, shadowColor: "#000", shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 5, height: 0 }, elevation: 8 },
  brandRow: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 20 },
  brandMark: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center", backgroundColor: ADMIN_COLORS.blue },
  brandCopy: { flex: 1 },
  brandTitle: { color: "#1D2D3D", fontSize: 13, fontWeight: "800" },
  brandSubtitle: { color: "#8A98A7", fontSize: 10, marginTop: 2 },
  sectionLabel: { color: "#A2AEB9", fontSize: 9, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase", paddingHorizontal: 9, marginBottom: 8 },
  nav: { flex: 1, gap: 3 },
  navItem: { minHeight: 42, borderRadius: 8, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 10 },
  navItemActive: { backgroundColor: "#EEF3FF" },
  navLabel: { color: "#6E7E8C", fontSize: 11, fontWeight: "700", flex: 1 },
  navLabelActive: { color: ADMIN_COLORS.blue },
  bottom: { gap: 4, borderTopWidth: 1, borderTopColor: "#EDF1F4", paddingTop: 12 },
  logout: { backgroundColor: "#FFF8F7" },
  demo: { flexDirection: "row", gap: 7, alignItems: "center", paddingHorizontal: 10, paddingTop: 13 },
  demoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: ADMIN_COLORS.green },
  demoText: { color: "#8C999D", fontSize: 9 },
  iconButton: { padding: 6 },
});
