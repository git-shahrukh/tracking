import { LogOut, Menu, ShieldCheck, UserRound } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, usePathname } from "expo-router";
import { useAdminPreview } from "@/features/admin/context/admin-preview-context";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { ADMIN_COLORS } from "./adminTheme";
import { DemoBadge } from "./AdminPrimitives";

const titles: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/users": "Users",
  "/admin/live-tracking": "Live Tracking",
  "/admin/history": "History",
  "/admin/sessions": "Sessions",
  "/admin/files": "Files",
  "/admin/profile": "Profile",
};

export function AdminHeader({ onMenu, compact }: { onMenu: () => void; compact: boolean }) {
  const pathname = usePathname();
  const { isSignedIn: previewSignedIn, signOut: signOutPreview } = useAdminPreview();
  const { user, logout: logoutReal } = useAuthStore();
  const title = titles[pathname] ?? "Admin Panel";
  const logout = async () => {
    if (previewSignedIn) await signOutPreview();
    else await logoutReal();
    router.replace("/login");
  };
  const profileName = previewSignedIn ? "Preview Administrator" : user?.name ?? "Administrator";
  const profileEmail = previewSignedIn ? "admin-preview@example.test" : user?.email ?? "";

  return (
    <View style={styles.header}>
      {compact && <Pressable accessibilityRole="button" accessibilityLabel="Open navigation menu" onPress={onMenu} style={styles.menuButton}><Menu size={19} color={ADMIN_COLORS.ink} /></Pressable>}
      <View style={styles.titleWrap}><View><Text style={styles.title}>{title}</Text><Text style={styles.breadcrumb}>Tracking App / {title}</Text></View></View>
      <View style={styles.actions}>{previewSignedIn && !compact && <DemoBadge />}<View style={styles.divider} />{!compact && <><View style={styles.avatar}><Text style={styles.avatarText}>{profileName.charAt(0).toUpperCase()}</Text></View><View><Text style={styles.profileName}>{profileName}</Text><Text style={styles.profileEmail}>{profileEmail}</Text></View></>}<Pressable onPress={() => router.push("/admin/profile")} style={styles.profileIcon}><UserRound size={15} color={ADMIN_COLORS.blue} /></Pressable><Pressable onPress={logout} style={styles.logout}><LogOut size={15} color={ADMIN_COLORS.red} />{!compact && <Text style={styles.logoutText}>Logout</Text>}</Pressable>{!compact && <ShieldCheck size={15} color="#7C8FA3" />}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 68, paddingHorizontal: 20, backgroundColor: "rgba(255,255,255,0.98)", borderBottomWidth: 1, borderBottomColor: "#E3E9EF", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  titleWrap: { flexDirection: "row", alignItems: "center", gap: 11, flex: 1 },
  menuButton: { padding: 8, marginRight: 8 },
  title: { color: "#1A2D42", fontSize: 17, fontWeight: "800" },
  breadcrumb: { color: "#8794A0", fontSize: 10, marginTop: 3 },
  actions: { flexDirection: "row", alignItems: "center", gap: 10 },
  divider: { width: 1, height: 20, backgroundColor: "#E2E8EE" },
  avatar: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: ADMIN_COLORS.softBlue },
  avatarText: { color: ADMIN_COLORS.blue, fontSize: 11, fontWeight: "800" },
  profileName: { color: "#34495D", fontSize: 10, fontWeight: "800" },
  profileEmail: { color: "#8794A0", fontSize: 9, marginTop: 2 },
  profileIcon: { padding: 7 },
  logout: { minHeight: 31, paddingHorizontal: 9, borderRadius: 6, borderWidth: 1, borderColor: "#EFD0C9", flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#FFF8F7" },
  logoutText: { color: ADMIN_COLORS.red, fontSize: 10, fontWeight: "800" },
});
