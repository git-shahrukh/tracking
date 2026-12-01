import { Activity, Clock3, Layers3, MapPinned, Navigation, UsersRound } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import type { TrackingSummary } from "@/features/admin/types";
import { formatDateTime } from "@/features/admin/utils/dateUtils";
import { ADMIN_COLORS } from "../adminTheme";

export function AdminTrackingSummary({ summary }: { summary: TrackingSummary }) {
  const items = [{ icon: UsersRound, label: "Users", value: String(summary.selectedUsers) }, { icon: MapPinned, label: "Location points", value: String(summary.totalPoints) }, { icon: Layers3, label: "Tracking sessions", value: String(summary.totalSessions) }, { icon: Navigation, label: "Estimated distance", value: `${summary.estimatedDistanceKm.toFixed(1)} km` }, { icon: Clock3, label: "First recorded", value: formatDateTime(summary.firstTimestamp) }, { icon: Activity, label: "Last recorded", value: formatDateTime(summary.lastTimestamp) }];
  return <View style={styles.panel}><View style={styles.heading}><Text style={styles.headingText}>Tracking summary</Text><Text style={styles.applied}>Applied filters</Text></View><View style={styles.grid}>{items.map(({ icon: Icon, label, value }) => <View style={styles.item} key={label}><Icon size={16} color={ADMIN_COLORS.teal} /><View style={{ flex: 1 }}><Text style={styles.label}>{label}</Text><Text style={styles.value} numberOfLines={1}>{value}</Text></View></View>)}</View></View>;
}

const styles = StyleSheet.create({
  panel: { marginTop: 15, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: ADMIN_COLORS.line, backgroundColor: ADMIN_COLORS.white },
  heading: { flexDirection: "row", justifyContent: "space-between", marginBottom: 11 },
  headingText: { color: ADMIN_COLORS.ink, fontSize: 11, fontWeight: "800" },
  applied: { color: "#93A0A4", fontSize: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", borderTopWidth: 1, borderTopColor: "#EDF1F1", paddingTop: 12 },
  item: { width: "33.33%", minWidth: 140, flexDirection: "row", gap: 8, paddingVertical: 7, paddingRight: 12 },
  label: { color: "#8A999E", fontSize: 10, marginBottom: 4 },
  value: { color: ADMIN_COLORS.ink, fontSize: 12, fontWeight: "800" },
});
