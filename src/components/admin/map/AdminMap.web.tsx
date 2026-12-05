import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Minus, Plus, RotateCcw, Scan } from "lucide-react-native";
import type { Map as LeafletMap, LayerGroup, Marker, Polyline } from "leaflet";
import type { AdminMapProps } from "./AdminMap.types";
import { GOA_CENTER, isValidCoordinate } from "@/features/admin/utils/mapUtils";
import { ADMIN_COLORS } from "../adminTheme";
import "./admin-map.web.css";

type LeafletNamespace = typeof import("leaflet");
const EMPTY_ROUTES: NonNullable<AdminMapProps["routes"]> = [];
const EMPTY_IDS: NonNullable<AdminMapProps["visibleIds"]> = [];
const EMPTY_LOCATIONS: NonNullable<AdminMapProps["liveLocations"]> = [];
const EMPTY_USERS: NonNullable<AdminMapProps["users"]> = [];
const EMPTY_PLAYBACK_POINTS: NonNullable<AdminMapProps["playbackPoints"]> = [];

export function AdminMap({ routes = EMPTY_ROUTES, visibleIds = EMPTY_IDS, liveLocations = EMPTY_LOCATIONS, users = EMPTY_USERS, selectedLiveIds = EMPTY_IDS, onSelectLive, playbackPoints = EMPTY_PLAYBACK_POINTS, playbackIndex = 0, fitKey = visibleIds.join("|"), height = 390 }: AdminMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layersRef = useRef<LayerGroup | null>(null);
  const playbackMarkerRef = useRef<Marker | null>(null);
  const playbackHaloRef = useRef<Polyline | null>(null);
  const playbackTrailRef = useRef<Polyline | null>(null);
  const lastFitKeyRef = useRef<string | null>(null);
  const [leaflet, setLeaflet] = useState<LeafletNamespace | null>(null);
  const visibleIdSet = useMemo(() => new Set(visibleIds), [visibleIds]);
  const selectedLiveIdSet = useMemo(() => new Set(selectedLiveIds), [selectedLiveIds]);
  const visibleRoutes = useMemo(() => routes.filter((route) => visibleIdSet.has(route.user.id)), [routes, visibleIdSet]);
  const visibleLocations = useMemo(() => liveLocations.filter((location) => !selectedLiveIdSet.size || selectedLiveIdSet.has(location.userId)), [liveLocations, selectedLiveIdSet]);
  const userById = useMemo(() => new Map(users.map((user) => [user.id, user] as const)), [users]);
  const points = useMemo(() => [...visibleRoutes.flatMap((route) => route.segments.flatMap((segment) => segment.points.filter(isValidCoordinate).map((point) => [point.latitude, point.longitude] as [number, number]))), ...visibleLocations.map((location) => [location.latitude, location.longitude] as [number, number])], [visibleRoutes, visibleLocations]);

  useEffect(() => {
    let active = true;
    void import("leaflet").then((module) => { if (active) setLeaflet((module.default ?? module) as LeafletNamespace); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!leaflet || !containerRef.current || mapRef.current) return;
    const map = leaflet.map(containerRef.current, { center: GOA_CENTER, zoom: 12, minZoom: 4, maxZoom: 19, zoomControl: false, dragging: true, touchZoom: true, doubleClickZoom: true, scrollWheelZoom: true });
    leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noreferrer\">OpenStreetMap</a> contributors", maxZoom: 19 }).addTo(map);
    mapRef.current = map;
    layersRef.current = leaflet.layerGroup().addTo(map);
    return () => { map.remove(); mapRef.current = null; layersRef.current = null; playbackMarkerRef.current = null; playbackHaloRef.current = null; playbackTrailRef.current = null; };
  }, [leaflet]);

  useEffect(() => {
    if (!leaflet || !mapRef.current || !layersRef.current) return;
    const map = mapRef.current;
    layersRef.current.clearLayers();
    visibleRoutes.forEach((route) => {
      route.segments.forEach((segment) => {
        if (segment.points.length > 1) leaflet.polyline(segment.points.map((point) => [point.latitude, point.longitude] as [number, number]), { color: "#C7D0D5", weight: 2, opacity: 0.9 }).addTo(layersRef.current!);
      });
      const records = route.records.filter(isValidCoordinate);
      records.forEach((record, index) => { const isStart = index === 0; const isEnd = index === records.length - 1; if (!isStart && !isEnd) return; const icon = leaflet.divIcon({ className: "admin-marker", html: `<span class=\"${isStart ? "start" : "end"}\" style=\"--marker-color:${route.color}\">${isStart ? "S" : "E"}</span>`, iconSize: [26, 34], iconAnchor: [13, 32] }); leaflet.marker([record.latitude, record.longitude], { icon }).bindPopup(locationPopup(route.user.name, route.user.id, record)).addTo(layersRef.current!); });
    });
    visibleLocations.forEach((location, index) => {
      const user = userById.get(location.userId);
      const name = user?.name ?? location.userId;
      const liveIndicator = location.status === "Online" ? `<i class=\"tracking-live-indicator\" title=\"Tracking active\"></i>` : "";
      const icon = leaflet.divIcon({ className: "admin-live-marker", html: `<span style=\"--live-color:${index % 2 ? ADMIN_COLORS.orange : ADMIN_COLORS.blue}\">${escapeHtml(getInitials(name))}${liveIndicator}</span>`, iconSize: [32, 32], iconAnchor: [16, 16] });
      const marker = leaflet.marker([location.latitude, location.longitude], { icon }).addTo(layersRef.current!);
      marker.on("click", () => {
        const origin = map.latLngToLayerPoint(marker.getLatLng());
        const nearby = visibleLocations.filter((candidate) => origin.distanceTo(map.latLngToLayerPoint([candidate.latitude, candidate.longitude])) <= 42);
        const content = nearby.length > 1
          ? nearbyLivePopup(nearby.map((item) => ({ name: userById.get(item.userId)?.name ?? item.userId, location: item })))
          : livePopup(name, location);
        const popup = leaflet.popup().setLatLng(marker.getLatLng()).setContent(content);
        popup.on("add", () => popup.getElement()?.querySelectorAll<HTMLButtonElement>("[data-user-id]").forEach((button) => {
          button.onclick = () => { const userId = button.dataset.userId; if (userId) onSelectLive?.(userId); map.closePopup(popup); };
        }));
        popup.openOn(map);
      });
    });
    if (points.length && lastFitKeyRef.current !== fitKey) {
      map.fitBounds(points as [number, number][], { padding: [42, 42], maxZoom: 14 });
      lastFitKeyRef.current = fitKey;
    }
  }, [leaflet, visibleRoutes, visibleLocations, userById, points, fitKey, onSelectLive]);

  useEffect(() => {
    const map = mapRef.current;
    const startIndex = Math.floor(playbackIndex);
    const start = playbackPoints[startIndex];
    if (!leaflet || !map || !start) {
      playbackMarkerRef.current?.remove();
      playbackHaloRef.current?.remove();
      playbackTrailRef.current?.remove();
      playbackMarkerRef.current = null;
      playbackHaloRef.current = null;
      playbackTrailRef.current = null;
      return;
    }
    const fraction = playbackIndex - startIndex;
    const end = playbackPoints[Math.min(startIndex + 1, playbackPoints.length - 1)] ?? start;
    const position: [number, number] = [start.latitude + (end.latitude - start.latitude) * fraction, start.longitude + (end.longitude - start.longitude) * fraction];
    const from = startIndex < playbackPoints.length - 1 ? start : playbackPoints[Math.max(startIndex - 1, 0)];
    const to = startIndex < playbackPoints.length - 1 ? end : start;
    const heading = Math.atan2(to.longitude - from.longitude, to.latitude - from.latitude) * (180 / Math.PI);
    const progressPath = playbackPoints.slice(0, startIndex + 1).map((item) => [item.latitude, item.longitude] as [number, number]);
    if (fraction > 0) progressPath.push(position);
    if (progressPath.length > 1) {
      if (playbackHaloRef.current) playbackHaloRef.current.setLatLngs(progressPath);
      else playbackHaloRef.current = leaflet.polyline(progressPath, { color: "#35B6FF", weight: 13, opacity: 0.28, lineCap: "round", lineJoin: "round", interactive: false }).addTo(map);
      if (playbackTrailRef.current) playbackTrailRef.current.setLatLngs(progressPath);
      else playbackTrailRef.current = leaflet.polyline(progressPath, { color: "#168BFF", weight: 6, opacity: 1, lineCap: "round", lineJoin: "round", interactive: false }).addTo(map);
    } else {
      playbackHaloRef.current?.remove();
      playbackTrailRef.current?.remove();
      playbackHaloRef.current = null;
      playbackTrailRef.current = null;
    }
    const icon = leaflet.divIcon({ className: "admin-playback-marker", html: `<svg viewBox=\"0 0 32 38\" style=\"transform:rotate(${heading}deg)\"><path d=\"M16 2 29 35 16 28 3 35Z\" /></svg>`, iconSize: [34, 40], iconAnchor: [17, 20] });
    if (playbackMarkerRef.current) {
      playbackMarkerRef.current.setLatLng(position);
      const arrow = playbackMarkerRef.current.getElement()?.querySelector("svg");
      if (arrow) arrow.setAttribute("style", `transform:rotate(${heading}deg)`);
    } else playbackMarkerRef.current = leaflet.marker(position, { icon, interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(map);
  }, [leaflet, playbackPoints, playbackIndex]);

  const fitMap = () => { if (mapRef.current && points.length) mapRef.current.fitBounds(points as [number, number][], { padding: [42, 42], maxZoom: 14 }); };
  const resetMap = () => mapRef.current?.setView(GOA_CENTER, 12);

  return <div className="admin-map-web" style={{ height }}><div ref={containerRef} className="admin-map-web-canvas" />{!leaflet && <div className="admin-map-loading">Loading OpenStreetMap…</div>}<div className="admin-map-web-controls"><button type="button" aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn()}><Plus size={15} /></button><button type="button" aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut()}><Minus size={15} /></button><span /><button type="button" aria-label="Fit routes" onClick={fitMap} disabled={!points.length}><Scan size={15} /></button><button type="button" aria-label="Reset map" onClick={resetMap}><RotateCcw size={15} /></button></div><div className="admin-map-web-attribution"><MapPin size={10} /> © OpenStreetMap contributors</div></div>;
}

