import { AlertTriangle, Map as MapIcon, Pause, Play, RotateCcw, X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AdminMap } from "@/components/admin/map/AdminMap";
import { AdminMapLegend } from "@/components/admin/tracking/AdminMapLegend";
import { AdminTrackingFilters } from "@/components/admin/tracking/AdminTrackingFilters";
import { AdminTrackingSummary } from "@/components/admin/tracking/AdminTrackingSummary";
import { AdminButton, AdminCard, AdminPage, DemoBadge, EmptyState, ErrorBanner, LoadingState, PageIntro } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getSessionById } from "@/features/admin/api/sessions.api";
import { getUsers } from "@/features/admin/api/users.api";
import { useAdminTracking } from "@/features/admin/hooks/useTracking";
import type { AdminUser, TrackingFilters } from "@/features/admin/types";
import { dateKey, daysAgoDate, toDateInputValue } from "@/features/admin/utils/dateUtils";
import { makeRoutes, summarize } from "@/features/admin/utils/mapUtils";

const defaultFilters = (userIds: string[] = []) => ({ userIds, fromDate: daysAgoDate(6), toDate: toDateInputValue() });

export default function AdminHistoryScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const { userId, sessionId } = useLocalSearchParams<{ userId?: string; sessionId?: string }>();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [filters, setFilters] = useState<TrackingFilters>(defaultFilters());
  const [appliedFilters, setAppliedFilters] = useState<TrackingFilters>(defaultFilters());
  const [visibleIds, setVisibleIds] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackIndex, setPlaybackIndex] = useState(0);
  const [userError, setUserError] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const { records, loading, error, hasApplied, applyFilters, reset } = useAdminTracking();

  useEffect(() => { getUsers().then((next) => { setUsers(next); setFilters((current) => current.userIds.length ? current : defaultFilters(next.slice(0, 2).map((user) => user.id))); }).catch(() => setUserError("Unable to load users from the backend.")); }, []);
  useEffect(() => { if (!userId || !users.length || sessionId) return; const next = defaultFilters([userId]); queueMicrotask(() => { setFilters(next); setAppliedFilters(next); setVisibleIds(next.userIds); setIsOpen(true); void applyFilters(next); }); }, [userId, users, sessionId, applyFilters]);
  useEffect(() => {
    if (!sessionId || !users.length) return;
    let active = true;
    void getSessionById(sessionId).then((session) => {
      if (!active) return;
      if (!session) { setSessionNotice("The selected session could not be found."); return; }
      const next: TrackingFilters = { userIds: [session.userId], fromDate: dateKey(session.startAt), toDate: dateKey(session.endAt) };
      setFilters(next); setAppliedFilters(next); setVisibleIds(next.userIds); setIsOpen(true); setSessionNotice(`Viewing session ${session.id}`); void applyFilters(next);
    }).catch((sessionError: unknown) => {
      if (active) setSessionNotice(sessionError instanceof Error ? sessionError.message : "Session details are unavailable.");
    });
    return () => { active = false; };
  }, [sessionId, users, applyFilters]);

  const recordsForView = useMemo(() => sessionId ? records.filter((record) => record.sessionId === sessionId) : records, [records, sessionId]);
  const selectedUsers = useMemo(() => users.filter((user) => appliedFilters.userIds.includes(user.id)), [users, appliedFilters.userIds]);
  const routes = useMemo(() => makeRoutes(recordsForView, selectedUsers), [recordsForView, selectedUsers]);
  const playbackRoute = routes.find((route) => visibleIds.includes(route.user.id) && route.segments.some((segment) => segment.points.length > 1));
  const playbackPoints = useMemo(() => playbackRoute?.segments.flatMap((segment) => segment.points) ?? [], [playbackRoute]);
  const summary = useMemo(() => summarize(recordsForView, selectedUsers.length), [recordsForView, selectedUsers.length]);
  const apply = async () => { setSessionNotice(null); setVisibleIds(filters.userIds); setAppliedFilters({ ...filters }); await applyFilters(filters); };
  const openHistory = () => { const next = filters.userIds.length ? filters : defaultFilters(users.slice(0, 2).map((user) => user.id)); setIsOpen(true); setFilters(next); if (next.userIds.length) { setAppliedFilters({ ...next }); setVisibleIds(next.userIds); void applyFilters(next); } };
  const resetFilters = () => { const next = defaultFilters(users.slice(0, 2).map((user) => user.id)); setFilters(next); setAppliedFilters(next); setVisibleIds([]); setSessionNotice(null); reset(); };
  const close = () => { setIsOpen(false); setSessionNotice(null); setVisibleIds([]); reset(); };
  const toggleRoute = (id: string) => setVisibleIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);

  useEffect(() => { setIsPlaying(false); setPlaybackIndex(0); }, [playbackRoute?.user.id, playbackPoints.length]);
  useEffect(() => {
    if (!isPlaying || playbackPoints.length < 2) return;
    const interval = setInterval(() => setPlaybackIndex((current) => Math.min(current + 0.05, playbackPoints.length - 1)), 33);
    return () => clearInterval(interval);
  }, [isPlaying, playbackPoints.length]);
  useEffect(() => { if (isPlaying && playbackIndex >= playbackPoints.length - 1) setIsPlaying(false); }, [isPlaying, playbackIndex, playbackPoints.length]);

  return <AdminPage><ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}><PageIntro eyebrow="Location intelligence" title="Tracking History" description={isOpen ? "Filter recorded movement and inspect each GPS point on the map." : "Review historical GPS movement across your field team with filters, route sessions, and detailed location records."} />{!isOpen ? <AdminCard style={[styles.hero, compact && styles.heroCompact]}><View style={[styles.heroCopy, compact && styles.heroCopyCompact]}><Text style={adminStyles.eyebrow}>Location intelligence</Text><Text style={styles.heroTitle}>Tracking History</Text><Text style={adminStyles.subtitle}>Review historical GPS movement across your field team with filters, route sessions, and detailed location records.</Text><AdminButton label="View Tracking History" icon={<MapIcon size={17} color={ADMIN_COLORS.white} />} onPress={openHistory} /></View><View style={[styles.heroArt, compact && styles.heroArtCompact]}><View style={styles.ringA} /><View style={styles.ringB} /><View style={styles.pin}><MapIcon size={18} color={ADMIN_COLORS.teal} /></View><Text style={styles.heroLabel}>OpenStreetMap</Text></View></AdminCard> : <View><View style={styles.workspaceHeading}><View style={{ flex: 1 }}><PageIntro eyebrow="Location intelligence" title="Tracking History" description="Filter recorded movement and inspect each GPS point on the map." /></View><View style={styles.headingActions}><DemoBadge label="Live API" /><AdminButton compact label="Close view" variant="secondary" icon={<X size={14} color="#5D7077" />} onPress={close} /></View></View>{sessionNotice && <View style={styles.sessionNote}><View style={styles.sessionDot} /><Text style={styles.sessionText}>{sessionNotice}</Text></View>}{userError && <ErrorBanner message={userError} />}<AdminTrackingFilters users={users} filters={filters} onChange={setFilters} onApply={apply} onReset={resetFilters} disabled={loading || !users.length} /><View style={styles.mapHeader}><View><Text style={adminStyles.sectionTitle}>Travelled route</Text><Text style={adminStyles.sectionSubtitle}>Interactive OpenStreetMap · timestamps shown in Asia/Kolkata</Text></View><Text style={styles.mapMeta}>{hasApplied ? `${summary.totalPoints} valid points` : "Awaiting filters"}</Text></View><View style={styles.playbackControls}><AdminButton compact label={isPlaying ? "Pause" : "Play"} icon={isPlaying ? <Pause size={14} color={ADMIN_COLORS.blue} /> : <Play size={14} color={ADMIN_COLORS.blue} />} disabled={playbackPoints.length < 2} onPress={() => { if (isPlaying) setIsPlaying(false); else { if (playbackIndex >= playbackPoints.length - 1) setPlaybackIndex(0); setIsPlaying(true); } }} /><AdminButton compact label="Reset" variant="secondary" icon={<RotateCcw size={13} color={ADMIN_COLORS.teal} />} disabled={!playbackPoints.length} onPress={() => { setIsPlaying(false); setPlaybackIndex(0); }} />{playbackRoute && <Text style={styles.playbackLabel}>{playbackRoute.user.name} | {Math.floor(playbackIndex) + 1}/{playbackPoints.length}</Text>}</View><View style={styles.mapArea}><AdminMap height={520} routes={routes} visibleIds={visibleIds} onToggleRoute={toggleRoute} playbackPoints={playbackPoints} playbackIndex={playbackIndex} fitKey={`${visibleIds.join("|")}|${appliedFilters.fromDate}|${appliedFilters.toDate}|${sessionId ?? ""}`} /><AdminMapLegend routes={routes} visibleIds={visibleIds} onToggle={toggleRoute} />{loading && <View style={styles.overlay}><LoadingState label="Loading location history" /></View>}{!loading && !hasApplied && <View style={styles.overlay}><EmptyState title="Choose a person and apply filters" description="The map draws the travelled route from recorded GPS points." icon={<MapIcon size={22} color={ADMIN_COLORS.teal} />} /></View>}{!loading && hasApplied && !routes.some((route) => route.segments.length) && <View style={styles.overlay}><EmptyState title="No tracking records found" description="Try another date range or select a different user." icon={<MapIcon size={22} color={ADMIN_COLORS.teal} />} /></View>}</View>{summary.invalidPoints > 0 && <View style={styles.warning}><AlertTriangle size={16} color="#90601F" /><Text style={styles.warningText}>{summary.invalidPoints} record{summary.invalidPoints > 1 ? "s contain" : " contains"} invalid GPS coordinates and were excluded from the map and distance estimate.</Text></View>}{error && <ErrorBanner message={error} />}<AdminTrackingSummary summary={summary} /><Text style={styles.footer}>Records are loaded from the backend history endpoint. Estimated distance uses straight-line GPS measurements between continuous recording segments.</Text></View>}</ScrollView></AdminPage>;
}

