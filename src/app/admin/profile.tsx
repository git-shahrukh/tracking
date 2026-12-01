import { Check, Edit3, KeyRound, Mail, Phone, ShieldCheck, UserRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AdminButton, AdminCard, AdminInput, AdminModal, AdminPage, DemoBadge, ErrorBanner, PageIntro } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getAdminProfile, updateAdminProfile } from "@/features/admin/api/profile.api";
import type { AdminProfile } from "@/features/admin/types";
import { formatDateTime } from "@/features/admin/utils/dateUtils";
import { userApi } from "@/features/users/api/user.api";
import { useAuthStore } from "@/features/auth/store/auth.store";

const emptyProfile: AdminProfile = { name: "", email: "", phone: "", role: "", joinedAt: "", timezone: "Asia/Kolkata" };

export default function AdminProfileScreen() {
  const [profile, setProfile] = useState(emptyProfile);
  const [draft, setDraft] = useState(emptyProfile);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    void getAdminProfile().then((next) => { setProfile(next); setDraft(next); }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!draft.name.trim() || !draft.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      setValidationError("Enter a name and a valid email address before saving.");
      return;
    }
    setValidationError(null);
    try {
      const next = await updateAdminProfile({ ...draft, name: draft.name.trim(), email: draft.email.trim() });
      setProfile(next);
      setDraft(next);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch (saveError) {
      setValidationError(saveError instanceof Error ? saveError.message : "Profile updates are unavailable.");
    }
  };

  const cancel = () => { setDraft(profile); setEditing(false); setValidationError(null); };

  const changePassword = async () => {
    const userId = useAuthStore.getState().user?.id;
    if (!userId) {
      setPasswordError("No authenticated user is available.");
      return;
    }
    if (!currentPassword || newPassword.length < 6) {
      setPasswordError("Enter the current password and a new password of at least 6 characters.");
      return;
    }
    try {
      setPasswordSaving(true);
      setPasswordError(null);
      await userApi.updatePassword(userId, { currentPassword, newPassword });
      setPasswordOpen(false);
      setCurrentPassword("");
      setNewPassword("");
    } catch (passwordRequestError) {
      setPasswordError(passwordRequestError instanceof Error ? passwordRequestError.message : "Password update failed.");
    } finally {
      setPasswordSaving(false);
    }
  };

  return <AdminPage><ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}><PageIntro eyebrow="Account" title="Profile" description="View the authenticated administrator profile." right={<DemoBadge label="Backend profile" />} /><View style={styles.layout}>
    <AdminCard style={styles.profileCard}>
      <View style={styles.profileTop}><View style={styles.largeAvatar}><Text style={styles.avatarText}>{(profile.name || "A").charAt(0)}</Text></View><View style={{ flex: 1 }}><Text style={styles.profileName}>{loading ? "Loading..." : profile.name}</Text><Text style={styles.role}>{profile.role}</Text><View style={styles.active}><View style={styles.activeDot} /><Text style={styles.activeText}>Authenticated backend account</Text></View></View><AdminButton compact label={editing ? "Cancel" : "Edit profile"} variant="secondary" icon={<Edit3 size={15} color="#5D7077" />} onPress={() => { setEditing((value) => !value); setDraft(profile); setValidationError(null); }} /></View>
      <View style={styles.details}>{editing ? <><DetailField icon={<Mail size={15} color={ADMIN_COLORS.teal} />} label="Email address" value={draft.email} onChangeText={(value) => setDraft({ ...draft, email: value })} /><DetailField icon={<UserRound size={15} color={ADMIN_COLORS.teal} />} label="Full name" value={draft.name} onChangeText={(value) => setDraft({ ...draft, name: value })} /><DetailField icon={<Phone size={15} color={ADMIN_COLORS.teal} />} label="Phone number" value={draft.phone} onChangeText={(value) => setDraft({ ...draft, phone: value })} /></> : <><DisplayDetail icon={<Mail size={15} color={ADMIN_COLORS.teal} />} label="Email address" value={profile.email} /><DisplayDetail icon={<UserRound size={15} color={ADMIN_COLORS.teal} />} label="Full name" value={profile.name} /><DisplayDetail icon={<Phone size={15} color={ADMIN_COLORS.teal} />} label="Phone number" value={profile.phone} /></>}<DisplayDetail icon={<ShieldCheck size={15} color={ADMIN_COLORS.teal} />} label="Role" value={profile.role} /></View>
      {editing && <View style={styles.editActions}><AdminButton label="Cancel" variant="secondary" onPress={cancel} /><AdminButton label="Save changes" icon={<Check size={15} color={ADMIN_COLORS.white} />} onPress={save} /></View>}
      {validationError && <Text style={styles.validationError}>{validationError}</Text>}
      {saved && <View style={styles.saved}><Check size={14} color={ADMIN_COLORS.green} /><Text style={styles.savedText}>Changes saved locally in this form</Text></View>}
    </AdminCard>
    <AdminCard style={styles.accountCard}><View style={styles.accountHeading}><KeyRound size={17} color={ADMIN_COLORS.teal} /><Text style={adminStyles.sectionTitle}>Account information</Text></View><View style={styles.accountRow}><Text style={styles.accountLabel}>Member since</Text><Text style={styles.accountValue}>{profile.joinedAt ? formatDateTime(profile.joinedAt).split(",")[0] : "Not provided"}</Text></View><View style={styles.accountRow}><Text style={styles.accountLabel}>Timezone</Text><Text style={styles.accountValue}>{profile.timezone}</Text></View><View style={styles.accountRow}><Text style={styles.accountLabel}>Authentication</Text><Text style={styles.accountValue}>Backend session</Text></View><Text style={styles.note}>Password changes are sent to the authenticated user endpoint.</Text><AdminButton label="Change password" variant="secondary" onPress={() => { setPasswordError(null); setPasswordOpen(true); }} /></AdminCard>
  </View><Text style={styles.footnote}>Displayed profile values come from the authenticated login response. Profile and password changes use the supplied user endpoints.</Text></ScrollView><AdminModal visible={passwordOpen} onClose={() => { if (!passwordSaving) setPasswordOpen(false); }}><Text style={styles.modalTitle}>Change password</Text><Text style={styles.note}>The backend requires the current password before accepting a new one.</Text><View style={styles.passwordForm}><Text style={styles.detailLabel}>Current password</Text><AdminInput value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry /><Text style={styles.detailLabel}>New password</Text><AdminInput value={newPassword} onChangeText={setNewPassword} secureTextEntry /></View>{passwordError && <ErrorBanner message={passwordError} />}<View style={styles.editActions}><AdminButton label="Cancel" variant="secondary" disabled={passwordSaving} onPress={() => setPasswordOpen(false)} /><AdminButton label={passwordSaving ? "Updating" : "Update password"} disabled={passwordSaving} onPress={() => void changePassword()} /></View></AdminModal></AdminPage>;
}

