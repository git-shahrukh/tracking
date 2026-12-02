import { CalendarDays, Eye, Filter, MapPinned, Search, X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AdminDateRangePicker } from "@/components/admin/tracking/AdminDateRangePicker";
import { AdminUserSelect } from "@/components/admin/tracking/AdminUserSelect";
import { AdminButton, AdminCard, AdminInput, AdminModal, AdminPage, EmptyState, ErrorBanner, LoadingState, PageIntro, StatusPill } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getSessions } from "@/features/admin/api/sessions.api";
import { getUsers } from "@/features/admin/api/users.api";
import type { AdminUser, TrackingSession } from "@/features/admin/types";
import { daysAgoDate, formatDateTime, toDateInputValue } from "@/features/admin/utils/dateUtils";

function formatDuration(minutes: number) { return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`; }

export default function AdminSessionsScreen() {
  const [sessions, setSessions] = useState<TrackingSession[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState("all");
  const [status, setStatus] = useState("all");
  const [dateRange, setDateRange] = useState({ fromDate: daysAgoDate(30), toDate: toDateInputValue() });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<TrackingSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const perPage = 7;

  useEffect(() => { getUsers().then(setUsers).catch(() => setError("Unable to load users from the backend.")); }, []);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return null;
      setLoading(true);
      setError(null);
      return getSessions({ search, userId, status, ...dateRange });
    }).then((next) => {
      if (!active) return;
      if (!next) return;
      setSessions(next);
      setPage(1);
    }).catch((loadError: unknown) => {
      if (active) {
        setSessions([]);
        setError(loadError instanceof Error ? loadError.message : "Tracking sessions are unavailable.");
      }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, userId, status, dateRange]);
  const pageCount = Math.max(1, Math.ceil(sessions.length / perPage));
  const visible = useMemo(() => sessions.slice((page - 1) * perPage, page * perPage), [sessions, page]);
  const change = (callback: () => void) => { setPage(1); callback(); };
  const openMap = (session: TrackingSession) => router.push({ pathname: "/admin/history", params: { sessionId: session.id } });

  return <AdminPage><ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}><PageIntro eyebrow="Operations" title="Sessions" description="Browse tracking sessions when the backend session contract is available." right={<Text style={styles.count}>{sessions.length} sessions</Text>} />{error ? <ErrorBanner message={error} /> : null}<AdminCard style={styles.panel}><View style={styles.toolbar}><View style={styles.search}><AdminInput value={search} onChangeText={(value) => change(() => setSearch(value))} placeholder="Search session ID or user" left={<Search size={16} color="#8F9DAA" />} /></View><View style={styles.userFilter}><Filter size={15} color="#8F9DAA" /><AdminUserSelect users={users} selectedIds={userId === "all" ? [] : [userId]} onChange={(ids) => change(() => setUserId(ids.length === users.length ? "all" : ids[0] ?? "all"))} /></View><View style={styles.statusFilters}>{(["all", "Completed", "Active"] as const).map((item) => <Pressable key={item} onPress={() => change(() => setStatus(item))} style={[styles.filterChip, status === item && styles.filterChipActive]}><Text style={[styles.filterText, status === item && styles.filterTextActive]}>{item === "all" ? "All statuses" : item}</Text></Pressable>)}</View></View><View style={styles.dateRow}><CalendarDays size={15} color="#8F9DAA" /><AdminDateRangePicker fromDate={dateRange.fromDate} toDate={dateRange.toDate} onChange={(field, value) => change(() => setDateRange((current) => ({ ...current, [field]: value })))} onRangeChange={(fromDate, toDate) => change(() => setDateRange({ fromDate, toDate }))} /></View>{loading ? <LoadingState label="Loading sessions" /> : !visible.length ? <EmptyState title="No session data available" description="The supplied backend collection does not include session endpoints." /> : <View>{visible.map((session) => <View key={session.id} style={styles.row}><View style={styles.sessionMain}><View style={styles.sessionIcon}><MapPinned size={15} color={ADMIN_COLORS.blue} /></View><View style={{ flex: 1 }}><Text style={styles.sessionId}>{session.id}</Text><Text style={styles.userName}>{session.userName}</Text></View></View><View style={styles.metric}><Text style={styles.metricLabel}>Timeline</Text><Text style={styles.metricValue}>{formatDateTime(session.startAt)} – {formatDateTime(session.endAt)}</Text></View><View style={styles.metric}><Text style={styles.metricLabel}>Duration / distance</Text><Text style={styles.metricValue}>{formatDuration(session.durationMinutes)} · {session.estimatedDistanceKm.toFixed(1)} km</Text></View><View style={styles.metric}><Text style={styles.metricLabel}>Points</Text><Text style={styles.metricValue}>{session.locationPoints}</Text></View><StatusPill label={session.status} tone={session.status === "Active" ? "green" : "purple"} /><View style={styles.actions}><Pressable onPress={() => setSelected(session)} style={styles.iconAction}><Eye size={15} color={ADMIN_COLORS.blue} /></Pressable><Pressable onPress={() => openMap(session)} style={styles.iconAction}><MapPinned size={15} color={ADMIN_COLORS.teal} /></Pressable></View></View>)}</View>}<View style={styles.footer}><Text style={styles.footerText}>Showing {sessions.length ? (page - 1) * perPage + 1 : 0}–{Math.min(page * perPage, sessions.length)} of {sessions.length}</Text><View style={styles.pagination}><AdminButton compact label="Previous" variant="secondary" disabled={page === 1} onPress={() => setPage((value) => value - 1)} /><Text style={styles.footerText}>Page {page} of {pageCount}</Text><AdminButton compact label="Next" variant="secondary" disabled={page >= pageCount} onPress={() => setPage((value) => value + 1)} /></View></View></AdminCard><Text style={styles.footnote}>Session data is unavailable until session endpoints are supplied.</Text></ScrollView><AdminModal visible={Boolean(selected)} onClose={() => setSelected(null)}>{selected && <View><View style={styles.modalHeading}><View><Text style={styles.modalTitle}>Session details</Text><Text style={styles.sessionId}>{selected.id}</Text></View><Pressable onPress={() => setSelected(null)}><X size={18} color={ADMIN_COLORS.muted} /></Pressable></View><View style={styles.detail}><Text style={styles.metricLabel}>User</Text><Text style={styles.metricValue}>{selected.userName}</Text><Text style={styles.metricLabel}>Timeline</Text><Text style={styles.metricValue}>{formatDateTime(selected.startAt)} – {formatDateTime(selected.endAt)}</Text><Text style={styles.metricLabel}>Distance / points</Text><Text style={styles.metricValue}>{selected.estimatedDistanceKm.toFixed(1)} km · {selected.locationPoints} points</Text></View><AdminButton label="View on map" icon={<MapPinned size={15} color={ADMIN_COLORS.white} />} onPress={() => { setSelected(null); openMap(selected); }} /></View>}</AdminModal></AdminPage>;
}

const styles = StyleSheet.create({
  content: { maxWidth: 1280, width: "100%", alignSelf: "center" },
  count: { color: "#788898", fontSize: 11, fontWeight: "800" },
  panel: { padding: 16 },
  toolbar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 9, marginBottom: 10 },
  search: { flex: 1, minWidth: 230, maxWidth: 420 },
  userFilter: { minHeight: 40, paddingHorizontal: 10, borderWidth: 1, borderColor: ADMIN_COLORS.line, borderRadius: 7, flexDirection: "row", alignItems: "center", gap: 6 },
  statusFilters: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  filterChip: { borderWidth: 1, borderColor: ADMIN_COLORS.line, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 7 },
  filterChipActive: { backgroundColor: ADMIN_COLORS.softBlue, borderColor: "#CBD8F4" },
  filterText: { color: "#7E8D99", fontSize: 10, fontWeight: "700" },
  filterTextActive: { color: ADMIN_COLORS.blue },
  dateRow: { borderTopWidth: 1, borderTopColor: "#EDF1F1", paddingTop: 12, flexDirection: "row", alignItems: "flex-start", gap: 8 },
  row: { minHeight: 76, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#EDF1F1" },
  sessionMain: { flex: 1, minWidth: 170, flexDirection: "row", alignItems: "center", gap: 9 },
  sessionIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: "#EAF0FF", alignItems: "center", justifyContent: "center" },
  sessionId: { color: ADMIN_COLORS.ink, fontSize: 10, fontWeight: "800" },
  userName: { color: "#7B8C9A", fontSize: 10, marginTop: 3 },
  metric: { minWidth: 120, maxWidth: 190 },
  metricLabel: { color: "#8A999E", fontSize: 9, marginBottom: 4 },
  metricValue: { color: ADMIN_COLORS.ink, fontSize: 10, fontWeight: "700" },
  actions: { flexDirection: "row", gap: 5 },
  iconAction: { width: 31, height: 31, borderRadius: 7, backgroundColor: "#F7F9FF", alignItems: "center", justifyContent: "center" },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 14 },
  pagination: { flexDirection: "row", alignItems: "center", gap: 9 },
  footerText: { color: "#8B999D", fontSize: 10 },
  footnote: { color: "#8B999D", fontSize: 10, paddingTop: 15 },
  modalHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  modalTitle: { color: ADMIN_COLORS.ink, fontSize: 16, fontWeight: "800", marginBottom: 5 },
  detail: { gap: 8, marginBottom: 20 },
});