const styles = StyleSheet.create({
  content: { maxWidth: 1280, width: "100%", alignSelf: "center" },
  hero: { minHeight: 285, padding: 28, flexDirection: "row", overflow: "hidden" },
  heroCompact: { minHeight: 0, padding: 20, flexDirection: "column", gap: 18 },
  heroCopy: { flex: 1, justifyContent: "center", maxWidth: 540, gap: 10 },
  heroCopyCompact: { width: "100%", maxWidth: "100%" },
  heroTitle: { color: "#1A2D42", fontSize: 27, fontWeight: "800", letterSpacing: -0.7 },
  heroArt: { width: 260, alignItems: "center", justifyContent: "center", position: "relative" },
  heroArtCompact: { width: "100%", height: 170 },
  ringA: { position: "absolute", width: 180, height: 180, borderRadius: 90, borderWidth: 1, borderColor: "#CFE5E1" },
  ringB: { position: "absolute", width: 122, height: 122, borderRadius: 61, borderWidth: 1, borderColor: "#9FD0C8" },
  pin: { width: 44, height: 44, borderRadius: 22, backgroundColor: ADMIN_COLORS.softTeal, alignItems: "center", justifyContent: "center" },
  heroLabel: { color: ADMIN_COLORS.teal, fontSize: 10, fontWeight: "800", marginTop: 12 },
  workspaceHeading: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  headingActions: { alignItems: "flex-end", gap: 8 },
  sessionNote: { flexDirection: "row", alignItems: "center", gap: 7, padding: 10, borderRadius: 7, backgroundColor: "#EAF8F2", borderWidth: 1, borderColor: "#CDEADE", marginBottom: 10 },
  sessionDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ADMIN_COLORS.green },
  sessionText: { color: "#2A8D6C", fontSize: 11, fontWeight: "700" },
  mapHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 11 },
  playbackControls: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: 8, paddingBottom: 10 },
  playbackLabel: { color: "#657B87", fontSize: 10, fontWeight: "700" },
  mapMeta: { color: "#6D7F84", fontSize: 10, fontWeight: "800" },
  mapArea: { minHeight: 520, position: "relative" },
  overlay: { position: "absolute", inset: 0, backgroundColor: "rgba(244,248,247,0.66)", alignItems: "center", justifyContent: "center" },
  warning: { marginTop: 10, borderRadius: 7, padding: 10, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FFF8EA", borderWidth: 1, borderColor: "#F1DFB7" },
  warningText: { color: "#90601F", fontSize: 11, flex: 1 },
  footer: { color: "#8B999D", fontSize: 10, paddingTop: 15, lineHeight: 17 },
});
