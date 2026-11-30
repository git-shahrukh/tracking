import { useState } from "react";
import axios from "axios";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { ManagedUser, userApi } from "@/features/users/api/user.api";

type DashboardCard = "add-user" | "live-tracking";

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isCreateUserVisible, setIsCreateUserVisible] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [createUserError, setCreateUserError] = useState("");

  const handleCardPress = (card: DashboardCard) => {
    if (card === "add-user") {
      setCreateUserError("");
      setIsCreateUserVisible(true);
      return;
    }

    router.push("/(user)/tracking");
  };

  const handleCreateUser = async () => {
    setCreateUserError("");

    if (!name.trim() || !email.trim() || !password.trim()) {
      setCreateUserError("Enter a name, email, and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setCreateUserError("Enter a valid email address.");
      return;
    }

    try {
      setIsCreatingUser(true);
      const createdUser = await userApi.create({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setUsers((currentUsers) => [createdUser, ...currentUsers]);
      setIsCreateUserVisible(false);
      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
        const message = error.response?.data?.message;
        setCreateUserError(
          Array.isArray(message)
            ? message.join("\n")
            : message || error.message
        );
      } else {
        setCreateUserError(
          error instanceof Error ? error.message : "Unable to create the user."
        );
      }
    } finally {
      setIsCreatingUser(false);
    }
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
          style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
        >
          <View style={[styles.actionIcon, styles.userIcon]}><Text style={styles.iconText}>＋</Text></View>
          <View style={styles.actionCopy}>
            <Text style={styles.actionTitle}>Add user</Text>
            <Text style={styles.actionSubtitle}>Create a user account</Text>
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
          <Text style={styles.sectionTitle}>Recently added users</Text>
          <Text style={styles.userCount}>{users.length} added</Text>
        </View>
        <View style={styles.usersCard}>
          {users.length === 0 ? (
            <Text style={styles.emptyUsers}>No users have been created during this visit.</Text>
          ) : (
            users.map((item, index) => (
              <View key={item.id} style={[styles.userRow, index === users.length - 1 && styles.lastUserRow]}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{item.name.split(" ").map((part) => part[0]).join("")}</Text></View>
                <View style={styles.userDetails}>
                  <Text style={styles.userName}>{item.name}</Text>
                  <Text style={styles.userEmail}>{item.email}</Text>
                </View>
                <View style={[styles.statusBadge, item.isActive ? styles.activeBadge : styles.inactiveBadge]}>
                  <Text style={[styles.statusText, item.isActive ? styles.activeText : styles.inactiveText]}>
                    {item.isActive ? "Active" : "Inactive"}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
        <Text style={styles.dataNote}>The create-user endpoint does not return the full user list. A list endpoint is needed to load existing accounts.</Text>
      </ScrollView>

      <Modal
        visible={isCreateUserVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isCreatingUser) setIsCreateUserVisible(false);
        }}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.modalContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Create user</Text>
              <Text style={styles.modalSubtitle}>New accounts are created with the user role.</Text>

              <Text style={styles.formLabel}>Name</Text>
              <TextInput
                style={styles.formInput}
                value={name}
                onChangeText={setName}
                placeholder="John Doe"
                autoCapitalize="words"
                editable={!isCreatingUser}
              />

              <Text style={styles.formLabel}>Email</Text>
              <TextInput
                style={styles.formInput}
                value={email}
                onChangeText={setEmail}
                placeholder="john@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isCreatingUser}
              />

              <Text style={styles.formLabel}>Password</Text>
              <TextInput
                style={styles.formInput}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter a password"
                secureTextEntry
                autoCapitalize="none"
                editable={!isCreatingUser}
              />

              {!!createUserError && (
                <Text style={styles.formError}>{createUserError}</Text>
              )}

              <View style={styles.modalActions}>
                <Pressable
                  accessibilityRole="button"
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setIsCreateUserVisible(false)}
                  disabled={isCreatingUser}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  style={[styles.modalButton, styles.submitButton, isCreatingUser && styles.disabledButton]}
                  onPress={handleCreateUser}
                  disabled={isCreatingUser}
                >
                  {isCreatingUser ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.submitButtonText}>Create user</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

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
  pressed: { opacity: 0.8 },
  actionIcon: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center", marginRight: 13 }, userIcon: { backgroundColor: "#F1F0FF" }, trackingIcon: { backgroundColor: "#EEF2FF" }, iconText: { color: "#5B50B8", fontSize: 25, fontWeight: "700", lineHeight: 28 },
  actionCopy: { flex: 1 }, actionTitle: { color: "#172033", fontWeight: "800", fontSize: 15 }, actionSubtitle: { color: "#64748B", fontSize: 12, marginTop: 4 }, chevron: { color: "#94A3B8", fontSize: 27, marginLeft: 8 },
  usersHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 15 }, userCount: { color: "#64748B", fontSize: 12, marginBottom: 10 },
  usersCard: { backgroundColor: "#FFF", borderWidth: 1, borderColor: "#E5EAF2", borderRadius: 17, paddingHorizontal: 14 },
  emptyUsers: { color: "#64748B", fontSize: 13, paddingVertical: 18, textAlign: "center" },
  userRow: { minHeight: 70, flexDirection: "row", alignItems: "center", borderBottomColor: "#EEF1F6", borderBottomWidth: 1 }, lastUserRow: { borderBottomWidth: 0 }, avatar: { width: 39, height: 39, borderRadius: 20, backgroundColor: "#E8EDFF", alignItems: "center", justifyContent: "center", marginRight: 11 }, avatarText: { color: "#4F46A5", fontSize: 12, fontWeight: "800" },
  userDetails: { flex: 1 }, userName: { color: "#172033", fontSize: 13, fontWeight: "700" }, userEmail: { color: "#718096", fontSize: 11, marginTop: 4 }, statusBadge: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 15 }, activeBadge: { backgroundColor: "#DCFCE7" }, inactiveBadge: { backgroundColor: "#F1F5F9" }, statusText: { fontSize: 10, fontWeight: "700" }, activeText: { color: "#15803D" }, inactiveText: { color: "#64748B" },
  dataNote: { color: "#94A3B8", fontSize: 11, lineHeight: 16, marginTop: 10, marginBottom: 4 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(15, 23, 42, 0.55)" },
  modalContent: { flexGrow: 1, justifyContent: "center", padding: 20 },
  modalCard: { backgroundColor: "#FFFFFF", borderRadius: 22, padding: 20 },
  modalTitle: { color: "#111827", fontSize: 22, fontWeight: "900" },
  modalSubtitle: { color: "#64748B", fontSize: 13, marginTop: 5, marginBottom: 20 },
  formLabel: { color: "#334155", fontSize: 13, fontWeight: "700", marginBottom: 7 },
  formInput: { height: 48, borderWidth: 1, borderColor: "#DCE3ED", borderRadius: 12, paddingHorizontal: 13, color: "#172033", marginBottom: 15 },
  formError: { color: "#DC2626", fontSize: 13, lineHeight: 18, marginBottom: 12 },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 5 },
  modalButton: { flex: 1, minHeight: 46, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  cancelButton: { backgroundColor: "#F1F5F9" },
  cancelButtonText: { color: "#334155", fontWeight: "700" },
  submitButton: { backgroundColor: "#2563EB" },
  disabledButton: { opacity: 0.7 },
  submitButtonText: { color: "#FFFFFF", fontWeight: "700" },
  bottomNav: { flexDirection: "row", paddingVertical: 9, paddingHorizontal: 12, backgroundColor: "#FFF", borderTopWidth: 1, borderTopColor: "#E8EEF8" }, tab: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 46, borderRadius: 13 }, activeTab: { backgroundColor: "#DBEAFE" }, tabText: { color: "#64748B", fontSize: 14, fontWeight: "600" }, activeTabText: { color: "#2563EB", fontWeight: "800", fontSize: 14 },
});
