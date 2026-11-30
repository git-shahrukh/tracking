import { ArrowRight, Eye, Filter, Mail, MapPinned, Search, X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AdminButton, AdminCard, AdminInput, AdminModal, AdminPage, EmptyState, LoadingState, PageIntro, StatusPill } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getUsers } from "@/features/admin/api/users.api";
import type { AdminUser, UserStatus } from "@/features/admin/types";
import { formatDateTime } from "@/features/admin/utils/dateUtils";

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | UserStatus>("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const perPage = 5;
  useEffect(() => { getUsers().then(setUsers).finally(() => setLoading(false)); }, []);
  const rows = useMemo(() => users.filter((user) => `${user.name} ${user.email} ${user.id}`.toLowerCase().includes(query.toLowerCase()) && (status === "all" || user.status === status)), [users, query, status]);
  const pageCount = Math.max(1, Math.ceil(rows.length / perPage));
  const visible = rows.slice((page - 1) * perPage, page * perPage);
  const setFilter = (value: "all" | UserStatus) => { setStatus(value); setPage(1); };
  return <AdminPage><ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}><PageIntro eyebrow="Directory" title="Users" description="Review field team accounts and their latest activity." right={<Text style={styles.count}>{users.length} users</Text>} /><AdminCard style={styles.tablePanel}><View style={styles.toolbar}><View style={styles.search}><AdminInput value={query} onChangeText={(value) => { setQuery(value); setPage(1); }} placeholder="Search by name, email or ID" left={<Search size={16} color="#8F9DAA" />} accessibilityLabel="Search users" /></View><View style={styles.filterRow}><Filter size={15} color="#8F9DAA" />{(["all", "Active", "Away", "Offline"] as const).map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filterChip, status === item && styles.filterChipActive]}><Text style={[styles.filterText, status === item && styles.filterTextActive]}>{item === "all" ? "All statuses" : item}</Text></Pressable>)}</View></View>{loading ? <LoadingState label="Loading users" /> : !visible.length ? <EmptyState title="No users match your filters" /> : <View>{visible.map((user) => <View style={styles.row} key={user.id}><View style={styles.userCell}><View style={styles.avatar}><Text style={styles.avatarText}>{user.name.charAt(0)}</Text></View><View style={{ flex: 1 }}><Text style={styles.name}>{user.name}</Text><Text style={styles.email}>{user.email}</Text></View></View><Text style={styles.id}>{user.id}</Text><StatusPill label={user.status} tone={user.status === "Active" ? "green" : user.status === "Away" ? "orange" : "red"} /><Text style={styles.lastActive}>{formatDateTime(user.lastActiveAt)}</Text><View style={styles.actions}><Pressable onPress={() => setSelected(user)} style={styles.iconAction}><Eye size={15} color={ADMIN_COLORS.blue} /></Pressable><Pressable onPress={() => router.push({ pathname: "/admin/history", params: { userId: user.id } })} style={styles.iconAction}><MapPinned size={15} color={ADMIN_COLORS.teal} /></Pressable></View></View>)}</View>}<View style={styles.footer}><Text style={styles.footerText}>Showing {rows.length ? (page - 1) * perPage + 1 : 0}–{Math.min(page * perPage, rows.length)} of {rows.length}</Text><View style={styles.pagination}><AdminButton compact label="Previous" variant="secondary" disabled={page === 1} onPress={() => setPage((value) => value - 1)} /><Text style={styles.footerText}>Page {page} of {pageCount}</Text><AdminButton compact label="Next" variant="secondary" disabled={page >= pageCount} onPress={() => setPage((value) => value + 1)} /></View></View></AdminCard><Text style={styles.footnote}>User creation, deletion, and modification are unavailable until backend contracts are connected.</Text></ScrollView><AdminModal visible={Boolean(selected)} onClose={() => setSelected(null)}>{selected && <View><View style={styles.modalHeading}><View style={styles.userCell}><View style={[styles.avatar, styles.avatarLarge]}><Text style={styles.avatarText}>{selected.name.charAt(0)}</Text></View><View><Text style={styles.modalTitle}>{selected.name}</Text><Text style={styles.email}>{selected.id}</Text></View></View><Pressable onPress={() => setSelected(null)}><X size={18} color={ADMIN_COLORS.muted} /></Pressable></View><View style={styles.detail}><Text style={styles.detailLabel}>Email</Text><View style={styles.detailValueRow}><Mail size={14} color={ADMIN_COLORS.teal} /><Text style={styles.detailValue}>{selected.email}</Text></View><Text style={styles.detailLabel}>Status</Text><StatusPill label={selected.status} tone={selected.status === "Active" ? "green" : selected.status === "Away" ? "orange" : "red"} /><Text style={styles.detailLabel}>Workspace role</Text><Text style={styles.detailValue}>{selected.role}</Text></View><AdminButton label="View tracking history" icon={<ArrowRight size={15} color={ADMIN_COLORS.white} />} onPress={() => { setSelected(null); router.push({ pathname: "/admin/history", params: { userId: selected.id } }); }} /></View>}</AdminModal></AdminPage>;
}

const styles = StyleSheet.create({
  content: { maxWidth: 1280, width: "100%", alignSelf: "center" },
  count: { color: "#788898", fontSize: 11, fontWeight: "800" },
  tablePanel: { padding: 16 },
  toolbar: { gap: 12, marginBottom: 10 },
  search: { maxWidth: 480 },
  filterRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  filterChip: { borderWidth: 1, borderColor: ADMIN_COLORS.line, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7 },
  filterChipActive: { backgroundColor: ADMIN_COLORS.softBlue, borderColor: "#CBD8F4" },
  filterText: { color: "#7E8D99", fontSize: 10, fontWeight: "700" },
  filterTextActive: { color: ADMIN_COLORS.blue },
  row: { minHeight: 66, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: "#EDF1F1" },
  userCell: { flex: 1, minWidth: 190, flexDirection: "row", alignItems: "center", gap: 9 },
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
  modalHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  modalTitle: { color: ADMIN_COLORS.ink, fontSize: 16, fontWeight: "800" },
  detail: { gap: 9, marginBottom: 20 },
  detailLabel: { color: "#8A999E", fontSize: 10, marginTop: 4 },
  detailValueRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  detailValue: { color: ADMIN_COLORS.ink, fontSize: 12, fontWeight: "700" },
});
