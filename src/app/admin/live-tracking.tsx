import { MapPinned, RefreshCw, Search, UsersRound } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AdminMap } from "@/components/admin/map/AdminMap";
import { AdminButton, AdminCard, AdminInput, AdminPage, DemoBadge, EmptyState, ErrorBanner, LoadingState, PageIntro } from "@/components/admin/AdminPrimitives";
import { ADMIN_COLORS, adminStyles } from "@/components/admin/adminTheme";
import { getLiveLocations } from "@/features/admin/api/tracking.api";
import { getUsers } from "@/features/admin/api/users.api";
import { isAdminPreviewSessionActive, useAdminPreview } from "@/features/admin/context/admin-preview-context";
import type { AdminUser, LiveLocation } from "@/features/admin/types";
import { formatDateTime } from "@/features/admin/utils/dateUtils";

export default function AdminLiveTrackingScreen() {
  const { isSignedIn: previewSignedIn } = useAdminPreview();
  const previewMode = previewSignedIn || isAdminPreviewSessionActive();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [locations, setLocations] = useState<LiveLocation[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState(new Date().toISOString());
  const requestId = useRef(0);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const nextUsers = await getUsers();
      setUsers(nextUsers);
      setSelectedIds((current) => current.length
        ? current.filter((id) => nextUsers.some((user) => user.id === id))
        : nextUsers.map((user) => user.id));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadLocations = useCallback(async (userIds: string[]) => {
    const currentRequest = ++requestId.current;
    if (!userIds.length) {
      setLocations([]);
      setLocationsLoading(false);
      return;
    }
    setLocationsLoading(true);
    setError(null);
    try {
      const nextLocations = await getLiveLocations(userIds);
      if (currentRequest !== requestId.current) return;
      setLocations(nextLocations);
      setLastRefresh(new Date().toISOString());
    } catch (loadError) {
      if (currentRequest !== requestId.current) return;
      setError(loadError instanceof Error ? loadError.message : "Unable to load locations.");
      setLocations([]);
    } finally {
      if (currentRequest === requestId.current) setLocationsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => active ? loadUsers() : undefined);
    return () => { active = false; };
  }, [loadUsers]);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => active ? loadLocations(selectedIds) : undefined);
    return () => { active = false; };
  }, [loadLocations, selectedIds]);

  useEffect(() => {
    if (!previewMode) return undefined;
    const timer = setInterval(() => {
      setLocations((current) => current.map((location, index) => ({
        ...location,
        latitude: location.latitude + (index % 2 ? -0.00008 : 0.00008),
        longitude: location.longitude + (index % 3 ? 0.00006 : -0.00006),
        lastUpdatedAt: new Date().toISOString(),
      })));
      setLastRefresh(new Date().toISOString());
    }, 8000);
    return () => clearInterval(timer);
  }, [previewMode]);

  const filteredUsers = useMemo(() => users.filter((user) => `${user.name} ${user.id}`.toLowerCase().includes(query.toLowerCase())), [users, query]);
  const visibleLocations = locations.filter((location) => selectedIds.includes(location.userId));
  const toggle = (id: string) => setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const refresh = () => { void loadUsers(); void loadLocations(selectedIds); };

  return (
    <AdminPage>
      <ScrollView contentContainerStyle={[adminStyles.pageScroll, styles.content]}>
        <PageIntro eyebrow="Operations" title="Live Tracking" description={previewMode ? "See simulated location updates from the field team." : "Load the latest available location for selected users."} right={<DemoBadge label={previewMode ? "Simulated updates" : "Live API"} />} />
        {error ? <ErrorBanner message={error} /> : null}
        <View style={styles.layout}>
          <AdminCard style={styles.roster}>
            <View style={styles.rosterHeading}><View><Text style={adminStyles.sectionTitle}>Field roster</Text><Text style={adminStyles.sectionSubtitle}>{visibleLocations.length} locations shown</Text></View><Pressable onPress={() => setSelectedIds(users.map((user) => user.id))}><Text style={styles.all}>All</Text></Pressable></View>
            <AdminInput value={query} onChangeText={setQuery} placeholder="Search users" left={<Search size={15} color="#8F9DAA" />} />
            <View style={styles.rosterList}>
              {loading ? <LoadingState label="Loading users" /> : filteredUsers.map((user, index) => {
                const location = locations.find((item) => item.userId === user.id);
                const selected = selectedIds.includes(user.id);
                const online = location?.status === "Online";
                return <Pressable key={user.id} onPress={() => toggle(user.id)} style={[styles.rosterRow, selected && styles.rosterSelected]}><View style={[styles.checkbox, selected && styles.checkboxSelected]}>{selected && <Text style={styles.check}>✓</Text>}</View><View style={[styles.rosterAvatar, { backgroundColor: index % 2 ? "#FFF0E9" : "#EAF0FF" }]}><Text style={[styles.rosterAvatarText, { color: index % 2 ? ADMIN_COLORS.orange : ADMIN_COLORS.blue }]}>{user.name.charAt(0)}</Text></View><View style={{ flex: 1 }}><Text style={styles.rosterName}>{user.name}</Text><View style={styles.statusRow}><View style={[styles.onlineDot, { backgroundColor: online ? ADMIN_COLORS.green : "#AAB5BD" }]} /><Text style={styles.rosterStatus}>{location ? `${online ? "Updated" : "Last seen"} ${formatDateTime(location.lastUpdatedAt)}` : locationsLoading ? "Loading location..." : "No location"}</Text></View></View></Pressable>;
              })}
            </View>
            <View style={styles.rosterFooter}><UsersRound size={14} color="#94A2AD" /><Text style={styles.rosterFooterText}>Select users to load their latest coordinates</Text></View>
          </AdminCard>
          <AdminCard style={styles.mapPanel}>
            <View style={styles.mapToolbar}><View><Text style={adminStyles.sectionTitle}>Current location map</Text><Text style={adminStyles.sectionSubtitle}>{locationsLoading ? "Loading selected locations..." : `Last update ${formatDateTime(lastRefresh)}`}</Text></View><AdminButton compact label="Refresh" variant="ghost" icon={<RefreshCw size={14} color={ADMIN_COLORS.blue} />} onPress={refresh} /></View>
            {loading || locationsLoading ? <LoadingState label={loading ? "Preparing user list" : "Loading selected locations"} /> : visibleLocations.length ? <AdminMap height={510} liveLocations={locations} users={users} selectedLiveIds={selectedIds} /> : <EmptyState title="Select users to show locations" description="Choose one or more users from the roster." icon={<MapPinned size={20} color={ADMIN_COLORS.teal} />} />}
          </AdminCard>
        </View>
        <View style={styles.footnote}><View style={styles.noteDot} /><Text style={styles.footnoteText}>{previewMode ? "Location updates are synthetic for preview testing. No GPS collection, WebSocket, or real-time backend connection is active." : "Locations are loaded from the admin latest-location API. No administrator GPS permission is requested."}</Text></View>
      </ScrollView>
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  content: { maxWidth: 1280, width: "100%", alignSelf: "center" },
  layout: { flexDirection: "row", flexWrap: "wrap", gap: 14, minHeight: 540 },
  roster: { width: 250, minWidth: 245, padding: 13 },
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
  mapPanel: { flex: 1, minWidth: 310, padding: 0, overflow: "hidden" },
  mapToolbar: { minHeight: 58, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, borderBottomWidth: 1, borderBottomColor: "#EDF1F4" },
  footnote: { flexDirection: "row", alignItems: "center", gap: 7, paddingTop: 15 },
  footnoteText: { color: "#8B999D", fontSize: 10, lineHeight: 18, flex: 1 },
  noteDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ADMIN_COLORS.green },
});
