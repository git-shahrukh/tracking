import { RotateCcw, SlidersHorizontal } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import type { AdminUser, TrackingFilters } from "@/features/admin/types";
import { AdminButton } from "../AdminPrimitives";
import { ADMIN_COLORS } from "../adminTheme";
import { AdminDateRangePicker } from "./AdminDateRangePicker";
import { AdminUserSelect } from "./AdminUserSelect";
import { toDateInputValue } from "@/features/admin/utils/dateUtils";

export function AdminTrackingFilters({ users, filters, onChange, onApply, onReset, disabled }: { users: AdminUser[]; filters: TrackingFilters; onChange: (filters: TrackingFilters) => void; onApply: () => void; onReset: () => void; disabled?: boolean }) {
  const today = toDateInputValue();
  const invalid = filters.fromDate > filters.toDate || filters.fromDate > today || filters.toDate > today;
  return <View style={styles.panel}><View style={styles.heading}><View style={styles.eyebrow}><SlidersHorizontal size={14} color={ADMIN_COLORS.muted} /><Text style={styles.eyebrowText}>Filter view</Text></View><Text style={styles.demo}>Backend records · Asia/Kolkata</Text></View><View style={styles.grid}><AdminUserSelect users={users} selectedIds={filters.userIds} onChange={(userIds) => onChange({ ...filters, userIds })} /><AdminDateRangePicker fromDate={filters.fromDate} toDate={filters.toDate} onChange={(field, value) => onChange({ ...filters, [field]: value })} onRangeChange={(fromDate, toDate) => onChange({ ...filters, fromDate, toDate })} /><View style={styles.actions}><AdminButton label="Apply filters" onPress={onApply} disabled={disabled || invalid} /><AdminButton label="Reset" variant="secondary" icon={<RotateCcw size={15} color="#5D7077" />} onPress={onReset} /></View></View></View>;
}

const styles = StyleSheet.create({
  panel: { backgroundColor: ADMIN_COLORS.white, borderWidth: 1, borderColor: ADMIN_COLORS.line, borderRadius: 12, padding: 16, marginBottom: 15 },
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  eyebrow: { flexDirection: "row", alignItems: "center", gap: 6 },
  eyebrowText: { color: "#71838A", fontSize: 10, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1 },
  demo: { color: "#B07834", backgroundColor: "#FFF7E7", borderWidth: 1, borderColor: "#F3E4C6", borderRadius: 4, paddingHorizontal: 7, paddingVertical: 4, fontSize: 10, fontWeight: "700" },
  grid: { flexDirection: "row", gap: 17, alignItems: "flex-end", flexWrap: "wrap" },
  actions: { flexDirection: "row", gap: 8, marginLeft: "auto" },
});
