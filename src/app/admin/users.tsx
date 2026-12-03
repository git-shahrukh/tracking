import {
  ArrowRight,
  Eye,
  Filter,
  KeyRound,
  Mail,
  MapPinned,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminModal,
  AdminPage,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageIntro,
  StatusPill,
} from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getUsers } from "@/features/admin/api/users.api";
import { invalidateAdminData } from "@/features/admin/store/admin.store";
import type { AdminUser, UserStatus } from "@/features/admin/types";
import { userApi } from "@/features/users/api/user.api";
import { formatDateTime } from "@/features/admin/utils/dateUtils";

type ModalMode = "details" | "create" | "edit" | "password" | "delete" | null;

interface UserForm {
  name: string;
  email: string;
  password: string;
  currentPassword: string;
  newPassword: string;
}

const emptyForm: UserForm = {
  name: "",
  email: "",
  password: "",
  currentPassword: "",
  newPassword: "",
};

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "The request could not be completed. Check the API connection and try again.";
}

function statusTone(status: UserStatus): "green" | "orange" | "red" {
  return status === "Active" ? "green" : status === "Away" ? "orange" : "red";
}

export default function AdminUsersScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | UserStatus>("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const perPage = 5;

  const loadUsers = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);
    try {
      setError(null);
      setUsers(await getUsers());
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => active ? loadUsers() : undefined);
    return () => { active = false; };
  }, [loadUsers]);

  const rows = useMemo(
    () => users.filter((user) => `${user.name} ${user.email} ${user.id}`.toLowerCase().includes(query.toLowerCase()) && (status === "all" || user.status === status)),
    [users, query, status]
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / perPage));
  const visible = rows.slice((page - 1) * perPage, page * perPage);

  const closeModal = () => {
    if (saving) return;
    setModalMode(null);
    setFormError(null);
  };

  const openCreate = () => {
    setSelected(null);
    setForm(emptyForm);
    setFormError(null);
    setModalMode("create");
  };

  const openEdit = (user: AdminUser) => {
    setSelected(user);
    setForm({ ...emptyForm, name: user.name, email: user.email });
    setFormError(null);
    setModalMode("edit");
  };

  const openPassword = (user: AdminUser) => {
    setSelected(user);
    setForm(emptyForm);
    setFormError(null);
    setModalMode("password");
  };

  const submitForm = async () => {
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name || !email) {
      setFormError("Name and email are required.");
      return;
    }
    if (modalMode === "create" && form.password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }
    if (modalMode === "password" && (form.currentPassword.length === 0 || form.newPassword.length < 6)) {
      setFormError("Enter the current password and a new password of at least 6 characters.");
      return;
    }
    if (!selected && modalMode !== "create") return;

    try {
      setSaving(true);
      setFormError(null);
      if (modalMode === "create") await userApi.create({ name, email, password: form.password });
      if (modalMode === "edit" && selected) await userApi.update(selected.id, { name, email });
      if (modalMode === "password" && selected) {
        await userApi.updatePassword(selected.id, { currentPassword: form.currentPassword, newPassword: form.newPassword });
      }
      if (modalMode === "create" || modalMode === "edit") invalidateAdminData();
      closeModal();
      await loadUsers(true);
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (user: AdminUser) => {
    try {
      setError(null);
      await userApi.toggleStatus(user.id);
      invalidateAdminData();
      await loadUsers(true);
      setSelected(null);
      setModalMode(null);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const deleteUser = async () => {
    if (!selected) return;
    try {
      setSaving(true);
      setFormError(null);
      await userApi.remove(selected.id);
      invalidateAdminData();
      closeModal();
      await loadUsers(true);
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage>
      <ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}>
        <PageIntro
          eyebrow="Directory"
          title="Users"
          description="Manage field team accounts and their access to tracking."
          right={<AdminButton compact label="Add user" icon={<Plus size={15} color={ADMIN_COLORS.white} />} onPress={openCreate} />}
        />
        {error && <ErrorBanner message={error} />}
        <AdminCard style={styles.tablePanel}>
          <View style={styles.toolbar}>
            <View style={styles.search}>
              <AdminInput value={query} onChangeText={(value) => { setQuery(value); setPage(1); }} placeholder="Search by name, email or ID" left={<Search size={16} color="#8F9DAA" />} accessibilityLabel="Search users" />
            </View>
            <View style={styles.filterRow}>
              <Filter size={15} color="#8F9DAA" />
              {(["all", "Active", "Away", "Offline"] as const).map((item) => (
                <Pressable key={item} onPress={() => { setStatus(item); setPage(1); }} style={[styles.filterChip, status === item && styles.filterChipActive]}>
                  <Text style={[styles.filterText, status === item && styles.filterTextActive]}>{item === "all" ? "All statuses" : item}</Text>
                </Pressable>
              ))}
              <AdminButton compact variant="secondary" label={refreshing ? "Refreshing" : "Refresh"} disabled={refreshing} icon={<RefreshCw size={14} color={ADMIN_COLORS.teal} />} onPress={() => void loadUsers(true)} />
            </View>
          </View>
          {loading ? <LoadingState label="Loading users" /> : !visible.length ? <EmptyState title="No users match your filters" description={error ? "The list could not be loaded from the backend." : "Try changing the search or status filter."} /> : <View>{visible.map((user) => {
            const actions = <View style={styles.actions}>
              <Pressable onPress={() => { setSelected(user); setModalMode("details"); }} style={styles.iconAction} accessibilityLabel={`View ${user.name}`}><Eye size={15} color={ADMIN_COLORS.blue} /></Pressable>
              <Pressable onPress={() => router.push({ pathname: "/admin/history", params: { userId: user.id } })} style={styles.iconAction} accessibilityLabel={`View history for ${user.name}`}><MapPinned size={15} color={ADMIN_COLORS.teal} /></Pressable>
            </View>;

            return <View style={[styles.row, compact && styles.rowCompact]} key={user.id}>
              <View style={[styles.userCell, compact && styles.userCellCompact]}><View style={styles.avatar}><Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text></View><View style={{ flex: 1, minWidth: 0 }}><Text style={styles.name} numberOfLines={1}>{user.name}</Text><Text style={styles.email} numberOfLines={1}>{user.email}</Text></View></View>
              {compact ? <View style={styles.compactMeta}><Text style={styles.idCompact} numberOfLines={1}>{user.id.slice(0, 8)}…</Text><StatusPill label={user.status} tone={statusTone(user.status)} />{actions}</View> : <>
                <Text style={styles.id}>{user.id.slice(0, 8)}…</Text>
                <StatusPill label={user.status} tone={statusTone(user.status)} />
                <Text style={styles.lastActive}>{formatDateTime(user.lastActiveAt)}</Text>
                {actions}
              </>}
            </View>;
          })}</View>}
          <View style={styles.footer}><Text style={styles.footerText}>Showing {rows.length ? (page - 1) * perPage + 1 : 0}–{Math.min(page * perPage, rows.length)} of {rows.length}</Text><View style={styles.pagination}><AdminButton compact label="Previous" variant="secondary" disabled={page === 1} onPress={() => setPage((value) => value - 1)} /><Text style={styles.footerText}>Page {page} of {pageCount}</Text><AdminButton compact label="Next" variant="secondary" disabled={page >= pageCount} onPress={() => setPage((value) => value + 1)} /></View></View>
        </AdminCard>
        <Text style={styles.footnote}>Changes are sent to the live user-management API. A successful delete is a backend soft delete.</Text>
      </ScrollView>

      <AdminModal visible={modalMode === "details"} onClose={closeModal}>
        {selected && <View><ModalHeading title="User details" onClose={closeModal} /><View style={styles.userSummary}><View style={[styles.avatar, styles.avatarLarge]}><Text style={styles.avatarText}>{selected.name.charAt(0).toUpperCase()}</Text></View><View><Text style={styles.modalTitle}>{selected.name}</Text><Text style={styles.email}>{selected.id}</Text></View></View><View style={styles.detail}><Text style={styles.detailLabel}>Email</Text><View style={styles.detailValueRow}><Mail size={14} color={ADMIN_COLORS.teal} /><Text style={styles.detailValue}>{selected.email}</Text></View><Text style={styles.detailLabel}>Status</Text><StatusPill label={selected.status} tone={statusTone(selected.status)} /><Text style={styles.detailLabel}>Workspace role</Text><Text style={styles.detailValue}>{selected.role}</Text></View><View style={styles.modalActions}><AdminButton compact variant="secondary" label="Edit" icon={<Pencil size={14} color={ADMIN_COLORS.teal} />} onPress={() => openEdit(selected)} /><AdminButton compact variant="secondary" label="Password" icon={<KeyRound size={14} color={ADMIN_COLORS.teal} />} onPress={() => openPassword(selected)} /><AdminButton compact variant="secondary" label={selected.status === "Active" ? "Deactivate" : "Activate"} icon={<Power size={14} color={ADMIN_COLORS.teal} />} onPress={() => void toggleStatus(selected)} /></View><View style={styles.modalActions}><AdminButton compact variant="danger" label="Delete user" icon={<Trash2 size={14} color={ADMIN_COLORS.red} />} onPress={() => setModalMode("delete")} /><AdminButton compact label="View history" icon={<ArrowRight size={14} color={ADMIN_COLORS.white} />} onPress={() => { closeModal(); router.push({ pathname: "/admin/history", params: { userId: selected.id } }); }} /></View></View>}
      </AdminModal>

      <AdminModal visible={modalMode === "create" || modalMode === "edit" || modalMode === "password"} onClose={closeModal}>
        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingBottom: 8 }}><ModalHeading title={modalMode === "create" ? "Add user" : modalMode === "edit" ? "Edit user" : "Change user password"} onClose={closeModal} />
          {modalMode === "password" ? <View style={styles.form}><Text style={styles.formHint}>The backend requires the user’s current password before accepting a new one.</Text><Field label="Current password" value={form.currentPassword} onChangeText={(value) => setForm((current) => ({ ...current, currentPassword: value }))} secure /><Field label="New password" value={form.newPassword} onChangeText={(value) => setForm((current) => ({ ...current, newPassword: value }))} secure /></View> : <View style={styles.form}><Field label="Name" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} /><Field label="Email" value={form.email} onChangeText={(value) => setForm((current) => ({ ...current, email: value }))} keyboardType="email-address" />{modalMode === "create" && <Field label="Password" value={form.password} onChangeText={(value) => setForm((current) => ({ ...current, password: value }))} secure />}</View>}
          {formError && <ErrorBanner message={formError} />}<View style={styles.modalFooter}><AdminButton variant="secondary" label="Cancel" disabled={saving} onPress={closeModal} /><AdminButton label={saving ? "Saving" : modalMode === "password" ? "Update password" : modalMode === "edit" ? "Save changes" : "Create user"} disabled={saving} onPress={() => void submitForm()} /></View>
        </ScrollView>
      </AdminModal>

      <AdminModal visible={modalMode === "delete"} onClose={closeModal}><ModalHeading title="Delete user" onClose={closeModal} /><Text style={styles.confirmText}>Delete {selected?.name ?? "this user"}? The backend documents this as a soft delete.</Text>{formError && <ErrorBanner message={formError} />}<View style={styles.modalFooter}><AdminButton variant="secondary" label="Cancel" disabled={saving} onPress={closeModal} /><AdminButton variant="danger" label={saving ? "Deleting" : "Delete user"} disabled={saving} onPress={() => void deleteUser()} /></View></AdminModal>
    </AdminPage>
  );
}

