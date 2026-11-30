import { Check, ChevronDown, Search, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AdminInput, Checkmark } from "../AdminPrimitives";
import { ADMIN_COLORS } from "../adminTheme";
import type { AdminUser } from "@/features/admin/types";

export function AdminUserSelect({ users, selectedIds, onChange }: { users: AdminUser[]; selectedIds: string[]; onChange: (ids: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = users.filter((user) => selectedIds.includes(user.id));
  const filtered = useMemo(() => users.filter((user) => `${user.name} ${user.id}`.toLowerCase().includes(query.toLowerCase())), [users, query]);
  const toggle = (id: string) => onChange(selectedIds.includes(id) ? selectedIds.filter((value) => value !== id) : [...selectedIds, id]);

  return <View style={styles.wrap}><Text style={styles.label}>Users</Text><Pressable onPress={() => setOpen(true)} style={styles.trigger}><Text style={styles.triggerText}>{selectedIds.length ? `${selectedIds.length} user${selectedIds.length > 1 ? "s" : ""} selected` : "Select users"}</Text><ChevronDown size={16} color={ADMIN_COLORS.muted} /></Pressable>{selected.length > 0 && <View style={styles.chips}>{selected.map((user) => <View style={styles.chip} key={user.id}><Text style={styles.chipText}>{user.name}</Text><Pressable onPress={() => toggle(user.id)} hitSlop={8}><X size={13} color={ADMIN_COLORS.tealDark} /></Pressable></View>)}</View>}
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}><Pressable style={styles.backdrop} onPress={() => setOpen(false)}><Pressable style={styles.menu} onPress={(event) => event.stopPropagation()}><View style={styles.menuHeading}><Text style={styles.menuTitle}>Select users</Text><Pressable onPress={() => setOpen(false)}><X size={18} color={ADMIN_COLORS.muted} /></Pressable></View><AdminInput value={query} onChangeText={setQuery} placeholder="Search by name or ID" left={<Search size={15} color="#8B9AA0" />} /><View style={styles.menuActions}><Pressable onPress={() => onChange(users.map((user) => user.id))}><Text style={styles.actionText}>Select all</Text></Pressable><Pressable onPress={() => onChange([])}><Text style={styles.actionText}>Clear all</Text></Pressable></View><ScrollView style={styles.options}>{filtered.map((user) => { const checked = selectedIds.includes(user.id); return <Pressable key={user.id} onPress={() => toggle(user.id)} style={styles.option}><View style={[styles.checkbox, checked && styles.checkboxChecked]}>{checked && <Checkmark />}</View><View style={{ flex: 1 }}><Text style={styles.optionName}>{user.name}</Text><Text style={styles.optionId}>{user.id}</Text></View><Check size={15} color={checked ? ADMIN_COLORS.teal : "transparent"} /></Pressable>; })}{!filtered.length && <Text style={styles.empty}>No users match this search.</Text>}</ScrollView><Pressable onPress={() => setOpen(false)} style={styles.done}><Text style={styles.doneText}>Done</Text></Pressable></Pressable></Pressable></Modal>
  </View>;
}

const styles = StyleSheet.create({
  wrap: { flex: 1, minWidth: 210 },
  label: { color: "#64767D", fontSize: 10, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase", marginBottom: 7 },
  trigger: { minHeight: 40, borderWidth: 1, borderColor: "#D5DFE2", backgroundColor: "#FBFCFC", borderRadius: 7, paddingHorizontal: 11, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  triggerText: { color: ADMIN_COLORS.ink, fontSize: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 7, maxHeight: 31, overflow: "hidden" },
  chip: { borderRadius: 999, paddingVertical: 4, paddingLeft: 9, paddingRight: 7, backgroundColor: ADMIN_COLORS.softTeal, flexDirection: "row", alignItems: "center", gap: 5 },
  chipText: { color: ADMIN_COLORS.tealDark, fontSize: 10, fontWeight: "700" },
  backdrop: { flex: 1, backgroundColor: "rgba(19,38,46,0.4)", justifyContent: "center", padding: 18 },
  menu: { maxHeight: "84%", backgroundColor: ADMIN_COLORS.white, borderRadius: 12, padding: 16, shadowColor: "#000", shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  menuHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  menuTitle: { color: ADMIN_COLORS.ink, fontSize: 16, fontWeight: "800" },
  menuActions: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#EDF1F2" },
  actionText: { color: ADMIN_COLORS.teal, fontSize: 11, fontWeight: "800" },
  options: { marginTop: 4 },
  option: { minHeight: 48, paddingHorizontal: 5, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderBottomColor: "#F1F3F5" },
  checkbox: { width: 17, height: 17, borderRadius: 4, borderWidth: 1, borderColor: "#C5D2D5", alignItems: "center", justifyContent: "center" },
  checkboxChecked: { backgroundColor: ADMIN_COLORS.teal, borderColor: ADMIN_COLORS.teal },
  optionName: { color: ADMIN_COLORS.ink, fontSize: 12, fontWeight: "700" },
  optionId: { color: ADMIN_COLORS.muted, fontSize: 10, marginTop: 2 },
  empty: { color: ADMIN_COLORS.muted, fontSize: 11, padding: 16, textAlign: "center" },
  done: { marginTop: 12, minHeight: 38, borderRadius: 7, backgroundColor: ADMIN_COLORS.teal, alignItems: "center", justifyContent: "center" },
  doneText: { color: ADMIN_COLORS.white, fontSize: 12, fontWeight: "800" },
});