function DisplayDetail({ icon, label, value }: { icon: ReactNode; label: string; value: string }) { return <View style={styles.detail}><View style={styles.detailIcon}>{icon}</View><View><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue}>{value || "Not available"}</Text></View></View>; }
function DetailField({ icon, label, value, onChangeText }: { icon: ReactNode; label: string; value: string; onChangeText: (value: string) => void }) { return <View style={styles.detail}><View style={styles.detailIcon}>{icon}</View><View style={{ flex: 1 }}><Text style={styles.detailLabel}>{label}</Text><AdminInput value={value} onChangeText={onChangeText} /></View></View>; }

const styles = StyleSheet.create({
  content: { maxWidth: 1120, width: "100%", alignSelf: "center" },
  layout: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  profileCard: { flex: 1, minWidth: 320, padding: 22 },
  accountCard: { width: 300, minWidth: 280, padding: 22 },
  profileTop: { flexDirection: "row", alignItems: "center", gap: 13, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: "#EDF1F1" },
  largeAvatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: ADMIN_COLORS.softBlue, alignItems: "center", justifyContent: "center" },
  avatarText: { color: ADMIN_COLORS.blue, fontSize: 23, fontWeight: "800" },
  profileName: { color: ADMIN_COLORS.ink, fontSize: 17, fontWeight: "800" },
  role: { color: "#788898", fontSize: 11, marginTop: 4 },
  active: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 7 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: ADMIN_COLORS.green },
  activeText: { color: ADMIN_COLORS.green, fontSize: 10, fontWeight: "700" },
  details: { gap: 15, paddingTop: 20 },
  detail: { flexDirection: "row", alignItems: "center", gap: 10 },
  detailIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: ADMIN_COLORS.softTeal, alignItems: "center", justifyContent: "center" },
  detailLabel: { color: "#8A999E", fontSize: 10, marginBottom: 4 },
  detailValue: { color: ADMIN_COLORS.ink, fontSize: 12, fontWeight: "700" },
  editActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, paddingTop: 20 },
  validationError: { color: ADMIN_COLORS.red, fontSize: 10, lineHeight: 15, marginTop: 12 },
  saved: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 15 },
  savedText: { color: ADMIN_COLORS.green, fontSize: 10, fontWeight: "800" },
  accountHeading: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 17 },
  accountRow: { paddingVertical: 9, borderTopWidth: 1, borderTopColor: "#EDF1F1" },
  accountLabel: { color: "#8A999E", fontSize: 10 },
  accountValue: { color: ADMIN_COLORS.ink, fontSize: 11, fontWeight: "700", marginTop: 4 },
  note: { color: "#8B999D", fontSize: 10, lineHeight: 15, paddingVertical: 16 },
  modalTitle: { color: ADMIN_COLORS.ink, fontSize: 16, fontWeight: "800", marginBottom: 8 },
  passwordForm: { gap: 6, minWidth: 280 },
  footnote: { color: "#8B999D", fontSize: 10, paddingTop: 15 },
});