function ModalHeading({ title, onClose }: { title: string; onClose: () => void }) {
  return <View style={styles.modalHeading}><Text style={styles.modalTitle}>{title}</Text><Pressable onPress={onClose} accessibilityLabel="Close"><X size={18} color={ADMIN_COLORS.muted} /></Pressable></View>;
}

function Field({ label, value, onChangeText, keyboardType = "default", secure = false }: { label: string; value: string; onChangeText: (value: string) => void; keyboardType?: "default" | "email-address" | "numeric"; secure?: boolean }) {
  return <View style={styles.field}><Text style={styles.detailLabel}>{label}</Text><AdminInput value={value} onChangeText={onChangeText} keyboardType={keyboardType} secureTextEntry={secure} accessibilityLabel={label} /></View>;
}

const styles = StyleSheet.create({
  content: { maxWidth: 1280, width: "100%", alignSelf: "center" },
  tablePanel: { padding: 16 },
  toolbar: { gap: 12, marginBottom: 10 },
  search: { maxWidth: 480 },
  filterRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  filterChip: { borderWidth: 1, borderColor: ADMIN_COLORS.line, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7 },
  filterChipActive: { backgroundColor: ADMIN_COLORS.softBlue, borderColor: "#CBD8F4" },
  filterText: { color: "#7E8D99", fontSize: 10, fontWeight: "700" },
  filterTextActive: { color: ADMIN_COLORS.blue },
  row: { minHeight: 66, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: "#EDF1F1" },
  rowCompact: { flexWrap: "wrap", gap: 7, paddingVertical: 10 },
  userCell: { flex: 1, minWidth: 190, flexDirection: "row", alignItems: "center", gap: 9 },
  userCellCompact: { flexBasis: "100%", minWidth: 0 },
  compactMeta: { width: "100%", flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 39 },
  idCompact: { flex: 1, color: ADMIN_COLORS.ink, fontSize: 9, minWidth: 0 },
  userSummary: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 20 },
  avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#EAF0FF", alignItems: "center", justifyContent: "center" },
  avatarLarge: { width: 42, height: 42, borderRadius: 21 },
  avatarText: { color: ADMIN_COLORS.blue, fontSize: 12, fontWeight: "800" },
  name: { color: "#40586C", fontSize: 11, fontWeight: "800" },
  email: { color: "#96A3AD", fontSize: 9, marginTop: 3 },
  id: { color: ADMIN_COLORS.ink, fontSize: 10, width: 90 },
  lastActive: { color: "#87969B", fontSize: 9, width: 110 },
  actions: { flexDirection: "row", gap: 5 },
  iconAction: { width: 31, height: 31, borderRadius: 7, backgroundColor: "#F7F9FF", alignItems: "center", justifyContent: "center" },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 14 },
  pagination: { flexDirection: "row", alignItems: "center", gap: 9 },
  footerText: { color: "#8B999D", fontSize: 10 },
  footnote: { color: "#8B999D", fontSize: 10, paddingTop: 15 },
  modalHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  modalTitle: { color: ADMIN_COLORS.ink, fontSize: 16, fontWeight: "800" },
  detail: { gap: 9, marginBottom: 20 },
  detailLabel: { color: "#8A999E", fontSize: 10, marginTop: 4 },
  detailValueRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  detailValue: { color: ADMIN_COLORS.ink, fontSize: 12, fontWeight: "700" },
  modalActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 9 },
  form: { gap: 10, minWidth: 280 },
  field: { gap: 4 },
  formHint: { color: ADMIN_COLORS.muted, fontSize: 11, lineHeight: 17, marginBottom: 4 },
  modalFooter: { flexDirection: "row", justifyContent: "flex-end", gap: 9, marginTop: 20 },
  confirmText: { color: ADMIN_COLORS.ink, fontSize: 12, lineHeight: 18, maxWidth: 360 },
});
