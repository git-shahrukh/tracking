import { StyleSheet } from "react-native";

export const ADMIN_COLORS = {
  ink: "#18313A",
  muted: "#6B7C83",
  line: "#DCE4E7",
  panel: "#FFFFFF",
  background: "#F4F6F8",
  teal: "#125C63",
  tealDark: "#0E4D53",
  softTeal: "#E9F2F1",
  blue: "#2457C5",
  softBlue: "#EAF0FF",
  orange: "#D86C3D",
  green: "#2CAA7F",
  red: "#B94A43",
  purple: "#7758C7",
  white: "#FFFFFF",
};

export const adminStyles = StyleSheet.create({
  page: { flex: 1, backgroundColor: ADMIN_COLORS.background },
  pageScroll: { padding: 20, paddingBottom: 48 },
  pageScrollWide: { paddingHorizontal: 34, paddingTop: 28, paddingBottom: 48 },
  card: {
    backgroundColor: ADMIN_COLORS.panel,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.line,
    borderRadius: 12,
    shadowColor: "#18313A",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  title: { color: "#1A2D42", fontSize: 27, fontWeight: "800", letterSpacing: -0.7 },
  subtitle: { color: "#788898", fontSize: 13, lineHeight: 20, marginTop: 7 },
  eyebrow: { color: "#3969C7", fontSize: 10, fontWeight: "800", letterSpacing: 1.3, textTransform: "uppercase" },
  sectionTitle: { color: ADMIN_COLORS.ink, fontSize: 15, fontWeight: "800" },
  sectionSubtitle: { color: "#839196", fontSize: 11, marginTop: 4 },
  body: { color: ADMIN_COLORS.ink, fontSize: 12 },
  small: { color: ADMIN_COLORS.muted, fontSize: 10 },
  buttonText: { fontSize: 11, fontWeight: "800" },
});
