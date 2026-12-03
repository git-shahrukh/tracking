import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Modal, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import { ADMIN_COLORS } from "./adminTheme";

const DRAWER_WIDTH = 292;

export function AdminShell({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerTranslateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  useEffect(() => {
    if (!drawerOpen) return;
    Animated.timing(drawerTranslateX, { toValue: 0, duration: 220, useNativeDriver: true }).start();
  }, [drawerOpen, drawerTranslateX]);

  const closeDrawer = () => {
    Animated.timing(drawerTranslateX, { toValue: -DRAWER_WIDTH, duration: 180, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setDrawerOpen(false);
    });
  };

  return <SafeAreaView style={styles.safeArea} edges={["top"]}><View style={styles.shell}>
    {!compact && <AdminSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((value) => !value)} />}
    <View style={styles.main}><AdminHeader compact={compact} onMenu={() => { drawerTranslateX.setValue(-DRAWER_WIDTH); setDrawerOpen(true); }} /><View style={styles.content}>{children}</View></View>
    {compact && <Modal visible={drawerOpen} transparent animationType="none" onRequestClose={closeDrawer}><SafeAreaView style={styles.drawerLayer} edges={["top"]}><Animated.View style={[styles.drawerMotion, { transform: [{ translateX: drawerTranslateX }] }]}><AdminSidebar drawer collapsed={false} onToggle={() => undefined} onClose={closeDrawer} /></Animated.View><Pressable style={styles.drawerBackdrop} onPress={closeDrawer} /></SafeAreaView></Modal>}
  </View></SafeAreaView>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: ADMIN_COLORS.background },
  shell: { flex: 1, flexDirection: "row", backgroundColor: ADMIN_COLORS.background },
  main: { flex: 1, minWidth: 0 },
  content: { flex: 1 },
  drawerLayer: { flex: 1, flexDirection: "row", justifyContent: "flex-start" },
  drawerMotion: { width: DRAWER_WIDTH, height: "100%", zIndex: 1 },
  drawerBackdrop: { flex: 1, backgroundColor: "rgba(19, 38, 46, 0.42)" },
});
