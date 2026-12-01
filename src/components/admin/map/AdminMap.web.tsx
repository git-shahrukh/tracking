import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Minus, Plus, RotateCcw, Scan } from "lucide-react-native";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import type { AdminMapProps } from "./AdminMap.types";
import { GOA_CENTER, isValidCoordinate } from "@/features/admin/utils/mapUtils";
import { ADMIN_COLORS } from "../adminTheme";
import "./admin-map.web.css";

type LeafletNamespace = typeof import("leaflet");

export function AdminMap({ routes = [], visibleIds = [], liveLocations = [], users = [], selectedLiveIds = [], height = 390 }: AdminMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layersRef = useRef<LayerGroup | null>(null);
  const [leaflet, setLeaflet] = useState<LeafletNamespace | null>(null);
  const visibleRoutes = useMemo(() => routes.filter((route) => visibleIds.includes(route.user.id)), [routes, visibleIds]);
  const points = useMemo(() => [...visibleRoutes.flatMap((route) => route.segments.flatMap((segment) => segment.points.filter(isValidCoordinate).map((point) => [point.latitude, point.longitude] as [number, number]))), ...liveLocations.filter((location) => !selectedLiveIds.length || selectedLiveIds.includes(location.userId)).map((location) => [location.latitude, location.longitude] as [number, number])], [visibleRoutes, liveLocations, selectedLiveIds]);

  useEffect(() => {
    let active = true;
    void import("leaflet").then((module) => { if (active) setLeaflet((module.default ?? module) as LeafletNamespace); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!leaflet || !containerRef.current || mapRef.current) return;
    const map = leaflet.map(containerRef.current, { center: GOA_CENTER, zoom: 12, minZoom: 4, zoomControl: false });
    leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noreferrer\">OpenStreetMap</a> contributors", maxZoom: 19 }).addTo(map);
    mapRef.current = map;
    layersRef.current = leaflet.layerGroup().addTo(map);
    return () => { map.remove(); mapRef.current = null; layersRef.current = null; };
  }, [leaflet]);

  useEffect(() => {
    if (!leaflet || !mapRef.current || !layersRef.current) return;
    const map = mapRef.current;
    layersRef.current.clearLayers();
    visibleRoutes.forEach((route) => {
      route.segments.forEach((segment) => {
        if (segment.points.length > 1) leaflet.polyline(segment.points.map((point) => [point.latitude, point.longitude] as [number, number]), { color: route.color, weight: 4, opacity: 0.88 }).addTo(layersRef.current!);
        segment.arrows.forEach((arrow) => leaflet.marker(arrow.position, { icon: leaflet.divIcon({ className: "admin-direction-arrow", html: `<span style=\"color:${route.color};transform:rotate(${arrow.angle}deg)\">➜</span>`, iconSize: [18, 18], iconAnchor: [9, 9] }), interactive: false }).addTo(layersRef.current!));
      });
      const records = route.records.filter(isValidCoordinate);
      records.forEach((record, index) => { const isStart = index === 0; const isEnd = index === records.length - 1; const icon = leaflet.divIcon({ className: "admin-marker", html: `<span class=\"${isStart ? "start" : isEnd ? "end" : "point"}\" style=\"--marker-color:${route.color}\">${isStart ? "S" : isEnd ? "E" : ""}</span>`, iconSize: isStart || isEnd ? [26, 34] : [12, 12], iconAnchor: isStart || isEnd ? [13, 32] : [6, 6] }); leaflet.marker([record.latitude, record.longitude], { icon }).bindPopup(locationPopup(route.user.name, route.user.id, record)).addTo(layersRef.current!); });
    });
    liveLocations.filter((location) => !selectedLiveIds.length || selectedLiveIds.includes(location.userId)).forEach((location, index) => { const user = users.find((item) => item.id === location.userId); const icon = leaflet.divIcon({ className: "admin-live-marker", html: `<span style=\"--live-color:${index % 2 ? ADMIN_COLORS.orange : ADMIN_COLORS.blue}\"><i></i></span>`, iconSize: [28, 34], iconAnchor: [14, 31] }); leaflet.marker([location.latitude, location.longitude], { icon }).bindPopup(livePopup(user?.name ?? location.userId, location)).addTo(layersRef.current!); });
    if (points.length) map.fitBounds(points as [number, number][], { padding: [42, 42], maxZoom: 14 });
  }, [leaflet, visibleRoutes, liveLocations, users, selectedLiveIds, points]);

  const fitMap = () => { if (mapRef.current && points.length) mapRef.current.fitBounds(points as [number, number][], { padding: [42, 42], maxZoom: 14 }); };
  const resetMap = () => mapRef.current?.setView(GOA_CENTER, 12);

  return <div className="admin-map-web" style={{ height }}><div ref={containerRef} className="admin-map-web-canvas" />{!leaflet && <div className="admin-map-loading">Loading OpenStreetMap…</div>}<div className="admin-map-web-controls"><button type="button" aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn()}><Plus size={15} /></button><button type="button" aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut()}><Minus size={15} /></button><span /><button type="button" aria-label="Fit routes" onClick={fitMap} disabled={!points.length}><Scan size={15} /></button><button type="button" aria-label="Reset map" onClick={resetMap}><RotateCcw size={15} /></button></div><div className="admin-map-web-attribution"><MapPin size={10} /> © OpenStreetMap contributors</div></div>;
}

function escapeHtml(value: string) { return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character); }
function locationPopup(name: string, userId: string, record: NonNullable<AdminMapProps["routes"]>[number]["records"][number]) { return `<div class=\"admin-popup\"><strong>${escapeHtml(name)}</strong><b>${escapeHtml(userId)}</b><dl><dt>Date/time</dt><dd>${escapeHtml(record.timestamp.slice(0, 16).replace("T", " "))} IST</dd><dt>Coordinates</dt><dd>${record.latitude.toFixed(5)}, ${record.longitude.toFixed(5)}</dd>${record.speed === undefined ? "" : `<dt>Speed</dt><dd>${record.speed} km/h</dd>`}${record.accuracy === undefined ? "" : `<dt>GPS accuracy</dt><dd>±${record.accuracy} m</dd>`}${record.sessionId ? `<dt>Session</dt><dd>${escapeHtml(record.sessionId)}</dd>` : ""}</dl></div>`; }
function livePopup(name: string, location: NonNullable<AdminMapProps["liveLocations"]>[number]) { return `<div class=\"admin-popup\"><strong>${escapeHtml(name)}</strong><b>${location.status}</b><dl><dt>Updated</dt><dd>${escapeHtml(location.lastUpdatedAt.slice(0, 16).replace("T", " "))} IST</dd><dt>Coordinates</dt><dd>${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}</dd>${location.speed === undefined ? "" : `<dt>Speed</dt><dd>${location.speed} km/h</dd>`}${location.sessionId ? `<dt>Session</dt><dd>${escapeHtml(location.sessionId)}</dd>` : ""}</dl></div>`; }
