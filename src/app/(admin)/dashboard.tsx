import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";

type DashboardCard = "add-user" | "live-tracking";

const users = [
  { name: "Aarav Sharma", email: "aarav@example.com", status: "Active" },
  { name: "Mira Patel", email: "mira@example.com", status: "Active" },
  { name: "Kabir Singh", email: "kabir@example.com", status: "Active" },
  { name: "Anaya Rao", email: "anaya@example.com", status: "Inactive" },
  { name: "Rohan Das", email: "rohan@example.com", status: "Active" },
];

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [selectedCard, setSelectedCard] = useState<DashboardCard | null>(null);

  const handleCardPress = (card: DashboardCard) => {
    setSelectedCard(card);
    if (card === "live-tracking") router.push("/(user)/tracking");
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  const displayName = user?.name?.trim().split(" ")[0] || "there";

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>TRACKING</Text>
          <Text style={styles.brandSubtitle}>Location Management</Text>
        </View>
        <Pressable onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Admin dashboard</Text>
            <Text style={styles.subtitle}>Welcome, {displayName}. Monitor accounts and location activity.</Text>
          </View>
          <View style={styles.sampleBadge}><Text style={styles.sampleText}>SAMPLE DATA</Text></View>
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="Total users" value="9" color="blue" />
          <StatCard label="Active accounts" value="9" color="green" />
          <StatCard label="Inactive accounts" value="0" color="orange" />
          <StatCard label="Live now" value="0" color="purple" />
        </View>

        <Text style={styles.sectionTitle}>Quick actions</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => handleCardPress("add-user")}
          style={({ pressed }) => [styles.actionCard, pressed && styles.pressed, selectedCard === "add-user" && styles.selectedCard]}
        >
          <View style={[styles.actionIcon, styles.userIcon]}><Text style={styles.iconText}>＋</Text></View>
          <View style={styles.actionCopy}>
            <Text style={styles.actionTitle}>Add user manager</Text>
            <Text style={styles.actionSubtitle}>Add and manage accounts</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => handleCardPress("live-tracking")}
          style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
        >
          <View style={[styles.actionIcon, styles.trackingIcon]}><Text style={styles.iconText}>⌖</Text></View>
          <View style={styles.actionCopy}>
            <Text style={styles.actionTitle}>Live tracking</Text>
            <Text style={styles.actionSubtitle}>See recent location activity</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <View style={styles.usersHeading}>
          <Text style={styles.sectionTitle}>Registered users</Text>
          <Text style={styles.userCount}>9 users</Text>
        </View>
        <View style={styles.usersCard}>
          {users.map((item, index) => (
            <View key={item.email} style={[styles.userRow, index === users.length - 1 && styles.lastUserRow]}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{item.name.split(" ").map((part) => part[0]).join("")}</Text></View>
              <View style={styles.userDetails}>
                <Text style={styles.userName}>{item.name}</Text>
                <Text style={styles.userEmail}>{item.email}</Text>
              </View>
              <View style={[styles.statusBadge, item.status === "Active" ? styles.activeBadge : styles.inactiveBadge]}>
                <Text style={[styles.statusText, item.status === "Active" ? styles.activeText : styles.inactiveText]}>{item.status}</Text>
              </View>
            </View>
          ))}
        </View>
        <Text style={styles.dataNote}>Showing sample users. Connect your user endpoint to load registered accounts.</Text>
      </ScrollView>

      <View style={styles.bottomNav}>
        <Pressable style={styles.tab} onPress={() => router.push("/(user)/tracking")}><Text style={styles.tabText}>Home</Text></Pressable>
        <Pressable style={styles.tab} onPress={() => router.push("/(user)/tracking?tab=profile")}><Text style={styles.tabText}>Profile</Text></Pressable>
        <View style={[styles.tab, styles.activeTab]}><Text style={styles.activeTabText}>Dashboard</Text></View>
      </View>
    </View>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: "blue" | "green" | "orange" | "purple" }) {
  return (
    <View style={[styles.statCard, styles[`${color}Card`]]}>
      <Text style={[styles.statLabel, styles[`${color}Text`]]}>{label}</Text>
      <Text style={[styles.statValue, styles[`${color}Text`]]}>{value}</Text>
      <Text style={styles.statFoot}>Overview</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F5F8FF" },
  header: { backgroundColor: "#FFF", paddingHorizontal: 18, paddingVertical: 16, paddingTop: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#E8EEF8" },
  brand: { color: "#111827", fontSize: 20, fontWeight: "900", letterSpacing: 1.5 },
  brandSubtitle: { color: "#64748B", fontSize: 12, marginTop: 3 },
  logoutButton: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: "#FEE2E2", borderRadius: 12 },
  logoutText: { color: "#DC2626", fontWeight: "700" },
  content: { padding: 16, paddingBottom: 28 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18, gap: 8 },
  title: { color: "#111827", fontSize: 26, lineHeight: 32, fontWeight: "900" },
  subtitle: { color: "#64748B", fontSize: 13, marginTop: 4, maxWidth: 245 },
  sampleBadge: { backgroundColor: "#FEF3C7", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 },
  sampleText: { color: "#925A00", fontSize: 9, fontWeight: "900" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10, marginBottom: 22 },
  statCard: { width: "48.5%", minHeight: 114, borderRadius: 18, padding: 15, borderWidth: 1 },
  blueCard: { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" }, greenCard: { backgroundColor: "#F0FDF4", borderColor: "#BBF7D0" }, orangeCard: { backgroundColor: "#FFF7ED", borderColor: "#FED7AA" }, purpleCard: { backgroundColor: "#FAF5FF", borderColor: "#E9D5FF" },
  blueText: { color: "#2563EB" }, greenText: { color: "#15803D" }, orangeText: { color: "#C2410C" }, purpleText: { color: "#9333EA" },
  statLabel: { fontSize: 12, fontWeight: "600" }, statValue: { fontSize: 30, fontWeight: "900", marginTop: 11 }, statFoot: { color: "#94A3B8", fontSize: 10, marginTop: 3 },
  sectionTitle: { color: "#172033", fontSize: 16, fontWeight: "800", marginBottom: 10 },
  actionCard: { minHeight: 78, backgroundColor: "#FFF", borderColor: "#E5EAF2", borderWidth: 1, borderRadius: 17, paddingHorizontal: 15, marginBottom: 9, flexDirection: "row", alignItems: "center" },
  pressed: { opacity: 0.8 }, selectedCard: { borderColor: "#8B83D5", backgroundColor: "#FAFAFF" },
  actionIcon: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center", marginRight: 13 }, userIcon: { backgroundColor: "#F1F0FF" }, trackingIcon: { backgroundColor: "#EEF2FF" }, iconText: { color: "#5B50B8", fontSize: 25, fontWeight: "700", lineHeight: 28 },
  actionCopy: { flex: 1 }, actionTitle: { color: "#172033", fontWeight: "800", fontSize: 15 }, actionSubtitle: { color: "#64748B", fontSize: 12, marginTop: 4 }, chevron: { color: "#94A3B8", fontSize: 27, marginLeft: 8 },
  usersHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 15 }, userCount: { color: "#64748B", fontSize: 12, marginBottom: 10 },
  usersCard: { backgroundColor: "#FFF", borderWidth: 1, borderColor: "#E5EAF2", borderRadius: 17, paddingHorizontal: 14 },
  userRow: { minHeight: 70, flexDirection: "row", alignItems: "center", borderBottomColor: "#EEF1F6", borderBottomWidth: 1 }, lastUserRow: { borderBottomWidth: 0 }, avatar: { width: 39, height: 39, borderRadius: 20, backgroundColor: "#E8EDFF", alignItems: "center", justifyContent: "center", marginRight: 11 }, avatarText: { color: "#4F46A5", fontSize: 12, fontWeight: "800" },
  userDetails: { flex: 1 }, userName: { color: "#172033", fontSize: 13, fontWeight: "700" }, userEmail: { color: "#718096", fontSize: 11, marginTop: 4 }, statusBadge: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 15 }, activeBadge: { backgroundColor: "#DCFCE7" }, inactiveBadge: { backgroundColor: "#F1F5F9" }, statusText: { fontSize: 10, fontWeight: "700" }, activeText: { color: "#15803D" }, inactiveText: { color: "#64748B" },
  dataNote: { color: "#94A3B8", fontSize: 11, lineHeight: 16, marginTop: 10, marginBottom: 4 },
  bottomNav: { flexDirection: "row", paddingVertical: 9, paddingHorizontal: 12, backgroundColor: "#FFF", borderTopWidth: 1, borderTopColor: "#E8EEF8" }, tab: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 46, borderRadius: 13 }, activeTab: { backgroundColor: "#DBEAFE" }, tabText: { color: "#64748B", fontSize: 14, fontWeight: "600" }, activeTabText: { color: "#2563EB", fontWeight: "800", fontSize: 14 },
});
