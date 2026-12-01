import { MapPin, Minus, Plus, RotateCcw, Scan } from "lucide-react-native";
import { Fragment, useMemo, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Callout, Marker, Polyline, UrlTile } from "react-native-maps";
import type { AdminMapProps } from "./AdminMap.types";
import type { AdminUser, LocationRecord } from "@/features/admin/types";
import { ADMIN_COLORS } from "../adminTheme";
import { GOA_CENTER, isValidCoordinate } from "@/features/admin/utils/mapUtils";

export function AdminMap({ routes = [], visibleIds = [], liveLocations = [], users = [], selectedLiveIds = [], onSelectLive, height = 390 }: AdminMapProps) {
  const mapRef = useRef<MapView | null>(null);
  const visibleRoutes = useMemo(() => routes.filter((route) => visibleIds.includes(route.user.id)), [routes, visibleIds]);
  const routePoints = useMemo(() => visibleRoutes.flatMap((route) => route.segments.flatMap((segment) => segment.points.filter(isValidCoordinate).map((point) => ({ latitude: point.latitude, longitude: point.longitude })))), [visibleRoutes]);
  const livePoints = useMemo(() => liveLocations.filter((location) => !selectedLiveIds.length || selectedLiveIds.includes(location.userId)).map((location) => ({ latitude: location.latitude, longitude: location.longitude })), [liveLocations, selectedLiveIds]);
  const allPoints = [...routePoints, ...livePoints];

  const fitMap = () => { if (allPoints.length) mapRef.current?.fitToCoordinates(allPoints, { edgePadding: { top: 48, right: 48, bottom: 48, left: 48 }, animated: true }); };
  const resetMap = () => mapRef.current?.animateToRegion({ latitude: GOA_CENTER[0], longitude: GOA_CENTER[1], latitudeDelta: 0.12, longitudeDelta: 0.12 });

  return <View style={[styles.frame, { height }]}>
    <MapView ref={mapRef} style={styles.map} initialRegion={{ latitude: GOA_CENTER[0], longitude: GOA_CENTER[1], latitudeDelta: 0.12, longitudeDelta: 0.12 }} mapType="none">
      <UrlTile urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} flipY={false} />
      {visibleRoutes.map((route) => <Fragment key={route.user.id}>
        {route.segments.map((segment, segmentIndex) => <Fragment key={`${route.user.id}-${segmentIndex}`}>
          {segment.points.length > 1 && <Polyline coordinates={segment.points.map((point) => ({ latitude: point.latitude, longitude: point.longitude }))} strokeColor={route.color} strokeWidth={4} />}
          {segment.arrows.map((arrow, index) => <Marker key={`${route.user.id}-arrow-${segmentIndex}-${index}`} coordinate={{ latitude: arrow.position[0], longitude: arrow.position[1] }} tracksViewChanges={false}><View style={[styles.arrow, { transform: [{ rotate: `${arrow.angle}deg` }] }]}><Text style={{ color: route.color }}>➜</Text></View></Marker>)}
        </Fragment>)}
        {route.records.filter(isValidCoordinate).map((record, index, records) => <Marker key={record.id} coordinate={{ latitude: record.latitude, longitude: record.longitude }} tracksViewChanges={false}><View style={[styles.routeMarker, index === 0 && styles.startMarker, index === records.length - 1 && styles.endMarker]}><Text style={styles.markerText}>{index === 0 ? "S" : index === records.length - 1 ? "E" : ""}</Text></View><Callout><LocationCallout user={route.user} record={record} /></Callout></Marker>)}
      </Fragment>)}
      {liveLocations.filter((location) => !selectedLiveIds.length || selectedLiveIds.includes(location.userId)).map((location, index) => { const user = users.find((item) => item.id === location.userId); return <Marker key={`live-${location.userId}`} coordinate={{ latitude: location.latitude, longitude: location.longitude }} tracksViewChanges={false} onPress={() => onSelectLive?.(location.userId)}><View style={[styles.liveMarker, { backgroundColor: index % 2 ? ADMIN_COLORS.orange : ADMIN_COLORS.blue }]}><MapPin size={16} color={ADMIN_COLORS.white} /></View><Callout><View style={styles.callout}><Text style={styles.calloutTitle}>{user?.name ?? location.userId}</Text><Text style={styles.calloutStrong}>{location.status} · {location.lastUpdatedAt.slice(11, 16)} IST</Text><Text style={styles.calloutBody}>Coordinates {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</Text>{location.speed !== undefined && <Text style={styles.calloutBody}>Speed {location.speed} km/h</Text>}{location.sessionId && <Text style={styles.calloutBody}>Session {location.sessionId}</Text>}</View></Callout></Marker>; })}
    </MapView>
    <View style={styles.controls}><Pressable onPress={() => mapRef.current?.getCamera().then((camera) => mapRef.current?.animateCamera({ ...camera, zoom: (camera.zoom ?? 12) + 1 }))} style={styles.control}><Plus size={15} color={ADMIN_COLORS.ink} /></Pressable><Pressable onPress={() => mapRef.current?.getCamera().then((camera) => mapRef.current?.animateCamera({ ...camera, zoom: Math.max(2, (camera.zoom ?? 12) - 1) }))} style={styles.control}><Minus size={15} color={ADMIN_COLORS.ink} /></Pressable><View style={styles.controlDivider} /><Pressable onPress={fitMap} disabled={!allPoints.length} style={styles.control}><Scan size={15} color={allPoints.length ? ADMIN_COLORS.teal : "#AAB5BD"} /></Pressable><Pressable onPress={resetMap} style={styles.control}><RotateCcw size={15} color={ADMIN_COLORS.ink} /></Pressable></View>
    <Text style={styles.attribution}>© OpenStreetMap contributors</Text>
  </View>;
}

