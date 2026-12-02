import { Activity, ArrowRight, Clock3, History, Radio, UsersRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AdminCard, AdminPage, DemoBadge, EmptyState, ErrorBanner, LoadingState, PageIntro } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getDashboardStats } from "@/features/admin/api/dashboard.api";
import { useAdminDataStore } from "@/features/admin/store/admin.store";
import type { DashboardStats } from "@/features/admin/types";
import { formatDate } from "@/features/admin/utils/dateUtils";

const emptyStats: DashboardStats = { totalUsers: 0, activeUsers: 0, trackingUsers: 0, totalSessions: null };

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dataVersion = useAdminDataStore((state) => state.dataVersion);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return undefined;
      setLoading(true);
      setError(null);
      return getDashboardStats();
    }).then((next) => {
      if (active && next) setStats(next);
    }).catch((loadError: unknown) => {
      if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard data.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [dataVersion]);
  const cards = [
    { label: "Total users", value: stats.totalUsers, icon: UsersRound, tone: ADMIN_COLORS.blue, detail: "From the users endpoint" },
    { label: "Active users", value: stats.activeUsers, icon: Activity, tone: ADMIN_COLORS.green, detail: "Active accounts from backend" },
    { label: "Currently tracking", value: stats.trackingUsers, icon: Radio, tone: ADMIN_COLORS.orange, detail: "Latest location records" },
    { label: "Total sessions", value: stats.totalSessions, icon: History, tone: ADMIN_COLORS.purple, detail: "Session endpoint unavailable" },
  ];

  return <AdminPage><ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}>
    <PageIntro eyebrow="Overview" title="Welcome back, Administrator" description="A summary of the latest backend user and location data." right={<View style={styles.today}><Clock3 size={15} color="#7B8C9A" /><Text style={styles.todayText}>{formatDate(new Date().toISOString().slice(0, 10))}</Text><DemoBadge label="Live API" /></View>} />{error ? <ErrorBanner message={error} /> : null}
    <View style={styles.statsGrid}>{cards.map(({ label, value, icon: Icon, tone, detail }) => <AdminCard key={label} style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: `${tone}18` }]}><Icon size={18} color={tone} /></View><View style={{ flex: 1 }}><Text style={styles.statLabel}>{label}</Text><Text style={styles.statValue}>{loading ? "—" : value ?? "N/A"}</Text><Text style={styles.statDetail}>{detail}</Text></View></AdminCard>)}</View>
    <View style={styles.columns}>
      <AdminCard style={styles.panel}><View style={styles.panelHeading}><View><Text style={adminStyles.sectionTitle}>Latest location activity</Text><Text style={adminStyles.sectionSubtitle}>Inspect current user locations on the map</Text></View><Pressable onPress={() => router.push("/admin/live-tracking")} style={styles.panelLink}><Text style={styles.panelLinkText}>View live tracking</Text><ArrowRight size={14} color={ADMIN_COLORS.blue} /></Pressable></View>{loading ? <LoadingState label="Loading backend data" /> : <EmptyState title="Open Live Tracking" description="The supplied API provides latest locations but no activity feed endpoint." />}</AdminCard>
      <AdminCard style={styles.panel}><View style={styles.panelHeading}><View><Text style={adminStyles.sectionTitle}>Tracking sessions</Text><Text style={adminStyles.sectionSubtitle}>Session endpoints are not included in the current API collection</Text></View><Pressable onPress={() => router.push("/admin/sessions")} style={styles.panelLink}><Text style={styles.panelLinkText}>View sessions</Text><ArrowRight size={14} color={ADMIN_COLORS.blue} /></Pressable></View><EmptyState title="Session data unavailable" description="Add the session API contract to enable this module." /></AdminCard>
    </View>
    <AdminCard style={styles.quick}><View><Text style={adminStyles.eyebrow}>Quick access</Text><Text style={styles.quickTitle}>Choose a workspace</Text></View><View style={styles.quickActions}><Pressable onPress={() => router.push("/admin/live-tracking")} style={styles.quickAction}><View style={[styles.quickIcon, { backgroundColor: "#EAF8F2" }]}><Radio size={17} color={ADMIN_COLORS.green} /></View><View style={{ flex: 1 }}><Text style={styles.activityName}>Live Tracking</Text><Text style={styles.activityText}>See current backend locations</Text></View><ArrowRight size={15} color={ADMIN_COLORS.blue} /></Pressable><Pressable onPress={() => router.push("/admin/history")} style={styles.quickAction}><View style={[styles.quickIcon, { backgroundColor: "#F2EEFF" }]}><History size={17} color={ADMIN_COLORS.purple} /></View><View style={{ flex: 1 }}><Text style={styles.activityName}>Tracking History</Text><Text style={styles.activityText}>Explore backend GPS records</Text></View><ArrowRight size={15} color={ADMIN_COLORS.blue} /></Pressable></View></AdminCard>
    <View style={styles.note}><View style={styles.noteDot} /><Text style={styles.noteStrong}>Backend data</Text><Text style={styles.noteText}>Values are loaded from the supplied users, latest-location, and history APIs.</Text></View>
  </ScrollView></AdminPage>;
}

const styles = StyleSheet.create({
  content: { maxWidth: 1280, width: "100%", alignSelf: "center" },
  today: { alignItems: "flex-end", gap: 8 },
  todayText: { color: "#7B8C9A", fontSize: 11 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 16 },
  statCard: { flex: 1, minWidth: 205, padding: 16, flexDirection: "row", gap: 12, minHeight: 106 },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  statLabel: { color: "#7B8C9A", fontSize: 11 },
  statValue: { color: "#1A2D42", fontSize: 25, fontWeight: "800", marginTop: 5 },
  statDetail: { color: "#97A5B0", fontSize: 9, marginTop: 4 },
  columns: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  panel: { flex: 1, minWidth: 300, padding: 16, minHeight: 230 },
  panelHeading: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 12 },
  panelLink: { flexDirection: "row", gap: 5, alignItems: "center", padding: 3 },
  panelLinkText: { color: ADMIN_COLORS.blue, fontSize: 10, fontWeight: "800" },
  quick: { marginTop: 15, padding: 16 },
  quickTitle: { color: "#1B2E43", fontSize: 18, fontWeight: "800", marginTop: 5 },
  quickActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 13 },
  quickAction: { flex: 1, minWidth: 240, minHeight: 58, flexDirection: "row", alignItems: "center", gap: 10, padding: 10, borderRadius: 8, backgroundColor: "#FBFCFC", borderWidth: 1, borderColor: "#EDF1F1" },
  quickIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  activityName: { color: "#40586C", fontSize: 11, fontWeight: "800" },
  activityText: { color: "#96A3AD", fontSize: 9, marginTop: 3 },
  note: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 7, paddingTop: 15 },
  noteDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ADMIN_COLORS.green },
  noteStrong: { color: "#40586C", fontSize: 10, fontWeight: "800" },
  noteText: { color: "#8B999D", fontSize: 10 },
});
