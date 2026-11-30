import { Activity, ArrowRight, Clock3, History, MapPinned, Radio, UsersRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AdminCard, AdminPage, DemoBadge, EmptyState, LoadingState, PageIntro } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getDashboardStats } from "@/features/admin/api/dashboard.api";
import { getSessions } from "@/features/admin/api/sessions.api";
import type { DashboardStats, TrackingSession } from "@/features/admin/types";
import { formatDate, formatDateTime } from "@/features/admin/utils/dateUtils";

const emptyStats: DashboardStats = { totalUsers: 0, activeUsers: 0, trackingUsers: 0, totalSessions: 0 };

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState(emptyStats);
  const [sessions, setSessions] = useState<TrackingSession[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { Promise.all([getDashboardStats(), getSessions()]).then(([nextStats, nextSessions]) => { setStats(nextStats); setSessions(nextSessions); }).finally(() => setLoading(false)); }, []);
  const cards = [{ label: "Total users", value: stats.totalUsers, icon: UsersRound, tone: ADMIN_COLORS.blue, detail: "Across your workspace" }, { label: "Active users", value: stats.activeUsers, icon: Activity, tone: ADMIN_COLORS.green, detail: "Active in last 24 hours" }, { label: "Currently tracking", value: stats.trackingUsers, icon: Radio, tone: ADMIN_COLORS.orange, detail: "Simulated live locations" }, { label: "Total sessions", value: stats.totalSessions, icon: History, tone: ADMIN_COLORS.purple, detail: "Historical route sessions" }];

  return <AdminPage><ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}><PageIntro eyebrow="Overview" title="Welcome back, Administrator" description="Here’s a quick view of your tracking operations today." right={<View style={styles.today}><Clock3 size={15} color="#7B8C9A" /><Text style={styles.todayText}>{formatDate(new Date().toISOString().slice(0, 10))}</Text><DemoBadge /></View>} /><View style={styles.statsGrid}>{cards.map(({ label, value, icon: Icon, tone, detail }) => <AdminCard key={label} style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: `${tone}18` }]}><Icon size={18} color={tone} /></View><View style={{ flex: 1 }}><Text style={styles.statLabel}>{label}</Text><Text style={styles.statValue}>{loading ? "—" : value}</Text><Text style={styles.statDetail}>{detail}</Text></View></AdminCard>)}</View><View style={styles.columns}><AdminCard style={styles.panel}><View style={styles.panelHeading}><View><Text style={adminStyles.sectionTitle}>Recent tracking activity</Text><Text style={adminStyles.sectionSubtitle}>Latest movement from your field team</Text></View><Pressable onPress={() => router.push("/admin/live-tracking")} style={styles.panelLink}><Text style={styles.panelLinkText}>View live tracking</Text><ArrowRight size={14} color={ADMIN_COLORS.blue} /></Pressable></View>{loading ? <LoadingState label="Loading activity" /> : sessions.length ? sessions.slice(0, 4).map((session) => <View key={session.id} style={styles.activityRow}><View style={styles.activityDot} /><View style={{ flex: 1 }}><Text style={styles.activityName}>{session.userName}</Text><Text style={styles.activityText}>completed a tracking session</Text></View><Text style={styles.activityTime}>{formatDateTime(session.endAt)}</Text></View>) : <EmptyState title="No recent tracking activity" />}</AdminCard><AdminCard style={styles.panel}><View style={styles.panelHeading}><View><Text style={adminStyles.sectionTitle}>Recent sessions</Text><Text style={adminStyles.sectionSubtitle}>Most recently recorded routes</Text></View><Pressable onPress={() => router.push("/admin/sessions")} style={styles.panelLink}><Text style={styles.panelLinkText}>View all</Text><ArrowRight size={14} color={ADMIN_COLORS.blue} /></Pressable></View>{sessions.slice(0, 3).map((session) => <Pressable key={session.id} onPress={() => router.push({ pathname: "/admin/history", params: { sessionId: session.id } })} style={styles.sessionRow}><View style={styles.sessionIcon}><MapPinned size={14} color={ADMIN_COLORS.blue} /></View><View style={{ flex: 1 }}><Text style={styles.activityName}>{session.userName}</Text><Text style={styles.activityText}>{session.locationPoints} points · {session.estimatedDistanceKm.toFixed(1)} km</Text></View><ArrowRight size={14} color={ADMIN_COLORS.blue} /></Pressable>)}</AdminCard></View><AdminCard style={styles.quick}><View><Text style={adminStyles.eyebrow}>Quick access</Text><Text style={styles.quickTitle}>Choose a workspace</Text></View><View style={styles.quickActions}><Pressable onPress={() => router.push("/admin/live-tracking")} style={styles.quickAction}><View style={[styles.quickIcon, { backgroundColor: "#EAF8F2" }]}><Radio size={17} color={ADMIN_COLORS.green} /></View><View style={{ flex: 1 }}><Text style={styles.activityName}>Live Tracking</Text><Text style={styles.activityText}>See simulated active locations</Text></View><ArrowRight size={15} color={ADMIN_COLORS.blue} /></Pressable><Pressable onPress={() => router.push("/admin/history")} style={styles.quickAction}><View style={[styles.quickIcon, { backgroundColor: "#F2EEFF" }]}><History size={17} color={ADMIN_COLORS.purple} /></View><View style={{ flex: 1 }}><Text style={styles.activityName}>Tracking History</Text><Text style={styles.activityText}>Explore recorded user routes</Text></View><ArrowRight size={15} color={ADMIN_COLORS.blue} /></Pressable></View></AdminCard><View style={styles.note}><View style={styles.noteDot} /><Text style={styles.noteStrong}>Demo mode active</Text><Text style={styles.noteText}>Statistics and activity above are based on synthetic Goa records.</Text></View></ScrollView></AdminPage>;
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
  activityRow: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 9, borderTopWidth: 1, borderTopColor: "#EDF1F1" },
  activityDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ADMIN_COLORS.green },
  activityName: { color: "#40586C", fontSize: 11, fontWeight: "800" },
  activityText: { color: "#96A3AD", fontSize: 9, marginTop: 3 },
  activityTime: { color: "#87969B", fontSize: 9, maxWidth: 95, textAlign: "right" },
  sessionRow: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: 9, borderTopWidth: 1, borderTopColor: "#EDF1F1" },
  sessionIcon: { width: 28, height: 28, borderRadius: 8, backgroundColor: "#EAF0FF", alignItems: "center", justifyContent: "center" },
  quick: { marginTop: 15, padding: 16 },
  quickTitle: { color: "#1B2E43", fontSize: 18, fontWeight: "800", marginTop: 5 },
  quickActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 13 },
  quickAction: { flex: 1, minWidth: 240, minHeight: 58, flexDirection: "row", alignItems: "center", gap: 10, padding: 10, borderRadius: 8, backgroundColor: "#FBFCFC", borderWidth: 1, borderColor: "#EDF1F1" },
  quickIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  note: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 7, paddingTop: 15 },
  noteDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ADMIN_COLORS.green },
  noteStrong: { color: "#40586C", fontSize: 10, fontWeight: "800" },
  noteText: { color: "#8B999D", fontSize: 10 },
});
