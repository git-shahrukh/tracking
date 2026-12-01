import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ADMIN_COLORS } from "../adminTheme";
import { daysAgoDate, formatDate, isFutureDate, toDateInputValue } from "@/features/admin/utils/dateUtils";

export function AdminDateRangePicker({ fromDate, toDate, onChange, onRangeChange }: { fromDate: string; toDate: string; onChange: (field: "fromDate" | "toDate", value: string) => void; onRangeChange: (fromDate: string, toDate: string) => void }) {
  const [pickerField, setPickerField] = useState<"fromDate" | "toDate" | null>(null);
  const today = toDateInputValue();
  const dateError = fromDate > toDate ? "From date cannot be later than the To date." : undefined;
  const futureError = isFutureDate(fromDate) || isFutureDate(toDate) ? "Future dates are not available in preview data." : undefined;
  const error = dateError ?? futureError;
  const showPicker = (field: "fromDate" | "toDate") => { if (Platform.OS !== "web") setPickerField(field); };
  const handlePicker = (_event: DateTimePickerEvent, date?: Date) => { if (date && pickerField) onChange(pickerField, toDateInputValue(date)); setPickerField(null); };
  const dateValue = pickerField === "fromDate" ? fromDate : toDate;

  return <View style={styles.wrap}><View style={styles.fields}><DateField label="From date" value={fromDate} onChange={(value) => onChange("fromDate", value)} onPress={() => showPicker("fromDate")} /><Text style={styles.arrow}>→</Text><DateField label="To date" value={toDate} onChange={(value) => onChange("toDate", value)} onPress={() => showPicker("toDate")} /></View><View style={styles.quick}>{[["Today", 0], ["Yesterday", 1], ["Last 7 days", 6], ["Last 30 days", 29]].map(([label, days]) => <Pressable key={String(label)} onPress={() => onRangeChange(daysAgoDate(Number(days)), today)}><Text style={styles.quickText}>{label}</Text></Pressable>)}<Text style={styles.rangeText}>{fromDate && toDate ? `${formatDate(fromDate)} – ${formatDate(toDate)}` : "Custom range"}</Text></View>{error && <Text style={styles.error}>{error}</Text>}{pickerField && Platform.OS !== "web" && <DateTimePicker value={new Date(`${dateValue}T00:00:00+05:30`)} maximumDate={new Date()} mode="date" onChange={handlePicker} />}</View>;
}

function DateField({ label, value, onChange, onPress }: { label: string; value: string; onChange: (value: string) => void; onPress: () => void }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><Pressable onPress={onPress} style={styles.dateInput}><CalendarDays size={15} color="#7E8D99" /><TextInput value={value} onChangeText={onChange} editable={Platform.OS === "web"} placeholder="YYYY-MM-DD" placeholderTextColor="#94A5B8" style={styles.input} keyboardType="numeric" accessibilityLabel={label} /></Pressable></View>;
}

const styles = StyleSheet.create({
  wrap: { flex: 1, minWidth: 300 },
  fields: { flexDirection: "row", alignItems: "flex-end", gap: 9 },
  field: { flex: 1 },
  label: { color: "#64767D", fontSize: 10, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase", marginBottom: 7 },
  dateInput: { minHeight: 40, borderWidth: 1, borderColor: "#D5DFE2", backgroundColor: "#FBFCFC", borderRadius: 7, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 10 },
  input: { flex: 1, minHeight: 38, padding: 0, color: ADMIN_COLORS.ink, fontSize: 12 },
  arrow: { color: "#9CA9AD", fontSize: 15, paddingBottom: 11 },
  quick: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 9, marginTop: 8 },
  quickText: { color: ADMIN_COLORS.teal, fontSize: 10, fontWeight: "800" },
  rangeText: { color: "#8C999D", fontSize: 10, marginLeft: "auto" },
  error: { color: "#BB553D", fontSize: 10, marginTop: 7 },
});