function LocationCallout({ user, record }: { user: AdminUser; record: LocationRecord }) {
  return <View style={styles.callout}><Text style={styles.calloutTitle}>{user.name}</Text><Text style={styles.calloutStrong}>{user.id}</Text><Text style={styles.calloutBody}>Date {record.timestamp.slice(0, 10)} · Time {record.timestamp.slice(11, 16)} IST</Text><Text style={styles.calloutBody}>Coordinates {record.latitude.toFixed(5)}, {record.longitude.toFixed(5)}</Text>{record.speed !== undefined && <Text style={styles.calloutBody}>Speed {record.speed} km/h</Text>}{record.accuracy !== undefined && <Text style={styles.calloutBody}>GPS accuracy ±{record.accuracy} m</Text>}{record.sessionId && <Text style={styles.calloutBody}>Session {record.sessionId}</Text>}</View>;
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden", borderRadius: 12, borderWidth: 1, borderColor: ADMIN_COLORS.line, backgroundColor: "#DFE8E6", position: "relative" },
  map: { flex: 1 },
  controls: { position: "absolute", right: 12, top: 12, borderRadius: 7, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.96)", borderWidth: 1, borderColor: ADMIN_COLORS.line },
  control: { width: 34, height: 32, alignItems: "center", justifyContent: "center" },
  controlDivider: { height: 1, backgroundColor: ADMIN_COLORS.line, marginHorizontal: 7 },
  attribution: { position: "absolute", bottom: 4, right: 6, color: "#50676D", fontSize: 8, backgroundColor: "rgba(255,255,255,0.75)", paddingHorizontal: 3 },
  arrow: { width: 18, height: 18, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.65)" },
  routeMarker: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: ADMIN_COLORS.white, backgroundColor: ADMIN_COLORS.teal, alignItems: "center", justifyContent: "center" },
  startMarker: { width: 26, height: 26, borderRadius: 13, backgroundColor: ADMIN_COLORS.teal },
  endMarker: { width: 26, height: 26, borderRadius: 13, backgroundColor: ADMIN_COLORS.red },
  markerText: { color: ADMIN_COLORS.white, fontSize: 9, fontWeight: "800" },
  liveMarker: { width: 29, height: 29, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: ADMIN_COLORS.white },
  callout: { minWidth: 180, padding: 3 },
  calloutTitle: { color: ADMIN_COLORS.teal, fontSize: 12, fontWeight: "800", marginBottom: 3 },
  calloutStrong: { color: "#87969B", fontSize: 10, fontWeight: "700", marginBottom: 6 },
  calloutBody: { color: ADMIN_COLORS.ink, fontSize: 10, marginTop: 3 },
});
