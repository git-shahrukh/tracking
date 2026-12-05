import { MapPinned, RefreshCw, Search, UsersRound } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AdminMap } from "@/components/admin/map/AdminMap";
import { AdminButton, AdminCard, AdminInput, AdminPage, DemoBadge, ErrorBanner, LoadingState, PageIntro } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getLiveLocations, getLocationHistory } from "@/features/admin/api/tracking.api";
import { getUsers } from "@/features/admin/api/users.api";
import type { AdminUser, LiveLocation, LocationRecord } from "@/features/admin/types";
import { formatDateTime, toDateInputValue } from "@/features/admin/utils/dateUtils";
import { makeRoutes } from "@/features/admin/utils/mapUtils";

export default function AdminLiveTrackingScreen() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [locations, setLocations] = useState<LiveLocation[]>([]);
  const [trailRecords, setTrailRecords] = useState<LocationRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState(new Date().toISOString());
  const liveRequestId = useRef(0);
  const historyRequestId = useRef(0);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const nextUsers = await getUsers();
      setUsers(nextUsers);
      setSelectedIds((current) => {
        if (!current.length) return nextUsers.map((user) => user.id);
        const next = current.filter((id) => nextUsers.some((user) => user.id === id));
        return next.length === current.length && next.every((id, index) => id === current[index]) ? current : next;
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadLiveLocations = useCallback(async (userIds: string[]) => {
    const currentRequest = ++liveRequestId.current;
    if (!userIds.length) {
      setLocations([]);
      setLocationsLoading(false);
      return;
    }
    setLocationsLoading(true);
    try {
      const nextLocations = await getLiveLocations(userIds);
      if (currentRequest !== liveRequestId.current) return;
      setLocations(nextLocations);
      setError(null);
      setLastRefresh(new Date().toISOString());
    } catch (loadError) {
      if (currentRequest !== liveRequestId.current) return;
      setError(loadError instanceof Error ? loadError.message : "Unable to load locations.");
    } finally {
      if (currentRequest === liveRequestId.current) setLocationsLoading(false);
    }
  }, []);

  const loadTrailRecords = useCallback(async (userIds: string[]) => {
    const currentRequest = ++historyRequestId.current;
    if (!userIds.length) {
      setTrailRecords([]);
      return;
    }
    try {
      const records = await getLocationHistory({ userIds, fromDate: toDateInputValue(), toDate: toDateInputValue() });
      if (currentRequest === historyRequestId.current) setTrailRecords(records);
    } catch {
      if (currentRequest === historyRequestId.current) {
        setError("Current locations are available, but today’s movement trail could not be loaded.");
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => active ? loadUsers() : undefined);
    return () => { active = false; };
  }, [loadUsers]);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setError(null);
      void loadLiveLocations(selectedIds);
      void loadTrailRecords(selectedIds);
    });
    const liveInterval = setInterval(() => { if (active && selectedIds.length) void loadLiveLocations(selectedIds); }, 15000);
    const historyInterval = setInterval(() => { if (active && selectedIds.length) void loadTrailRecords(selectedIds); }, 15000);
    return () => {
      active = false;
      liveRequestId.current += 1;
      historyRequestId.current += 1;
      clearInterval(liveInterval);
      clearInterval(historyInterval);
    };
  }, [loadLiveLocations, loadTrailRecords, selectedIds]);

  const filteredUsers = useMemo(() => users.filter((user) => `${user.name} ${user.id}`.toLowerCase().includes(query.toLowerCase())), [users, query]);
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const liveRoutes = useMemo(() => makeRoutes(trailRecords, users.filter((user) => selectedIdSet.has(user.id))), [trailRecords, users, selectedIdSet]);
  const locationByUserId = useMemo(() => new Map(locations.map((location) => [location.userId, location])), [locations]);
  const visibleLocations = useMemo(() => locations.filter((location) => selectedIdSet.has(location.userId)), [locations, selectedIdSet]);
  const searchUsers = (value: string) => {
    setQuery(value);
    const term = value.trim().toLowerCase();
    if (!term) return;
    const matches = users.filter((user) => `${user.name} ${user.id}`.toLowerCase().includes(term));
    if (matches.length === 1) setSelectedIds([matches[0].id]);
  };
  const showOnlyUser = useCallback((userId: string) => {
    setSelectedIds([userId]);
    setQuery(users.find((user) => user.id === userId)?.name ?? "");
  }, [users]);
  const toggle = (id: string) => setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const refresh = () => {
    setError(null);
    void loadUsers();
    void loadLiveLocations(selectedIds);
    void loadTrailRecords(selectedIds);
  };
  const rosterCard = <AdminCard style={styles.roster}>
    <View style={styles.rosterHeading}><View><Text style={adminStyles.sectionTitle}>Field roster</Text><Text style={adminStyles.sectionSubtitle}>{visibleLocations.length} locations shown</Text></View><Pressable onPress={() => setSelectedIds(users.map((user) => user.id))}><Text style={styles.all}>All</Text></Pressable></View>
    <AdminInput value={query} onChangeText={searchUsers} placeholder="Search and show one person on the map" left={<Search size={15} color="#8F9DAA" />} />
    <View style={styles.rosterList}>
      {loading ? <LoadingState label="Loading users" /> : filteredUsers.map((user, index) => {
        const location = locationByUserId.get(user.id);
        const selected = selectedIdSet.has(user.id);
        const online = location?.status === "Online";
        return <Pressable key={user.id} onPress={() => query.trim() ? setSelectedIds([user.id]) : toggle(user.id)} style={[styles.rosterRow, selected && styles.rosterSelected]}><View style={[styles.checkbox, selected && styles.checkboxSelected]}>{selected && <Text style={styles.check}>✓</Text>}</View><View style={[styles.rosterAvatar, { backgroundColor: index % 2 ? "#FFF0E9" : "#EAF0FF" }]}><Text style={[styles.rosterAvatarText, { color: index % 2 ? ADMIN_COLORS.orange : ADMIN_COLORS.blue }]}>{user.name.charAt(0)}</Text></View><View style={{ flex: 1 }}><Text style={styles.rosterName}>{user.name}</Text><View style={styles.statusRow}><View style={[styles.onlineDot, { backgroundColor: online ? ADMIN_COLORS.green : "#AAB5BD" }]} /><Text style={styles.rosterStatus}>{location ? `${online ? "Updated" : "Last seen"} ${formatDateTime(location.lastUpdatedAt)}` : locationsLoading ? "Loading location..." : "No location"}</Text></View></View></Pressable>;
      })}
    </View>
    <View style={styles.rosterFooter}><UsersRound size={14} color="#94A2AD" /><Text style={styles.rosterFooterText}>Select people to show their live location and today’s travelled route</Text></View>
  </AdminCard>;

  const mapCard = <AdminCard style={styles.mapPanel}>
    <View style={styles.mapToolbar}><View><Text style={adminStyles.sectionTitle}>Live movement trail</Text><Text style={adminStyles.sectionSubtitle}>{locationsLoading ? "Updating locations..." : `Today’s route · updated ${formatDateTime(lastRefresh)}`}</Text></View><AdminButton compact label="Refresh" variant="ghost" icon={<RefreshCw size={14} color={ADMIN_COLORS.blue} />} onPress={refresh} /></View>
    <AdminMap height={510} routes={liveRoutes} visibleIds={selectedIds} liveLocations={locations} users={users} selectedLiveIds={selectedIds} fitKey={selectedIds.join("|")} onSelectLive={showOnlyUser} />
    {loading || locationsLoading ? <Text style={styles.noLocations}>{loading ? "Loading users and routes..." : "Updating selected people’s locations and route..."}</Text> : !visibleLocations.length && !liveRoutes.some((route) => route.segments.length) ? <Text style={styles.noLocations}>No location or movement history is available for the selected people yet.</Text> : null}
  </AdminCard>;

  return (
    <AdminPage>
      <ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}>
        <PageIntro eyebrow="Operations" title="Live Tracking" description="Follow selected people and see the GPS route they have travelled today." right={<DemoBadge label="Live API" />} />
        {error ? <ErrorBanner message={error} /> : null}
        <View style={styles.layout}>
          {mapCard}
          {rosterCard}
        </View>
      </ScrollView>
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  content: { maxWidth: 1280, width: "100%", alignSelf: "center" },
  layout: { flexDirection: "column", gap: 14, width: "100%" },
  roster: { width: "100%", minWidth: 0, padding: 13 },
  rosterHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 },
  all: { color: ADMIN_COLORS.blue, fontSize: 10, fontWeight: "800" },
  rosterList: { flex: 1, marginTop: 9 },
  rosterRow: { minHeight: 54, paddingVertical: 7, flexDirection: "row", alignItems: "center", gap: 7, borderBottomWidth: 1, borderBottomColor: "#F1F3F5" },
  rosterSelected: { backgroundColor: "#F7F9FF" },
  checkbox: { width: 13, height: 13, borderRadius: 3, borderWidth: 1, borderColor: "#CBD7E2" },
  checkboxSelected: { backgroundColor: ADMIN_COLORS.blue, borderColor: ADMIN_COLORS.blue, alignItems: "center", justifyContent: "center" },
  check: { color: ADMIN_COLORS.white, fontSize: 10, lineHeight: 11, textAlign: "center" },
  rosterAvatar: { width: 25, height: 25, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  rosterAvatarText: { fontSize: 9, fontWeight: "800" },
  rosterName: { color: "#4C6375", fontSize: 10, fontWeight: "800" },
  rosterStatus: { color: "#96A3AE", fontSize: 8, marginTop: 3 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  onlineDot: { width: 5, height: 5, borderRadius: 3 },
  rosterFooter: { flexDirection: "row", alignItems: "center", gap: 6, paddingTop: 11, borderTopWidth: 1, borderTopColor: "#EDF1F4" },
  rosterFooterText: { color: "#94A2AD", fontSize: 9 },
  mapPanel: { width: "100%", padding: 0, overflow: "hidden" },
  mapToolbar: { minHeight: 58, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, borderBottomWidth: 1, borderBottomColor: "#EDF1F4" },
  noLocations: { color: ADMIN_COLORS.muted, fontSize: 10, paddingHorizontal: 14, paddingVertical: 10 },
});
