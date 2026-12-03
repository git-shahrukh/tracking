import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { ReactNode } from "react";
import { Check, ChevronRight, CircleAlert, LoaderCircle } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ADMIN_COLORS, adminStyles } from "./adminTheme";

export function AdminPage({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  if (!scroll) return <View style={adminStyles.page}>{children}</View>;
  return <View style={adminStyles.page}>{children}</View>;
}

export function PageIntro({ eyebrow, title, description, right }: { eyebrow?: string; title: string; description?: string; right?: ReactNode }) {
  return (
    <View style={styles.intro}>
      <View style={{ flex: 1 }}>
        {eyebrow && <Text style={adminStyles.eyebrow}>{eyebrow}</Text>}
        <Text style={adminStyles.title}>{title}</Text>
        {description && <Text style={adminStyles.subtitle}>{description}</Text>}
      </View>
      {right}
    </View>
  );
}

export function DemoBadge({ label = "Demo mode" }: { label?: string }) {
  return <View style={styles.demoBadge}><View style={styles.demoDot} /><Text style={styles.demoText}>{label}</Text></View>;
}

export function AdminCard({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[adminStyles.card, style]}>{children}</View>;
}

export function AdminButton({
  label,
  onPress,
  variant = "primary",
  disabled,
  icon,
  compact,
}: {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  icon?: ReactNode;
  compact?: boolean;
}) {
  const palette = {
    primary: { backgroundColor: ADMIN_COLORS.teal, borderColor: ADMIN_COLORS.teal, color: ADMIN_COLORS.white },
    secondary: { backgroundColor: ADMIN_COLORS.white, borderColor: ADMIN_COLORS.line, color: "#5D7077" },
    ghost: { backgroundColor: "transparent", borderColor: "transparent", color: ADMIN_COLORS.teal },
    danger: { backgroundColor: "#FFF2EF", borderColor: "#EFD0C9", color: ADMIN_COLORS.red },
  }[variant];
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, compact && styles.buttonCompact, palette, pressed && styles.pressed, disabled && styles.disabled]}>
      {icon}
      <Text style={[adminStyles.buttonText, { color: palette.color }]}>{label}</Text>
    </Pressable>
  );
}

export function AdminInput({ value, onChangeText, placeholder, left, keyboardType = "default", accessibilityLabel, secureTextEntry = false }: { value: string; onChangeText: (value: string) => void; placeholder?: string; left?: ReactNode; keyboardType?: "default" | "email-address" | "numeric"; accessibilityLabel?: string; secureTextEntry?: boolean }) {
  return (
    <View style={styles.inputWrap}>
      {left}
      <TextInput accessibilityLabel={accessibilityLabel} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#94A5B8" keyboardType={keyboardType} autoCapitalize="none" secureTextEntry={secureTextEntry} style={styles.input} />
    </View>
  );
}

export function StatusPill({ label, tone = "green" }: { label: string; tone?: "green" | "orange" | "red" | "purple" | "blue" }) {
  const colors = { green: ["#EAF8F2", ADMIN_COLORS.green], orange: ["#FFF8EA", "#B07834"], red: ["#FFF2EF", ADMIN_COLORS.red], purple: ["#F2EEFF", ADMIN_COLORS.purple], blue: ["#EAF0FF", ADMIN_COLORS.blue] }[tone];
  return <View style={[styles.statusPill, { backgroundColor: colors[0] }]}><View style={[styles.statusDot, { backgroundColor: colors[1] }]} /><Text style={[styles.statusText, { color: colors[1] }]}>{label}</Text></View>;
}

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return <View style={styles.state}><ActivityIndicator color={ADMIN_COLORS.teal} /><Text style={styles.stateText}>{label}…</Text></View>;
}

export function EmptyState({ title, description, icon = <CircleAlert size={20} color={ADMIN_COLORS.teal} /> }: { title: string; description?: string; icon?: ReactNode }) {
  return <View style={styles.empty}><View style={styles.emptyIcon}>{icon}</View><Text style={styles.emptyTitle}>{title}</Text>{description && <Text style={styles.emptyDescription}>{description}</Text>}</View>;
}

export function ErrorBanner({ message }: { message: string }) {
  return <View style={styles.error}><CircleAlert size={16} color={ADMIN_COLORS.red} /><Text style={styles.errorText}>{message}</Text></View>;
}

export function AdminModal({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}><KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={[styles.modalSafeArea, { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}><Pressable style={styles.modalBackdrop} onPress={onClose}><Pressable style={styles.modalCard} onPress={(event) => event.stopPropagation()}>{children}</Pressable></Pressable></KeyboardAvoidingView></Modal>;
}

export function ListAction({ label, onPress, icon = <ChevronRight size={15} color={ADMIN_COLORS.teal} /> }: { label: string; onPress: () => void; icon?: ReactNode }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.listAction, pressed && styles.pressed]}><Text style={styles.listActionText}>{label}</Text>{icon}</Pressable>;
}

export function Checkmark() { return <Check size={14} color={ADMIN_COLORS.white} />; }
export function SpinnerIcon() { return <LoaderCircle size={15} color={ADMIN_COLORS.teal} />; }

const styles = StyleSheet.create({
  intro: { flexDirection: "row", alignItems: "flex-start", gap: 16, marginBottom: 22 },
  demoBadge: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, backgroundColor: "#FFF8EB", borderWidth: 1, borderColor: "#F0DFBD" },
  demoDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ADMIN_COLORS.orange },
  demoText: { color: "#8E5B2B", fontSize: 10, fontWeight: "800" },
  button: { minHeight: 39, borderRadius: 7, borderWidth: 1, paddingHorizontal: 13, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  buttonCompact: { minHeight: 32, paddingHorizontal: 10 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.45 },
  inputWrap: { minHeight: 40, borderWidth: 1, borderColor: "#D5DFE2", backgroundColor: "#FBFCFC", borderRadius: 7, flexDirection: "row", alignItems: "center", paddingHorizontal: 10, gap: 7 },
  input: { flex: 1, color: ADMIN_COLORS.ink, fontSize: 12, minHeight: 38 },
  statusPill: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 5, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 5 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: "800" },
  state: { alignItems: "center", justifyContent: "center", padding: 34, gap: 10 },
  stateText: { color: ADMIN_COLORS.muted, fontSize: 12 },
  empty: { alignItems: "center", justifyContent: "center", padding: 34, gap: 7 },
  emptyIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: ADMIN_COLORS.softTeal, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  emptyTitle: { color: ADMIN_COLORS.ink, fontSize: 13, fontWeight: "800", textAlign: "center" },
  emptyDescription: { color: ADMIN_COLORS.muted, fontSize: 11, textAlign: "center", maxWidth: 280 },
  error: { marginTop: 10, borderRadius: 7, padding: 10, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FFF2EF", borderWidth: 1, borderColor: "#EFD0C9" },
  errorText: { color: "#9F4F40", fontSize: 11, flex: 1 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(19, 38, 46, 0.42)", justifyContent: "center", padding: 18 },
  modalSafeArea: { flex: 1 },
  modalCard: { backgroundColor: ADMIN_COLORS.white, borderRadius: 14, maxHeight: "88%", padding: 18, flexShrink: 1, shadowColor: "#000", shadowOpacity: 0.16, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  listAction: { minHeight: 44, borderBottomWidth: 1, borderBottomColor: "#EDF1F1", flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  listActionText: { color: ADMIN_COLORS.ink, fontSize: 12, fontWeight: "700" },
});
