import { useState, type ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import { ADMIN_COLORS } from "./adminTheme";

export function AdminShell({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return <View style={styles.shell}>
    {!compact && <AdminSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((value) => !value)} />}
    <View style={styles.main}><AdminHeader compact={compact} onMenu={() => setDrawerOpen(true)} /><View style={styles.content}>{children}</View></View>
    {compact && <Modal visible={drawerOpen} transparent animationType="slide" onRequestClose={() => setDrawerOpen(false)}><View style={styles.drawerLayer}><Pressable style={styles.drawerBackdrop} onPress={() => setDrawerOpen(false)} /><AdminSidebar drawer collapsed={false} onToggle={() => undefined} onClose={() => setDrawerOpen(false)} /></View></Modal>}
  </View>;
}

const styles = StyleSheet.create({
  shell: { flex: 1, flexDirection: "row", backgroundColor: ADMIN_COLORS.background },
  main: { flex: 1, minWidth: 0 },
  content: { flex: 1 },
  drawerLayer: { flex: 1, flexDirection: "row" },
  drawerBackdrop: { flex: 1, backgroundColor: "rgba(19, 38, 46, 0.42)" },
});