function escapeHtml(value: string) { return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character); }
function getInitials(name: string) { return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase(); }
function locationPopup(name: string, userId: string, record: NonNullable<AdminMapProps["routes"]>[number]["records"][number]) { return `<div class=\"admin-popup\"><strong>${escapeHtml(name)}</strong><b>${escapeHtml(userId)}</b><dl><dt>Date/time</dt><dd>${escapeHtml(record.timestamp.slice(0, 16).replace("T", " "))} IST</dd><dt>Coordinates</dt><dd>${record.latitude.toFixed(5)}, ${record.longitude.toFixed(5)}</dd>${record.speed === undefined ? "" : `<dt>Speed</dt><dd>${record.speed} km/h</dd>`}${record.accuracy === undefined ? "" : `<dt>GPS accuracy</dt><dd>±${record.accuracy} m</dd>`}${record.sessionId ? `<dt>Session</dt><dd>${escapeHtml(record.sessionId)}</dd>` : ""}</dl></div>`; }
function livePopup(name: string, location: NonNullable<AdminMapProps["liveLocations"]>[number]) { return `<div class=\"admin-popup\"><strong>${escapeHtml(name)}</strong><b>${location.status}</b><dl><dt>Updated</dt><dd>${escapeHtml(location.lastUpdatedAt.slice(0, 16).replace("T", " "))} IST</dd><dt>Coordinates</dt><dd>${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}</dd>${location.speed === undefined ? "" : `<dt>Speed</dt><dd>${location.speed} km/h</dd>`}${location.sessionId ? `<dt>Session</dt><dd>${escapeHtml(location.sessionId)}</dd>` : ""}</dl></div>`; }
function nearbyLivePopup(people: { name: string; location: NonNullable<AdminMapProps["liveLocations"]>[number] }[]) { return `<div class=\"admin-popup\"><strong>${people.length} people nearby</strong><ul>${people.map(({ name, location }) => `<li><button type=\"button\" data-user-id=\"${escapeHtml(location.userId)}\"><b>${escapeHtml(name)}</b><small>${location.status} · ${escapeHtml(location.lastUpdatedAt.slice(0, 16).replace("T", " "))}</small></button></li>`).join("")}</ul></div>`; }
