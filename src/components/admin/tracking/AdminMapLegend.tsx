import { Eye, EyeOff, MapPin } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { UserRoute } from "@/features/admin/types";
import { ADMIN_COLORS } from "../adminTheme";

export function AdminMapLegend({ routes, visibleIds, onToggle }: { routes: UserRoute[]; visibleIds: string[]; onToggle: (id: string) => void }) {
  return <View style={styles.legend}><View style={styles.heading}><Text style={styles.headingText}>Selected users</Text><Text style={styles.count}>{routes.length} total</Text></View>{routes.map((route) => { const visible = visibleIds.includes(route.user.id); return <Pressable key={route.user.id} onPress={() => onToggle(route.user.id)} style={[styles.row, !visible && { opacity: 0.5 }]}><View style={[styles.color, { backgroundColor: route.color }]} /><View style={{ flex: 1 }}><Text style={styles.name}>{route.user.name}</Text><Text style={styles.points}>{route.records.length} points</Text></View>{visible ? <Eye size={15} color="#8D9B9F" /> : <EyeOff size={15} color="#8D9B9F" />}</Pressable>; })}{!routes.length && <View style={styles.empty}><MapPin size={16} color={ADMIN_COLORS.teal} /><Text style={styles.points}>Apply filters to see routes</Text></View>}</View>;
}

const styles = StyleSheet.create({
  legend: { position: "absolute", left: 13, bottom: 14, width: 205, maxWidth: "75%", padding: 11, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.96)", borderWidth: 1, borderColor: "rgba(205,218,220,0.9)", shadowColor: "#000", shadowOpacity: 0.13, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  heading: { flexDirection: "row", justifyContent: "space-between", paddingBottom: 7, borderBottomWidth: 1, borderBottomColor: "#EDF1F1" },
  headingText: { color: ADMIN_COLORS.ink, fontSize: 10, fontWeight: "800" },
  count: { color: "#93A0A4", fontSize: 9 },
  row: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 7 },
  color: { width: 8, height: 8, borderRadius: 2 },
  name: { color: ADMIN_COLORS.ink, fontSize: 10, fontWeight: "800" },
  points: { color: "#8C999D", fontSize: 9, marginTop: 2 },
  empty: { flexDirection: "row", alignItems: "center", gap: 7, paddingTop: 12 },
});
